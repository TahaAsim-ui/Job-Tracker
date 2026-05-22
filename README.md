# Job Tracker

Job Tracker is an in-progress application for organizing job searches, resumes, applications, and AI-assisted matching workflows. The repository currently includes:

- A Next.js web app for authentication, dashboard views, jobs, applications, resumes, and profile management
- Supabase schema and row-level security migrations for local development
- AI-powered job parsing, resume parsing, scoring, and tailoring endpoints
- A browser extension starter that can capture job information from ATS pages such as Greenhouse

## Project Status

This is an incomplete project. The core structure and several product flows are already present, but the app is still under active development and should be treated as a work in progress rather than a finished production release.

## Current Focus

Recent project maintenance is focused on keeping the job tracking workflow clear and easy to resume: improving documentation, preserving the local development setup, and tightening the path from saved job listings to application follow-up.

## Tech Stack

- Next.js 15
- React 19
- TypeScript
- Tailwind CSS
- Supabase
- Anthropic API integration
- pnpm workspaces
- Docker for the local Supabase development stack

## Repository Layout

```text
apps/
  web/         Main Next.js application
  extension/   Browser extension prototype
supabase/
  migrations/  Database schema and RLS policies
```

## Requirements

- Node.js 20 or newer is recommended
- pnpm
- Docker Desktop or another Docker-compatible runtime
- Supabase CLI dependencies installed through the workspace
- An Anthropic API key if you want to use the AI-assisted features

## Environment Setup

Copy the example environment file and fill in the local values:

```bash
cp apps/web/.env.local.example apps/web/.env.local
```

The example file expects:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `ANTHROPIC_API_KEY`
- `NEXT_PUBLIC_APP_URL`

## Running Locally

Install dependencies:

```bash
pnpm install
```

Start the local Supabase stack:

```bash
pnpm db:start
```

The database scripts use Docker behind the scenes. After Supabase starts, use the values from:

```bash
pnpm db:status
```

to populate `apps/web/.env.local`.

Run the web app:

```bash
pnpm dev
```

Then open the app at:

```text
http://localhost:3000
```

## Useful Commands

```bash
pnpm dev
pnpm build
pnpm type-check
pnpm db:start
pnpm db:stop
pnpm db:reset
pnpm db:status
```

## Browser Extension

The extension source lives in `apps/extension`. It is currently a prototype and may require additional packaging or browser-specific setup before regular use.

## Notes

- Local database development depends on Docker because Supabase runs its local services in containers.
- AI features require a valid `ANTHROPIC_API_KEY`.
- The repository includes useful foundations for a fuller job tracking workflow, but there are still unfinished product and polish tasks ahead.
