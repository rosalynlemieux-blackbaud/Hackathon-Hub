import { pgTable, text, serial, integer, boolean, timestamp, jsonb, date, primaryKey, real, type AnyPgColumn } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Import chat models to re-export
export * from "./models/chat";

// === USER & AUTH ===
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  password: text("password"), // Nullable for Blackbaud-only users
  blackbaudId: text("blackbaud_id").unique(),
  blackbaudLinked: boolean("blackbaud_linked").default(false),
  name: text("name").notNull(),
  avatarUrl: text("avatar_url"),
  isAdmin: boolean("is_admin").default(false),
  isJudge: boolean("is_judge").default(false),
  isBanned: boolean("is_banned").default(false),
  bannedAt: timestamp("banned_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const profiles = pgTable("profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  department: text("department"),
  location: text("location"),
  skills: text("skills").array(),
  interests: text("interests").array(),
  // Blackbaud specific fields
  firstName: text("first_name"),
  lastName: text("last_name"),
  title: text("title"),
  phone: text("phone"),
  jobTitle: text("job_title"),
  organization: text("organization"),
  birthdate: date("birthdate"),
  environmentId: text("environment_id"),
  environmentName: text("environment_name"),
  legalEntityId: text("legal_entity_id"),
  legalEntityName: text("legal_entity_name"),
  merchantAccounts: jsonb("merchant_accounts").$type<{id: string, name: string, currency: string, mode: string, active: boolean}[]>(),
});

// === HACKATHON CONFIG ===
export const hackathons = pgTable("hackathons", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  logoUrl: text("logo_url"),
  ledeImageUrl: text("lede_image_url"),
  registrationOpen: boolean("registration_open").default(true),
  submissionDeadline: timestamp("submission_deadline"),
  judgingStart: timestamp("judging_start"),
  judgingEnd: timestamp("judging_end"),
  rules: text("rules"), // Markdown
  faq: jsonb("faq").$type<{question: string, answer: string}[]>(),
  terms: text("terms"),
  swagInfo: text("swag_info"), // HTML
});

export const tracks = pgTable("tracks", {
  id: serial("id").primaryKey(),
  hackathonId: integer("hackathon_id").notNull().references(() => hackathons.id),
  name: text("name").notNull(),
  tagline: text("tagline"),
  description: text("description"),
  icon: text("icon"),
  backgroundImageUrl: text("background_image_url"),
  sortOrder: integer("sort_order").default(0),
});

export const awards = pgTable("awards", {
  id: serial("id").primaryKey(),
  hackathonId: integer("hackathon_id").notNull().references(() => hackathons.id),
  trackId: integer("track_id").references(() => tracks.id), // Nullable = General award
  name: text("name").notNull(),
  description: text("description"),
  icon: text("icon"),
  prize: text("prize"),
  backgroundImageUrl: text("background_image_url"),
  sortOrder: integer("sort_order").default(0),
});

export const judgingCriteria = pgTable("judging_criteria", {
  id: serial("id").primaryKey(),
  hackathonId: integer("hackathon_id").notNull().references(() => hackathons.id),
  name: text("name").notNull(),
  description: text("description"),
  bulletPoints: jsonb("bullet_points").$type<string[]>(),
  icon: text("icon"),
  maxScore: integer("max_score").default(10),
  weight: real("weight").default(1),
  sortOrder: integer("sort_order").default(0),
});

export const milestones = pgTable("milestones", {
  id: serial("id").primaryKey(),
  hackathonId: integer("hackathon_id").notNull().references(() => hackathons.id),
  title: text("title").notNull(),
  date: timestamp("date").notNull(),
  description: text("description"),
  isCompleted: boolean("is_completed").default(false),
  sortOrder: integer("sort_order").default(0),
});

