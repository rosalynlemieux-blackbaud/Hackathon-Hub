# Off the Grid - Hackathon Management Platform

## Overview
Full-stack hackathon management platform supporting internal innovation hackathons with three user roles (Participant, Judge, Admin), idea submission and judging workflows, team formation, and Blackbaud SKY API OAuth authentication.

## Tech Stack
- **Backend**: Node.js + Express + TypeScript
- **Frontend**: React + TypeScript + Vite
- **Database**: PostgreSQL with Drizzle ORM
- **UI**: shadcn/ui + Tailwind CSS
- **Auth**: Passport.js (local + Blackbaud OAuth)
- **AI**: OpenAI integration for Spark AI brainstorming assistant

## Project Structure
```
shared/
  schema.ts       - Drizzle schema (users, profiles, hackathons, tracks, awards, criteria, teams, ideas, comments, ratings, votes)
  routes.ts       - API route definitions with Zod schemas
  models/chat.ts  - Chat model types
server/
  routes.ts       - Express API routes (auth, hackathon config, ideas, teams, comments, profile, admin, AI)
  storage.ts      - Database storage interface and implementation
  db.ts           - Database connection
  vite.ts         - Vite dev server setup
  index.ts        - Server entry point
  replit_integrations/ - OpenAI client setup
client/src/
  App.tsx          - Root component with routing
  pages/
    home.tsx       - Landing page with hero, tracks, CTA
    auth.tsx       - Login/Register with Blackbaud OAuth
    ideas-list.tsx - Ideas gallery with filters
    idea-detail.tsx - Idea detail with comments, voting, edit/submit, judge scoring
    create-idea.tsx - Idea submission form
    teams.tsx      - Teams list with create dialog and join requests
    people.tsx     - People directory with search and role filters
    profile.tsx    - User profile editor
    winners.tsx    - Winners showcase with confetti
    faq-rules.tsx  - FAQ accordion + Rules markdown
    admin.tsx      - Admin dashboard (settings, tracks, criteria, awards, users)
    spark-ai.tsx   - AI brainstorming chatbot
  hooks/
    use-auth.ts    - Authentication hook
    use-hackathon.ts - Hackathon config + tracks hooks
    use-ideas.ts   - Ideas CRUD hooks
    use-teams.ts   - Teams CRUD hooks
    use-profile.ts - Profile CRUD hooks
  components/
    layout-shell.tsx - Main layout with nav, mobile menu, footer
    ui/            - shadcn components
```

## Key API Endpoints
- `POST /api/auth/register` - Register (first user auto-admin)
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Current user (password stripped)
- `GET /api/auth/blackbaud/start` - Blackbaud OAuth redirect
- `GET /api/hackathon` - Hackathon config
- `GET /api/ideas` - List ideas (filters: status, trackId, search)
- `PUT /api/ideas/:id` - Update idea (author only)
- `POST /api/ideas/:id/submit` - Submit idea for judging (author only)
- `POST /api/ideas/:id/comments` - Add comment
- `POST /api/ideas/:id/ratings` - Submit judge scores (judge/admin only)
- `GET /api/ideas/:id/ratings` - Get ratings for idea (judge/admin only)
- `GET /api/teams` - List teams with leader/members
- `POST /api/teams/:id/join` - Request to join team
- `POST /api/teams/:id/requests/:reqId/approve` - Approve join request (leader only)
- `POST /api/teams/:id/requests/:reqId/reject` - Reject join request (leader only)
- `GET /api/people` - Public user directory with profiles
- `GET/PUT /api/profile` - User profile
- `GET /api/admin/users` - Admin: list users
- `GET /api/criteria` - Judging criteria
- `GET /api/awards` - Awards
- `GET /api/winners` - Winners

## Environment Variables
- `DATABASE_URL` - PostgreSQL connection
- `SESSION_SECRET` - Express session secret
- `BB_APPLICATION_ID` - Blackbaud OAuth app ID
- `BB_APPLICATION_SECRET` - Blackbaud OAuth app secret
- `BB_API_SUBSCRIPTION_KEY` - Blackbaud API subscription key

## User Preferences
- Uses DiceBear API for avatar generation
- Blackbaud blue color scheme (primary: HSL 207)
- Outfit font for headings, Inter for body
