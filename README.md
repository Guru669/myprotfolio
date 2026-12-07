# GURU.DEV

Responsive CRT-inspired developer portfolio for Guru Prasanth. React 19, TypeScript, Vite, Tailwind CSS and Three.js.

## Development

Use Node.js 24 LTS (see .nvmrc).

```sh
npm ci
npm run dev
npm run typecheck
npm run format:check
npm run build
npm test
npm run preview
```

No registry setup script, generated build output or installed dependencies are committed. The lockfile is committed for reproducible installs. The production build pre-renders the main content and generates dist.

## Vercel

Import Guru669/myprotfolio into Vercel and select the root directory. The included vercel.json selects Vite, npm ci, npm run build, and dist. Connect GitHub to Vercel for PR preview deployments and production deployment on merge. GitHub Actions runs the independent checks without deployment secrets.

Optional environment variables: VITE_RESUME_URL (public resume path) and GITHUB_TOKEN (server-only token for the contribution calendar). No token is needed for the frontend build; without it the calendar reports unavailable. Never use a VITE_ prefix for secrets.

## Assets

Project screenshots are captured from the public project frontends, not production records. Example numbers shown in those screenshots are not claimed outcomes. The CRT video and model are adapted from the user-supplied PHOSPHOR reference. Confirm redistribution and commercial-use permissions before publishing the media repository. Asset paths are local and the build does not download templates.

## Structure

- src: application, reusable components, profile data and styles
- api: optional server-side contribution endpoint
- public: required static media
- scripts: HTML pre-render step
- tests: build-output integrity tests
