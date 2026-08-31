# OpenSource Pulse

OpenSource Pulse is a production-ready open-source web app that helps developers discover, track, and understand GitHub open-source contributions.

## Features
- GitHub profile search (avatar, bio, followers, repos, account age)
- Contribution dashboard (stars, forks, issues, PR metrics)
- Pull request analytics and trend charts
- Repository explorer with sorting and health heuristic
- Contributor recognition badges from measurable GitHub data
- **Unofficial contribution readiness tracker**
- Demo mode when API credentials are unavailable
- Dark/light mode, loading skeletons, empty/error states

## Screenshots
- _Add dashboard screenshots here_

## Tech Stack
- Next.js (App Router) + TypeScript
- Tailwind CSS
- GitHub REST API
- Recharts
- Lucide Icons
- Vitest for unit tests

## Local Installation
```bash
git clone https://github.com/mugunthanke-ux/Muel.git
cd Muel
npm install
cp .env.example .env.local
npm run dev
```

## Environment Variables
See `.env.example`:
- `GITHUB_TOKEN` (optional but recommended)
- `NEXT_PUBLIC_ENABLE_DEMO_MODE` (`true`/`false`)

## GitHub API Setup
1. Create a personal access token with public repository read access.
2. Put it in `.env.local` as `GITHUB_TOKEN`.

## Development Commands
- `npm run dev`
- `npm run lint`
- `npm run typecheck`
- `npm run test`
- `npm run build`

## Project Architecture
- `src/app` - pages and API routes
- `src/components` - reusable UI blocks
- `src/lib/github` - GitHub API and analytics logic
- `src/types` - shared TypeScript types

## Contribution Guide
See [CONTRIBUTING.md](./CONTRIBUTING.md).

## Code of Conduct
See [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md).

## Security Policy
See [SECURITY.md](./SECURITY.md).

## License
MIT ([LICENSE](./LICENSE))

## Roadmap
See [ROADMAP.md](./ROADMAP.md).
