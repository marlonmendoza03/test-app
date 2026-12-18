# Test App (UI)

Frontend for the forms app. React 19 + TypeScript + Vite + MUI. The API lives in the sibling `test-app-api` folder and runs on port 5000. The UI provides OAuth login, form listing/search, and create, update, and delete screens.

## Requirements

- Node.js (LTS)
- The API (`test-app-api`) running on `http://localhost:5000` for local development

## Local development

Start the API and the UI in separate terminals:

```bash
# Terminal 1 — API (in the test-app-api folder)
cd test-app-api
npm install
npm run dev   # starts on http://localhost:5000

# Terminal 2 — UI
npm install
npm run dev   # starts on http://localhost:5173
```

The UI opens at `http://localhost:5173`. Vite proxies `/forms` and `/auth` requests to `http://localhost:5000` (see `vite.config.ts`), so the app talks to the API same-origin with no CORS setup.

Other scripts:

```bash
npm run lint      # ESLint
npm test          # Jest
npm run build     # Type-check + production build into dist/
npm run preview   # Serve the production build locally (proxies like dev)
```

## Environment variables

| Variable            | Default   | Notes                                                                                                        |
| ------------------- | --------- | ------------------------------------------------------------------------------------------------------------ |
| `VITE_API_BASE_URL` | *(empty)* | API origin prefix for fetch requests. Leave unset locally (the dev proxy handles it). Set it for production. |

Create a `.env` file (gitignored) when you need to override:

```bash
# .env
VITE_API_BASE_URL=http://localhost:5000
```

## Deploying the UI to Vercel

1. Push the repo to GitHub, then import the project in Vercel. It auto-detects Vite (build command `npm run build`, output directory `dist`).
2. Set the environment variable `VITE_API_BASE_URL` to your deployed API origin (e.g. `https://your-api.example.com`) under **Settings → Environment Variables** for Production (and Preview/Staging if needed). Vite bakes `VITE_*` vars into the build, so redeploy after changing them.
3. Since the UI and API will be on different origins, the API must allow cross-origin requests, and the httpOnly session cookie must be compatible with credentials requests (CORS `Access-Control-Allow-Credentials` + a `SameSite` attribute that permits cross-site cookies, e.g. `none` over HTTPS).

## Project structure

```
src/
├── api/         # API clients (forms, auth) and shared fetch wrapper
├── components/  # Reusable UI components
├── common/      # Shared types
├── hooks/       # Custom hooks (useAuth, useDebounce)
├── views/       # Pages (Login, Forms, Create Form, Form Detail)
└── App.tsx      # Routes + providers
tests/           # Unit tests, organized by source area
```
