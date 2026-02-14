import { db } from "./db";
import { 
  users, profiles, hackathons, tracks, awards, judgingCriteria, milestones,
  teams, teamMembers, teamJoinRequests, ideas, ideaRatings, ideaVotes,
  comments, judgeAssignments
} from "@shared/schema";
import { sql } from "drizzle-orm";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const seedData = JSON.parse(
  fs.readFileSync(path.join(__dirname, "../attached_assets/seed-data_1771029130551.json"), "utf-8")
);

async function seed() {
  console.log("Starting seed...");

  console.log("Clearing existing data...");
  await db.execute(sql`TRUNCATE TABLE idea_votes, idea_ratings, judge_assignments, comments, ideas, team_join_requests, team_members, teams, milestones, judging_criteria, awards, tracks, profiles, hackathons, users RESTART IDENTITY CASCADE`);

  const uuidToUserId: Record<string, number> = {};
  const uuidToHackathonId: Record<string, number> = {};
  const uuidToTrackId: Record<string, number> = {};
  const uuidToAwardId: Record<string, number> = {};
  const uuidToCriteriaId: Record<string, number> = {};
  const uuidToTeamId: Record<string, number> = {};
  const uuidToIdeaId: Record<string, number> = {};

  const uniqueUserUuids = new Set<string>();
  const userProfileMap: Record<string, any> = {};

  for (const p of seedData.profiles) {
    uniqueUserUuids.add(p.user_id);
    userProfileMap[p.user_id] = p;
  }

  const userRoleMap: Record<string, string> = {};
  for (const r of seedData.user_roles) {
    if (r.role === "admin") userRoleMap[r.user_id] = "admin";
    else if (r.role === "judge" && userRoleMap[r.user_id] !== "admin") userRoleMap[r.user_id] = "judge";
    else if (!userRoleMap[r.user_id]) userRoleMap[r.user_id] = r.role;
  }

  console.log(`Creating ${uniqueUserUuids.size} users...`);
  for (const uuid of uniqueUserUuids) {
    const profile = userProfileMap[uuid];
    const role = userRoleMap[uuid] || "participant";
    const [user] = await db.insert(users).values({
      email: profile.email,
      password: null,
      blackbaudId: profile.blackbaud_id || null,
      blackbaudLinked: profile.blackbaud_linked || false,
      name: profile.name,
      avatarUrl: profile.avatar || null,
      isAdmin: role === "admin",
      isJudge: role === "judge",
      isBanned: profile.banned || false,
      bannedAt: profile.banned_at ? new Date(profile.banned_at) : null,
    }).returning();
    uuidToUserId[uuid] = user.id;
    console.log(`  User: ${profile.name} (${profile.email}) → id=${user.id}, role=${role}`);
  }

  console.log("Creating profiles...");
  for (const p of seedData.profiles) {
    const userId = uuidToUserId[p.user_id];
    await db.insert(profiles).values({
      userId,
      department: p.department || null,
      location: p.location || null,
      skills: p.skills?.length > 0 ? p.skills : null,
      interests: p.interests?.length > 0 ? p.interests : null,
      firstName: p.first_name || null,
      lastName: p.last_name || null,
      title: p.title || null,
      phone: p.phone || null,
      jobTitle: p.job_title || null,
      organization: p.organization || null,
      birthdate: p.birthdate || null,
      environmentId: p.environment_id || null,
      environmentName: p.environment_name || null,
      legalEntityId: p.legal_entity_id || null,
      legalEntityName: p.legal_entity_name || null,
      merchantAccounts: p.merchant_accounts?.length > 0 ? p.merchant_accounts : null,
    });
  }

  console.log("Creating hackathon...");
  const h = seedData.hackathons[0];
  const [hackathon] = await db.insert(hackathons).values({
    name: h.name,
    description: h.description,
    logoUrl: h.logo_url,
    ledeImageUrl: h.lede_image_url,
    registrationOpen: true,
    submissionDeadline: h.submission_deadline ? new Date(h.submission_deadline) : null,
    judgingStart: h.judging_start ? new Date(h.judging_start) : null,
    judgingEnd: h.judging_end ? new Date(h.judging_end) : null,
    rules: h.rules,
    faq: h.faq,
    terms: h.terms,
    swagInfo: h.swag || null,
  }).returning();
  uuidToHackathonId[h.id] = hackathon.id;
  console.log(`  Hackathon: ${hackathon.name} → id=${hackathon.id}`);

  console.log(`Creating ${seedData.tracks.length} tracks...`);
  for (const t of seedData.tracks) {
    const [track] = await db.insert(tracks).values({
      hackathonId: uuidToHackathonId[t.hackathon_id],
      name: t.name,
      tagline: t.tagline,
      description: t.description,
      icon: t.icon,
      backgroundImageUrl: t.background_image_url,
      sortOrder: t.sort_order,
    }).returning();
    uuidToTrackId[t.id] = track.id;
    console.log(`  Track: ${track.name} → id=${track.id}`);
  }

  console.log(`Creating ${seedData.awards.length} awards...`);
  for (const a of seedData.awards) {
    const [award] = await db.insert(awards).values({
      hackathonId: uuidToHackathonId[a.hackathon_id],
      trackId: a.track_id ? uuidToTrackId[a.track_id] : null,
      name: a.name,
      description: a.description,
      icon: a.icon,
      prize: a.prize,
      backgroundImageUrl: a.background_image_url,
      sortOrder: a.sort_order,
    }).returning();
    uuidToAwardId[a.id] = award.id;
    console.log(`  Award: ${award.name} → id=${award.id}`);
  }

  console.log(`Creating ${seedData.judging_criteria.length} criteria...`);
  for (const c of seedData.judging_criteria) {
    const [criterion] = await db.insert(judgingCriteria).values({
      hackathonId: uuidToHackathonId[c.hackathon_id],
      name: c.name,
      description: c.description,
      bulletPoints: c.bullet_points,
      icon: c.icon,
      maxScore: c.max_score,
      weight: c.weight,
      sortOrder: c.sort_order,
    }).returning();
    uuidToCriteriaId[c.id] = criterion.id;
    console.log(`  Criterion: ${criterion.name} → id=${criterion.id}`);
  }

  console.log(`Creating ${seedData.milestones.length} milestones...`);
  for (const m of seedData.milestones) {
    await db.insert(milestones).values({
      hackathonId: uuidToHackathonId[m.hackathon_id],
      title: m.title,
      description: m.description,
      date: new Date(m.date),
      isCompleted: m.is_completed,
      sortOrder: m.sort_order,
    });
    console.log(`  Milestone: ${m.title}`);
  }

  console.log(`Creating ${seedData.teams.length} teams...`);
  for (const t of seedData.teams) {
    const [team] = await db.insert(teams).values({
      name: t.name,
      description: t.description,
      imageUrl: t.image_url,
      leaderId: uuidToUserId[t.leader_id],
      maxSize: t.max_size,
      skillsNeeded: t.skills?.length > 0 ? t.skills : null,
    }).returning();
    uuidToTeamId[t.id] = team.id;
    console.log(`  Team: ${team.name} → id=${team.id}`);
  }

  console.log(`Creating ${seedData.team_members.length} team members...`);
  for (const tm of seedData.team_members) {
    const teamId = uuidToTeamId[tm.team_id];
    const userId = uuidToUserId[tm.user_id];
    if (teamId && userId) {
      await db.insert(teamMembers).values({
        teamId,
        userId,
        joinedAt: new Date(tm.joined_at),
      }).onConflictDoNothing();
    }
  }

  console.log(`Creating ${seedData.ideas.length} ideas...`);
  for (const i of seedData.ideas) {
    const [idea] = await db.insert(ideas).values({
      hackathonId: uuidToHackathonId[i.hackathon_id],
      trackId: i.track_id ? uuidToTrackId[i.track_id] : null,
      authorId: uuidToUserId[i.author_id],
      teamId: i.team_id ? uuidToTeamId[i.team_id] : null,
      title: i.title,
      description: i.description,
      status: i.status,
      tags: i.tags?.length > 0 ? i.tags : null,
      videoUrl: i.video_url,
      repoUrl: i.repo_url,
      demoUrl: i.demo_url,
      voteCount: i.votes || 0,
      submittedAt: i.submitted_at ? new Date(i.submitted_at) : null,
    }).returning();
    uuidToIdeaId[i.id] = idea.id;
    console.log(`  Idea: ${idea.title} → id=${idea.id} (${idea.status})`);
  }

  console.log(`Creating ${seedData.idea_ratings.length} ratings...`);
  for (const r of seedData.idea_ratings) {
    const ideaId = uuidToIdeaId[r.idea_id];
    const judgeId = uuidToUserId[r.judge_id];
    if (ideaId && judgeId) {
      const mappedScores = r.scores
        .filter((s: any) => uuidToCriteriaId[s.criterionId])
        .map((s: any) => ({
          criterionId: uuidToCriteriaId[s.criterionId],
          score: s.score,
          feedback: s.feedback || "",
        }));
      await db.insert(ideaRatings).values({
        ideaId,
        judgeId,
        scores: mappedScores,
        overallFeedback: r.overall_feedback,
      });
      console.log(`  Rating for idea ${ideaId} by judge ${judgeId}`);
    }
  }

  console.log(`Creating ${seedData.team_join_requests.length} join requests...`);
  for (const jr of seedData.team_join_requests) {
    const teamId = uuidToTeamId[jr.team_id];
    const userId = uuidToUserId[jr.user_id];
    if (teamId && userId) {
      await db.insert(teamJoinRequests).values({
        teamId,
        userId,
        message: jr.message,
        status: jr.status,
      });
      console.log(`  Join request: user ${userId} → team ${teamId} (${jr.status})`);
    }
  }

  console.log("\nSeed complete!");
  console.log(`  Users: ${uniqueUserUuids.size}`);
  console.log(`  Hackathons: ${seedData.hackathons.length}`);
  console.log(`  Tracks: ${seedData.tracks.length}`);
  console.log(`  Awards: ${seedData.awards.length}`);
  console.log(`  Criteria: ${seedData.judging_criteria.length}`);
  console.log(`  Milestones: ${seedData.milestones.length}`);
  console.log(`  Teams: ${seedData.teams.length}`);
  console.log(`  Team Members: ${seedData.team_members.length}`);
  console.log(`  Ideas: ${seedData.ideas.length}`);
  console.log(`  Ratings: ${seedData.idea_ratings.length}`);
  console.log(`  Join Requests: ${seedData.team_join_requests.length}`);

  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