// === TEAMS & IDEAS ===
export const teams = pgTable("teams", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  imageUrl: text("image_url"),
  leaderId: integer("leader_id").notNull().references(() => users.id),
  maxSize: integer("max_size").default(5),
  skillsNeeded: text("skills_needed").array(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const teamMembers = pgTable("team_members", {
  teamId: integer("team_id").notNull().references(() => teams.id),
  userId: integer("user_id").notNull().references(() => users.id),
  joinedAt: timestamp("joined_at").defaultNow(),
}, (t) => ({
  pk: primaryKey({ columns: [t.teamId, t.userId] }),
}));

export const teamJoinRequests = pgTable("team_join_requests", {
  id: serial("id").primaryKey(),
  teamId: integer("team_id").notNull().references(() => teams.id),
  userId: integer("user_id").notNull().references(() => users.id),
  message: text("message"),
  status: text("status").$type<"pending" | "approved" | "rejected">().default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const ideas = pgTable("ideas", {
  id: serial("id").primaryKey(),
  hackathonId: integer("hackathon_id").notNull().references(() => hackathons.id),
  trackId: integer("track_id").references(() => tracks.id),
  authorId: integer("author_id").notNull().references(() => users.id),
  teamId: integer("team_id").references(() => teams.id),
  title: text("title").notNull(),
  description: text("description").notNull(),
  status: text("status").$type<"draft" | "public" | "submitted" | "winner" | "archived">().default("draft"),
  winnerAwardId: integer("winner_award_id"),
  tags: text("tags").array(),
  videoUrl: text("video_url"),
  repoUrl: text("repo_url"),
  demoUrl: text("demo_url"),
  voteCount: integer("vote_count").default(0),
  submittedAt: timestamp("submitted_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// === JUDGING & FEEDBACK ===
export const judgeAssignments = pgTable("judge_assignments", {
  id: serial("id").primaryKey(),
  ideaId: integer("idea_id").notNull().references(() => ideas.id),
  judgeId: integer("judge_id").notNull().references(() => users.id),
});

export const ideaRatings = pgTable("idea_ratings", {
  id: serial("id").primaryKey(),
  ideaId: integer("idea_id").notNull().references(() => ideas.id),
  judgeId: integer("judge_id").notNull().references(() => users.id),
  scores: jsonb("scores").$type<{criterionId: number, score: number, feedback: string}[]>(),
  overallFeedback: text("overall_feedback"),
  submittedAt: timestamp("submitted_at").defaultNow(),
});

export const comments = pgTable("comments", {
  id: serial("id").primaryKey(),
  ideaId: integer("idea_id").notNull().references(() => ideas.id),
  authorId: integer("author_id").notNull().references(() => users.id),
  content: text("content").notNull(),
  parentId: integer("parent_id").references((): AnyPgColumn => comments.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const ideaVotes = pgTable("idea_votes", {
  ideaId: integer("idea_id").notNull().references(() => ideas.id),
  userId: integer("user_id").notNull().references(() => users.id),
}, (t) => ({
  pk: primaryKey({ columns: [t.ideaId, t.userId] }),
}));


// === RELATIONS ===
export const usersRelations = relations(users, ({ one, many }) => ({
  profile: one(profiles, { fields: [users.id], references: [profiles.userId] }),
  teamsLed: many(teams),
  teamMemberships: many(teamMembers),
  ideas: many(ideas),
  assignments: many(judgeAssignments),
  ratings: many(ideaRatings),
}));

export const teamsRelations = relations(teams, ({ one, many }) => ({
  leader: one(users, { fields: [teams.leaderId], references: [users.id] }),
  members: many(teamMembers),
  joinRequests: many(teamJoinRequests),
  ideas: many(ideas),
}));

export const teamMembersRelations = relations(teamMembers, ({ one }) => ({
  team: one(teams, { fields: [teamMembers.teamId], references: [teams.id] }),
  user: one(users, { fields: [teamMembers.userId], references: [users.id] }),
}));

export const ideasRelations = relations(ideas, ({ one, many }) => ({
  author: one(users, { fields: [ideas.authorId], references: [users.id] }),
  team: one(teams, { fields: [ideas.teamId], references: [teams.id] }),
  track: one(tracks, { fields: [ideas.trackId], references: [tracks.id] }),
  hackathon: one(hackathons, { fields: [ideas.hackathonId], references: [hackathons.id] }),
  ratings: many(ideaRatings),
  comments: many(comments),
  assignments: many(judgeAssignments),
}));

export const judgeAssignmentsRelations = relations(judgeAssignments, ({ one }) => ({
  idea: one(ideas, { fields: [judgeAssignments.ideaId], references: [ideas.id] }),
  judge: one(users, { fields: [judgeAssignments.judgeId], references: [users.id] }),
}));

export const ideaRatingsRelations = relations(ideaRatings, ({ one }) => ({
  idea: one(ideas, { fields: [ideaRatings.ideaId], references: [ideas.id] }),
  judge: one(users, { fields: [ideaRatings.judgeId], references: [users.id] }),
}));


// === ZOD SCHEMAS ===
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true });
export const insertProfileSchema = createInsertSchema(profiles).omit({ id: true });
export const insertHackathonSchema = createInsertSchema(hackathons).omit({ id: true });
export const insertTrackSchema = createInsertSchema(tracks).omit({ id: true });
export const insertAwardSchema = createInsertSchema(awards).omit({ id: true });
export const insertCriteriaSchema = createInsertSchema(judgingCriteria).omit({ id: true });
export const insertMilestoneSchema = createInsertSchema(milestones).omit({ id: true });
export const insertTeamSchema = createInsertSchema(teams).omit({ id: true, createdAt: true });
export const insertIdeaSchema = createInsertSchema(ideas).omit({ id: true, createdAt: true, voteCount: true, submittedAt: true });
export const insertCommentSchema = createInsertSchema(comments).omit({ id: true, createdAt: true });
export const insertRatingSchema = createInsertSchema(ideaRatings).omit({ id: true, submittedAt: true });

// === API TYPES ===
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Profile = typeof profiles.$inferSelect;
export type Hackathon = typeof hackathons.$inferSelect;
export type Track = typeof tracks.$inferSelect;
export type Award = typeof awards.$inferSelect;
export type JudgingCriteria = typeof judgingCriteria.$inferSelect;
export type Idea = typeof ideas.$inferSelect;
export type Team = typeof teams.$inferSelect;
export type Comment = typeof comments.$inferSelect;

export type CreateIdeaRequest = z.infer<typeof insertIdeaSchema>;
export type UpdateIdeaRequest = Partial<CreateIdeaRequest>;

export interface LoginResponse {
  user: User;
  token?: string; // If using JWT/session, but here likely session cookie
}

export interface IdeaWithDetails extends Idea {
  author: User;
  team?: Team;
  track?: Track;
  tags: string[];
}
