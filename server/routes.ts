import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import { z } from "zod";
import session from "express-session";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";
import axios from "axios";
import MemoryStore from "memorystore";
import { openai } from "./replit_integrations/audio/client";

declare global {
  namespace Express {
    interface User {
      id: number;
      email: string;
      name: string;
      isAdmin: boolean | null;
      isJudge: boolean | null;
      isBanned: boolean | null;
      blackbaudId: string | null;
      blackbaudLinked: boolean | null;
      avatarUrl: string | null;
      password: string | null;
    }
  }
}

const scryptAsync = promisify(scrypt);
const MemoryStoreSession = MemoryStore(session);

function sanitizeUser(user: any) {
  if (!user) return user;
  const { password, ...safe } = user;
  return safe;
}

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // === SESSION SETUP ===
  app.use(
    session({
      cookie: { maxAge: 86400000 },
      store: new MemoryStoreSession({ checkPeriod: 86400000 }),
      resave: false,
      saveUninitialized: false,
      secret: process.env.SESSION_SECRET || "dev_secret",
    })
  );

  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy({ usernameField: "email" }, async (email, password, done) => {
      try {
        const user = await storage.getUserByEmail(email);
        if (!user || !user.password) return done(null, false);
        if (!(await comparePasswords(password, user.password))) return done(null, false);
        return done(null, user);
      } catch (err) {
        return done(err);
      }
    })
  );

  passport.serializeUser((user: any, done) => done(null, user.id));
  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });

  // === AUTH ROUTES ===
  app.post(api.auth.login.path, passport.authenticate("local"), (req, res) => {
    res.json(sanitizeUser(req.user));
  });

  app.post(api.auth.logout.path, (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.sendStatus(200);
    });
  });

  app.post(api.auth.register.path, async (req, res) => {
    try {
        const input = api.auth.register.input.parse(req.body);
        const existing = await storage.getUserByEmail(input.email);
        if (existing) {
            return res.status(400).json({ message: "Email already exists" });
        }
        const hashedPassword = await hashPassword(input.password!);
        const allUsers = await storage.getAllUsers();
        const isFirstUser = allUsers.length === 0;
        const user = await storage.createUser({ ...input, password: hashedPassword, isAdmin: isFirstUser });
        await storage.createProfile({ userId: user.id });
        req.login(user, (err) => {
            if (err) return res.status(500).json({ message: "Login failed" });
            res.status(201).json(sanitizeUser(user));
        });
    } catch (err) {
        if (err instanceof z.ZodError) {
            return res.status(400).json({ message: err.errors[0].message });
        }
        res.status(500).json({ message: "Internal server error" });
    }
  });

  app.get(api.auth.me.path, (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    res.json(sanitizeUser(req.user));
  });

  app.get("/api/auth/personas", async (_req, res) => {
    const allUsers = await storage.getAllUsers();
    const personas = allUsers.map((u: any) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      isAdmin: u.isAdmin,
      isJudge: u.isJudge,
    }));
    res.json(personas);
  });

  app.post("/api/auth/impersonate", async (req, res) => {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ message: "userId required" });
    const user = await storage.getUser(userId);
    if (!user) return res.status(404).json({ message: "User not found" });
    req.login(user, (err) => {
      if (err) return res.status(500).json({ message: "Login failed" });
      res.json(sanitizeUser(user));
    });
  });

  // === BLACKBAUD AUTH ===
  function getBaseUrl(req: Request): string {
      const proto = req.get("x-forwarded-proto") || req.protocol;
      return `${proto}://${req.get("host")}`;
  }

  app.get(api.auth.blackbaudStart.path, (req, res) => {
      const clientId = process.env.BB_APPLICATION_ID;
      if (!clientId) {
          return res.redirect('/auth?error=missing_config');
      }
      const redirectUri = `${getBaseUrl(req)}/api/auth/blackbaud/callback`;
      const state = Buffer.from(JSON.stringify({ origin: req.query.origin || "/" })).toString('base64');
      
      const url = `https://app.blackbaud.com/oauth/authorize?client_id=${clientId}&response_type=code&redirect_uri=${encodeURIComponent(redirectUri)}&state=${state}`;
      res.redirect(url);
  });

  app.get(api.auth.blackbaudCallback.path, async (req, res) => {
      const { code, state } = req.query;
      const clientId = process.env.BB_APPLICATION_ID;
      const clientSecret = process.env.BB_APPLICATION_SECRET;
      const redirectUri = `${getBaseUrl(req)}/api/auth/blackbaud/callback`;

      if (!code || !clientId || !clientSecret) {
          return res.redirect('/auth?error=missing_config');
      }

      try {
          const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
          const tokenRes = await axios.post('https://oauth2.sky.blackbaud.com/token', 
            new URLSearchParams({
                grant_type: 'authorization_code',
                code: code as string,
                redirect_uri: redirectUri
            }), {
                headers: {
                    'Authorization': `Basic ${credentials}`,
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            }
          );

          const tokenData = tokenRes.data;
          const bbEmail = tokenData.email;
          const bbId = tokenData.user_id || tokenData.sub;
          const givenName = tokenData.given_name || "";
          const familyName = tokenData.family_name || "";
          const fullName = `${givenName} ${familyName}`.trim() || "Blackbaud User";

          if (!bbEmail) {
              console.error('Blackbaud token response missing email:', Object.keys(tokenData));
              return res.redirect('/auth?error=missing_email');
          }

          let user = await storage.getUserByEmail(bbEmail);
          if (!user) {
              user = await storage.createUser({
                  email: bbEmail,
                  name: fullName,
                  blackbaudId: bbId ? String(bbId) : null,
                  blackbaudLinked: true,
                  password: null
              });
              await storage.createProfile({
                  userId: user.id,
                  firstName: givenName || null,
                  lastName: familyName || null,
                  environmentName: tokenData.environment_name || null,
                  legalEntityName: tokenData.legal_entity_name || null,
                  environmentId: tokenData.environment_id ? String(tokenData.environment_id) : null,
              });
          } else if (!user.blackbaudLinked) {
              await storage.updateUser(user.id, {
                  blackbaudId: bbId ? String(bbId) : user.blackbaudId,
                  blackbaudLinked: true,
                  name: user.name || fullName,
              });
              user = (await storage.getUser(user.id))!;
          }

          req.login(user, (err) => {
              if (err) {
                  console.error('Blackbaud session login error:', err);
                  return res.redirect('/auth?error=login_failed');
              }
              let origin = '/';
              try {
                  if (state) {
                      const stateObj = JSON.parse(Buffer.from(state as string, 'base64').toString());
                      origin = stateObj.origin || '/';
                  }
              } catch {}
              res.redirect(origin);
          });

      } catch (err: any) {
          const errData = err?.response?.data;
          console.error('Blackbaud Auth Error:', errData || err.message || err);
          res.redirect('/auth?error=blackbaud_failed');
      }
  });


  // === HACKATHON ROUTES ===
  app.get(api.hackathon.get.path, async (req, res) => {
      const hackathon = await storage.getHackathon();
      if (!hackathon) return res.status(404).json({ message: "No hackathon configured" });
      res.json(hackathon);
  });
  
  app.get(api.hackathon.tracks.list.path, async (req, res) => {
      const tracks = await storage.getTracks();
      res.json(tracks);
  });

  app.get(api.hackathon.criteria.list.path, async (req, res) => {
      const criteria = await storage.getCriteria();
      res.json(criteria);
  });
  
  app.get(api.hackathon.milestones.list.path, async (req, res) => {
      const milestonesList = await storage.getMilestones();
      res.json(milestonesList);
  });

  app.get(api.hackathon.awards.list.path, async (req, res) => {
      const awards = await storage.getAwards();
      res.json(awards);
  });

  // === IDEA ROUTES ===
  app.get(api.ideas.list.path, async (req, res) => {
      const filters: { status?: string; trackId?: number; search?: string } = {};
      if (req.query.status && req.query.status !== 'undefined') filters.status = req.query.status as string;
      if (req.query.trackId && req.query.trackId !== 'undefined') filters.trackId = Number(req.query.trackId);
      if (req.query.search && req.query.search !== 'undefined') filters.search = req.query.search as string;
      const ideas = await storage.getIdeas(Object.keys(filters).length > 0 ? filters : undefined);
      res.json(ideas.map(idea => ({ ...idea, author: sanitizeUser(idea.author) })));
  });

  app.post(api.ideas.create.path, async (req, res) => {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const hackathon = await storage.getHackathon();
      if (!hackathon) return res.status(400).json({ message: "No active hackathon" });
      const idea = await storage.createIdea({ ...req.body, hackathonId: hackathon.id, authorId: req.user!.id });
      res.status(201).json(idea);
  });

  app.get(api.ideas.get.path, async (req, res) => {
      const idea = await storage.getIdea(parseInt(req.params.id));
      if (!idea) return res.status(404).json({ message: "Idea not found" });
      res.json({
          ...idea,
          author: sanitizeUser(idea.author),
          comments: idea.comments.map(c => ({ ...c, author: sanitizeUser(c.author) }))
      });
  });

  app.put(api.ideas.update.path, async (req, res) => {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const idea = await storage.getIdea(parseInt(req.params.id));
      if (!idea) return res.status(404).json({ message: "Idea not found" });
      // Only author can update
      if (idea.authorId !== req.user!.id) return res.sendStatus(403);
      
      const updated = await storage.updateIdea(parseInt(req.params.id), req.body);
      res.json(updated);
  });
  
  app.post('/api/ideas/:id/submit', async (req, res) => {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const idea = await storage.getIdea(parseInt(req.params.id));
      if (!idea) return res.status(404).json({ message: "Idea not found" });
      if (idea.authorId !== req.user!.id) return res.sendStatus(403);
      const submitted = await storage.submitIdea(parseInt(req.params.id));
      res.json(submitted);
  });

  app.post(api.ideas.vote.path, async (req, res) => {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const count = await storage.voteIdea(parseInt(req.params.id), req.user!.id);
      res.json({ count });
  });

  // === RATING ROUTES ===
  app.post('/api/ideas/:id/ratings', async (req, res) => {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      if (!req.user!.isJudge && !req.user!.isAdmin) return res.sendStatus(403);
      const { scores, overallFeedback } = req.body;
      if (!scores || !Array.isArray(scores) || scores.length === 0) {
          return res.status(400).json({ message: "Scores array is required" });
      }
      for (const s of scores) {
          if (typeof s.criterionId !== 'number' || typeof s.score !== 'number') {
              return res.status(400).json({ message: "Each score must have criterionId and score as numbers" });
          }
      }
      const rating = await storage.createRating({
          ideaId: parseInt(req.params.id),
          judgeId: req.user!.id,
          scores,
          overallFeedback: overallFeedback || "",
      });
      res.status(201).json(rating);
  });

  app.get('/api/ideas/:id/ratings', async (req, res) => {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      if (!req.user!.isJudge && !req.user!.isAdmin) return res.sendStatus(403);
      const ratings = await storage.getRatingsForIdea(parseInt(req.params.id));
      res.json(ratings);
  });

  // === COMMENT ROUTES ===
  app.post('/api/ideas/:id/comments', async (req, res) => {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const comment = await storage.createComment({
          ideaId: parseInt(req.params.id),
          authorId: req.user!.id,
          content: req.body.content,
          parentId: req.body.parentId || null
      });
      const withAuthor = { ...comment, author: sanitizeUser(req.user) };
      res.status(201).json(withAuthor);
  });

  // === TEAM ROUTES ===
  app.get(api.teams.list.path, async (req, res) => {
      const teamsList = await storage.getTeams();
      const teamsWithDetails = await Promise.all(teamsList.map(async (team) => {
          const detail = await storage.getTeam(team.id);
          return detail ? { ...detail, leader: sanitizeUser(detail.leader), members: detail.members.map(m => sanitizeUser(m)) } : team;
      }));
      res.json(teamsWithDetails);
  });

  app.get(api.teams.get.path, async (req, res) => {
      const team = await storage.getTeam(parseInt(req.params.id));
      if (!team) return res.status(404).json({ message: "Team not found" });
      res.json({ ...team, leader: sanitizeUser(team.leader), members: team.members.map(m => sanitizeUser(m)) });
  });

  app.post(api.teams.create.path, async (req, res) => {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const team = await storage.createTeam({ ...req.body, leaderId: req.user!.id });
      res.status(201).json(team);
  });

  app.post(api.teams.joinRequest.path, async (req, res) => {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const joinReq = await storage.createJoinRequest(parseInt(req.params.id), req.user!.id, req.body.message);
      res.status(201).json(joinReq);
  });

  app.get('/api/teams/:id/requests', async (req, res) => {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const requests = await storage.getJoinRequests(parseInt(req.params.id));
      res.json(requests.map(r => ({ ...r, user: sanitizeUser(r.user) })));
  });

  app.post('/api/teams/:id/requests/:reqId/approve', async (req, res) => {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const team = await storage.getTeam(parseInt(req.params.id));
      if (!team || team.leaderId !== req.user!.id) return res.sendStatus(403);
      await storage.updateJoinRequest(parseInt(req.params.reqId), 'approved');
      const joinReq = await storage.getJoinRequests(parseInt(req.params.id));
      const approved = joinReq.find(r => r.id === parseInt(req.params.reqId));
      if (approved) await storage.addTeamMember(parseInt(req.params.id), approved.userId);
      res.json({ status: 'approved' });
  });

  app.post('/api/teams/:id/requests/:reqId/reject', async (req, res) => {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const team = await storage.getTeam(parseInt(req.params.id));
      if (!team || team.leaderId !== req.user!.id) return res.sendStatus(403);
      await storage.updateJoinRequest(parseInt(req.params.reqId), 'rejected');
      res.json({ status: 'rejected' });
  });

  // === PROFILE ROUTES ===
  app.get('/api/profile', async (req, res) => {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const profile = await storage.getProfile(req.user!.id);
      res.json({ user: sanitizeUser(req.user), profile: profile || null });
  });

  app.put('/api/profile', async (req, res) => {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const { name, avatarUrl, ...profileData } = req.body;
      if (name || avatarUrl !== undefined) {
          await storage.updateUser(req.user!.id, { ...(name && { name }), ...(avatarUrl !== undefined && { avatarUrl }) });
      }
      let profile = await storage.getProfile(req.user!.id);
      if (profile) {
          profile = await storage.updateProfile(req.user!.id, profileData);
      } else {
          profile = await storage.createProfile({ userId: req.user!.id, ...profileData });
      }
      const updatedUser = await storage.getUser(req.user!.id);
      res.json({ user: sanitizeUser(updatedUser), profile });
  });

  // === ADMIN ROUTES ===
  const requireAdmin = (req: Request, res: Response, next: Function) => {
      if (!req.isAuthenticated() || !req.user!.isAdmin) return res.sendStatus(403);
      next();
  };

  app.put(api.hackathon.update.path, requireAdmin, async (req, res) => {
      const hackathon = await storage.getHackathon();
      if (!hackathon) return res.status(404).json({ message: "No hackathon" });
      const updated = await storage.updateHackathon(hackathon.id, req.body);
      res.json(updated);
  });

  app.post(api.hackathon.tracks.create.path, requireAdmin, async (req, res) => {
      const hackathon = await storage.getHackathon();
      const track = await storage.createTrack({ ...req.body, hackathonId: hackathon!.id });
      res.status(201).json(track);
  });

  app.put(api.hackathon.tracks.update.path, requireAdmin, async (req, res) => {
      const track = await storage.updateTrack(parseInt(req.params.id), req.body);
      res.json(track);
  });

  app.delete(api.hackathon.tracks.delete.path, requireAdmin, async (req, res) => {
      await storage.deleteTrack(parseInt(req.params.id));
      res.sendStatus(204);
  });

  app.post(api.hackathon.criteria.create.path, requireAdmin, async (req, res) => {
      const hackathon = await storage.getHackathon();
      const criteria = await storage.createCriteria({ ...req.body, hackathonId: hackathon!.id });
      res.status(201).json(criteria);
  });

  app.put(api.hackathon.criteria.update.path, requireAdmin, async (req, res) => {
      const criteria = await storage.updateCriteria(parseInt(req.params.id), req.body);
      res.json(criteria);
  });

  app.delete(api.hackathon.criteria.delete.path, requireAdmin, async (req, res) => {
      await storage.deleteCriteria(parseInt(req.params.id));
      res.sendStatus(204);
  });

  app.post(api.hackathon.awards.create.path, requireAdmin, async (req, res) => {
      const hackathon = await storage.getHackathon();
      const award = await storage.createAward({ ...req.body, hackathonId: hackathon!.id });
      res.status(201).json(award);
  });

  app.put(api.hackathon.awards.update.path, requireAdmin, async (req, res) => {
      const award = await storage.updateAward(parseInt(req.params.id), req.body);
      res.json(award);
  });

  app.delete(api.hackathon.awards.delete.path, requireAdmin, async (req, res) => {
      await storage.deleteAward(parseInt(req.params.id));
      res.sendStatus(204);
  });

  app.get('/api/admin/users', requireAdmin, async (req, res) => {
      const allUsers = await storage.getAllUsers();
      res.json(allUsers.map(sanitizeUser));
  });

  app.put('/api/admin/users/:id', requireAdmin, async (req, res) => {
      const updated = await storage.updateUser(parseInt(req.params.id), req.body);
      res.json(sanitizeUser(updated));
  });

  // === ADMIN WINNERS ROUTES ===
  app.post('/api/admin/winners', requireAdmin, async (req, res) => {
      const { awardId, ideaId } = req.body;
      if (!awardId || !ideaId) return res.status(400).json({ message: "awardId and ideaId required" });
      const result = await storage.setWinner(awardId, ideaId);
      res.json(result);
  });

  app.delete('/api/admin/winners', requireAdmin, async (req, res) => {
      const { ideaId } = req.body;
      if (!ideaId) return res.status(400).json({ message: "ideaId required" });
      const result = await storage.unsetWinner(ideaId);
      res.json(result);
  });

  // === MILESTONES ADMIN ROUTES ===
  app.post('/api/milestones', requireAdmin, async (req, res) => {
      const hackathon = await storage.getHackathon();
      if (!hackathon) return res.status(400).json({ message: "No active hackathon" });
      const milestone = await storage.createMilestone({ ...req.body, hackathonId: hackathon.id });
      res.status(201).json(milestone);
  });

  app.put('/api/milestones/:id', requireAdmin, async (req, res) => {
      const updated = await storage.updateMilestone(parseInt(req.params.id), req.body);
      res.json(updated);
  });

  app.delete('/api/milestones/:id', requireAdmin, async (req, res) => {
      await storage.deleteMilestone(parseInt(req.params.id));
      res.sendStatus(204);
  });

  // === JUDGE ASSIGNMENT ROUTES ===
  app.get('/api/admin/assignments', requireAdmin, async (_req, res) => {
      const assignments = await storage.getJudgeAssignments();
      res.json(assignments);
  });

  app.post('/api/admin/assignments', requireAdmin, async (req, res) => {
      const { ideaId, judgeId } = req.body;
      if (!ideaId || !judgeId) return res.status(400).json({ message: "ideaId and judgeId required" });
      const assignment = await storage.assignJudge(ideaId, judgeId);
      res.status(201).json(assignment);
  });

  app.delete('/api/admin/assignments/:id', requireAdmin, async (req, res) => {
      await storage.unassignJudge(parseInt(req.params.id));
      res.sendStatus(204);
  });

  // === ADMIN ANALYTICS ROUTE ===
  app.get('/api/admin/analytics', requireAdmin, async (_req, res) => {
      const analytics = await storage.getAnalytics();
      res.json(analytics);
  });

  // === PEOPLE ROUTE (public directory) ===
  app.get('/api/people', async (req, res) => {
      const allUsers = await storage.getAllUsers();
      const usersWithProfiles = await Promise.all(allUsers.map(async (u) => {
          const profile = await storage.getProfile(u.id);
          return {
              ...sanitizeUser(u),
              profile: profile || null,
          };
      }));
      res.json(usersWithProfiles);
  });

  // === WINNERS ROUTE ===
  app.get('/api/winners', async (req, res) => {
      const winners = await storage.getWinners();
      res.json(winners);
  });

  // === AI SPARK ROUTE ===
  app.post(api.ai.spark.path, async (req, res) => {
      try {
          const { messages } = req.body;
          
          const systemPrompt = `You are a hackathon idea generator assistant for "Off the Grid" hackathon.
          Help users brainstorm innovative ideas.
          If the user seems to have a solid idea, propose it in a structured JSON format at the end of your response.
          The structure should be:
          \`\`\`json
          {
            "title": "Idea Title",
            "description": "Short description",
            "readyToSubmit": true
          }
          \`\`\`
          Otherwise, keep asking clarifying questions to help refine the idea.`;

          const response = await openai.chat.completions.create({
              model: "gpt-5.1",
              messages: [
                  { role: "system", content: systemPrompt },
                  ...messages
              ],
              max_completion_tokens: 500
          });

          const content = response.choices[0].message.content || "";
          
          // Extract JSON if present
          let ideaProposal;
          const jsonMatch = content.match(/```json\n([\s\S]*?)\n```/);
          if (jsonMatch) {
              try {
                  ideaProposal = JSON.parse(jsonMatch[1]);
              } catch (e) {}
          }

          res.json({ message: content, ideaProposal });

      } catch (err) {
          console.error("AI Error:", err);
          res.status(500).json({ message: "Failed to generate response" });
      }
  });


  // === SEED DATA ===
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
    const existing = await storage.getHackathon();
    if (existing) return;

    console.log("Seeding database...");
    
    // Create Hackathon
    const hackathon = await storage.createHackathon({
        name: "Off the Grid 2026",
        description: "Disconnect to reconnect. Build tools that help us live better offline.",
        registrationOpen: true,
        submissionDeadline: new Date("2026-12-31"),
        judgingStart: new Date("2027-01-01"),
        judgingEnd: new Date("2027-01-02"),
    });

    // Create Tracks
    await storage.createTrack({
        hackathonId: hackathon.id,
        name: "Social Connection",
        description: "Apps that bring people together in real life.",
        icon: "Users"
    });
    await storage.createTrack({
        hackathonId: hackathon.id,
        name: "Digital Wellbeing",
        description: "Tools to manage screen time and focus.",
        icon: "Smartphone"
    });

    // Create Criteria
    await storage.createCriteria({
        hackathonId: hackathon.id,
        name: "Innovation",
        description: "How unique is the idea?",
        weight: 2
    });
    await storage.createCriteria({
        hackathonId: hackathon.id,
        name: "Impact",
        description: "Potential for positive change.",
        weight: 2
    });
     await storage.createCriteria({
        hackathonId: hackathon.id,
        name: "Technical Execution",
        description: "Quality of code and implementation.",
        weight: 1
    });

    console.log("Seeding complete.");
}
