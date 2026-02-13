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
import { openai } from "./replit_integrations/audio/client"; // Reusing the client setup

const scryptAsync = promisify(scrypt);
const MemoryStoreSession = MemoryStore(session);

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
    res.json(req.user);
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
        const user = await storage.createUser({ ...input, password: hashedPassword });
        // Create empty profile
        await storage.createProfile({ userId: user.id });
        req.login(user, (err) => {
            if (err) return res.status(500).json({ message: "Login failed" });
            res.status(201).json(user);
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
    res.json(req.user);
  });

  // === BLACKBAUD AUTH ===
  app.get(api.auth.blackbaudStart.path, (req, res) => {
      const clientId = process.env.BB_APPLICATION_ID;
      const redirectUri = `${req.protocol}://${req.get("host")}/api/auth/blackbaud/callback`;
      const state = Buffer.from(JSON.stringify({ origin: req.query.origin || "/" })).toString('base64');
      
      const url = `https://app.blackbaud.com/oauth/authorize?client_id=${clientId}&response_type=code&redirect_uri=${encodeURIComponent(redirectUri)}&state=${state}`;
      res.json({ url });
  });

  app.get(api.auth.blackbaudCallback.path, async (req, res) => {
      const { code, state } = req.query;
      const clientId = process.env.BB_APPLICATION_ID;
      const clientSecret = process.env.BB_APPLICATION_SECRET;
      const redirectUri = `${req.protocol}://${req.get("host")}/api/auth/blackbaud/callback`;

      if (!code || !clientId || !clientSecret) {
          return res.redirect('/auth?error=missing_config');
      }

      try {
          // Exchange code for token
          const tokenRes = await axios.post('https://oauth2.sky.blackbaud.com/token', 
            new URLSearchParams({
                grant_type: 'authorization_code',
                code: code as string,
                redirect_uri: redirectUri
            }), {
                headers: {
                    'Authorization': `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            }
          );

          const { access_token } = tokenRes.data;

          // Fetch User Info
          // Note: Real Blackbaud API might require specific headers/subscription key
          // Assuming subscription key is needed
          const subKey = process.env.BB_API_SUBSCRIPTION_KEY;
          const userRes = await axios.get('https://api.sky.blackbaud.com/constituent/v1/constituents/currentskyuser', {
              headers: {
                  'Authorization': `Bearer ${access_token}`,
                  'Bb-Api-Subscription-Key': subKey
              }
          });

          const bbUser = userRes.data;
          // Expected fields: email, id, etc. 
          // Mapping might depend on actual response structure. 
          // For now assuming: email, name (from components?)
          
          let user = await storage.getUserByEmail(bbUser.email);
          if (!user) {
              // Create user
              user = await storage.createUser({
                  email: bbUser.email,
                  name: bbUser.name || "Blackbaud User",
                  blackbaudId: bbUser.id,
                  blackbaudLinked: true,
                  password: null
              });
              await storage.createProfile({
                  userId: user.id,
                  firstName: bbUser.first,
                  lastName: bbUser.last
                  // Add other BB fields if available
              });
          }

          req.login(user, (err) => {
              if (err) return res.redirect('/auth?error=login_failed');
              const stateObj = JSON.parse(Buffer.from(state as string, 'base64').toString());
              res.redirect(stateObj.origin || '/');
          });

      } catch (err) {
          console.error('Blackbaud Auth Error:', err);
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
      const milestones = await storage.getMilestones();
      res.json(milestones);
  });
  
  app.get(api.hackathon.awards.list.path, async (req, res) => {
      const awards = await storage.getAwards();
      res.json(awards);
  });

  // === IDEA ROUTES ===
  app.get(api.ideas.list.path, async (req, res) => {
      const ideas = await storage.getIdeas(req.query as any);
      res.json(ideas);
  });

  app.post(api.ideas.create.path, async (req, res) => {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const idea = await storage.createIdea({ ...req.body, authorId: req.user!.id });
      res.status(201).json(idea);
  });

  app.get(api.ideas.get.path, async (req, res) => {
      const idea = await storage.getIdea(parseInt(req.params.id));
      if (!idea) return res.status(404).json({ message: "Idea not found" });
      res.json(idea);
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
  
  app.post(api.ideas.vote.path, async (req, res) => {
      if (!req.isAuthenticated()) return res.sendStatus(401);
      const count = await storage.voteIdea(parseInt(req.params.id), req.user!.id);
      res.json({ count });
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
