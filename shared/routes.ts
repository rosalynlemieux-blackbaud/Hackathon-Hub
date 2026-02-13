import { z } from 'zod';
import {
  insertUserSchema,
  insertProfileSchema,
  insertHackathonSchema,
  insertTrackSchema,
  insertAwardSchema,
  insertCriteriaSchema,
  insertMilestoneSchema,
  insertTeamSchema,
  insertIdeaSchema,
  insertCommentSchema,
  insertRatingSchema,
  users,
  profiles,
  hackathons,
  tracks,
  awards,
  judgingCriteria,
  milestones,
  teams,
  ideas,
  comments,
  ideaRatings,
  teamMembers,
  teamJoinRequests,
  judgeAssignments
} from './schema';

// Shared error schemas
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  // === AUTH ===
  auth: {
    login: {
      method: 'POST' as const,
      path: '/api/auth/login' as const,
      input: z.object({ email: z.string().email(), password: z.string() }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout' as const,
      responses: {
        200: z.void(),
      },
    },
    register: {
      method: 'POST' as const,
      path: '/api/auth/register' as const,
      input: insertUserSchema,
      responses: {
        201: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    me: {
      method: 'GET' as const,
      path: '/api/auth/me' as const,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: z.null(),
      },
    },
    blackbaudStart: {
        method: 'GET' as const,
        path: '/api/auth/blackbaud/start' as const,
        input: z.object({ origin: z.string().optional() }),
        responses: {
            200: z.object({ url: z.string() })
        }
    },
    blackbaudCallback: {
        method: 'GET' as const,
        path: '/api/auth/blackbaud/callback' as const,
        input: z.object({ code: z.string(), state: z.string() }),
        responses: {
            200: z.void() // Redirects
        }
    }
  },

  // === HACKATHON CONFIG ===
  hackathon: {
    get: {
      method: 'GET' as const,
      path: '/api/hackathon' as const,
      responses: {
        200: z.custom<typeof hackathons.$inferSelect>(),
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/hackathon' as const,
      input: insertHackathonSchema.partial(),
      responses: {
        200: z.custom<typeof hackathons.$inferSelect>(),
      },
    },
    // Sub-resources
    tracks: {
        list: { method: 'GET' as const, path: '/api/tracks' as const, responses: { 200: z.array(z.custom<typeof tracks.$inferSelect>()) } },
        create: { method: 'POST' as const, path: '/api/tracks' as const, input: insertTrackSchema, responses: { 201: z.custom<typeof tracks.$inferSelect>() } },
        update: { method: 'PUT' as const, path: '/api/tracks/:id' as const, input: insertTrackSchema.partial(), responses: { 200: z.custom<typeof tracks.$inferSelect>() } },
        delete: { method: 'DELETE' as const, path: '/api/tracks/:id' as const, responses: { 204: z.void() } },
    },
    criteria: {
        list: { method: 'GET' as const, path: '/api/criteria' as const, responses: { 200: z.array(z.custom<typeof judgingCriteria.$inferSelect>()) } },
        create: { method: 'POST' as const, path: '/api/criteria' as const, input: insertCriteriaSchema, responses: { 201: z.custom<typeof judgingCriteria.$inferSelect>() } },
        update: { method: 'PUT' as const, path: '/api/criteria/:id' as const, input: insertCriteriaSchema.partial(), responses: { 200: z.custom<typeof judgingCriteria.$inferSelect>() } },
        delete: { method: 'DELETE' as const, path: '/api/criteria/:id' as const, responses: { 204: z.void() } },
    },
    milestones: {
        list: { method: 'GET' as const, path: '/api/milestones' as const, responses: { 200: z.array(z.custom<typeof milestones.$inferSelect>()) } },
        create: { method: 'POST' as const, path: '/api/milestones' as const, input: insertMilestoneSchema, responses: { 201: z.custom<typeof milestones.$inferSelect>() } },
        update: { method: 'PUT' as const, path: '/api/milestones/:id' as const, input: insertMilestoneSchema.partial(), responses: { 200: z.custom<typeof milestones.$inferSelect>() } },
        delete: { method: 'DELETE' as const, path: '/api/milestones/:id' as const, responses: { 204: z.void() } },
    },
     awards: {
        list: { method: 'GET' as const, path: '/api/awards' as const, responses: { 200: z.array(z.custom<typeof awards.$inferSelect>()) } },
        create: { method: 'POST' as const, path: '/api/awards' as const, input: insertAwardSchema, responses: { 201: z.custom<typeof awards.$inferSelect>() } },
        update: { method: 'PUT' as const, path: '/api/awards/:id' as const, input: insertAwardSchema.partial(), responses: { 200: z.custom<typeof awards.$inferSelect>() } },
        delete: { method: 'DELETE' as const, path: '/api/awards/:id' as const, responses: { 204: z.void() } },
    },
  },

  // === IDEAS ===
  ideas: {
    list: {
      method: 'GET' as const,
      path: '/api/ideas' as const,
      input: z.object({
        status: z.enum(['draft', 'public', 'submitted', 'winner', 'archived']).optional(),
        trackId: z.string().optional(),
        search: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof ideas.$inferSelect & { author: typeof users.$inferSelect }>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/ideas' as const,
      input: insertIdeaSchema.omit({ hackathonId: true, authorId: true }),
      responses: {
        201: z.custom<typeof ideas.$inferSelect>(),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/ideas/:id' as const,
      responses: {
        200: z.custom<typeof ideas.$inferSelect & {
            author: typeof users.$inferSelect,
            team?: typeof teams.$inferSelect,
            track?: typeof tracks.$inferSelect,
            comments: (typeof comments.$inferSelect & { author: typeof users.$inferSelect })[],
            ratings: typeof ideaRatings.$inferSelect[]
        }>(),
        404: errorSchemas.notFound,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/ideas/:id' as const,
      input: insertIdeaSchema.partial(),
      responses: {
        200: z.custom<typeof ideas.$inferSelect>(),
      },
    },
    submit: {
        method: 'POST' as const,
        path: '/api/ideas/:id/submit' as const,
        responses: { 200: z.custom<typeof ideas.$inferSelect>() }
    },
    vote: {
        method: 'POST' as const,
        path: '/api/ideas/:id/vote' as const,
        responses: { 200: z.object({ count: z.number() }) }
    },
    assignJudge: {
        method: 'POST' as const,
        path: '/api/ideas/:id/assign-judge' as const,
        input: z.object({ judgeId: z.number() }),
        responses: { 201: z.custom<typeof judgeAssignments.$inferSelect>() }
    }
  },

  // === TEAMS ===
  teams: {
    list: {
      method: 'GET' as const,
      path: '/api/teams' as const,
      responses: {
        200: z.array(z.custom<typeof teams.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/teams' as const,
      input: insertTeamSchema,
      responses: {
        201: z.custom<typeof teams.$inferSelect>(),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/teams/:id' as const,
      responses: {
        200: z.custom<typeof teams.$inferSelect & {
            leader: typeof users.$inferSelect,
            members: (typeof users.$inferSelect & { joinedAt: string })[]
        }>(),
      },
    },
    joinRequest: {
        method: 'POST' as const,
        path: '/api/teams/:id/join' as const,
        input: z.object({ message: z.string().optional() }),
        responses: { 201: z.custom<typeof teamJoinRequests.$inferSelect>() }
    }
  },

  // === AI ===
  ai: {
    spark: {
      method: 'POST' as const,
      path: '/api/ai/spark' as const,
      input: z.object({
        messages: z.array(z.object({ role: z.enum(['user', 'system', 'assistant']), content: z.string() }))
      }),
      responses: {
        200: z.object({
            message: z.string(),
            ideaProposal: z.object({
                title: z.string(),
                description: z.string(),
                readyToSubmit: z.boolean()
            }).optional()
        })
      }
    }
  }
};

export type CreateIdeaRequest = z.infer<typeof api.ideas.create.input>;
export type UpdateIdeaRequest = Partial<CreateIdeaRequest>;

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
