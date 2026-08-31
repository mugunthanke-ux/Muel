# Contributing to OpenSource Pulse

Thanks for your interest in contributing.

## Development setup
1. Fork and clone this repository.
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env.local`
4. Run development server: `npm run dev`

## Standards
- Use TypeScript and existing architecture under `src/`.
- Keep API logic inside `src/lib/github` and route handlers.
- Add tests for logic updates in `src/**/*.test.ts`.

## Pull Requests
- Describe problem and solution.
- Include screenshots for UI changes.
- Ensure `npm run lint`, `npm run typecheck`, `npm run test`, and `npm run build` pass.

## Community
Please follow our code of conduct.
