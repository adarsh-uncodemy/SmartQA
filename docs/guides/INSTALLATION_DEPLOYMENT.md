# Installation and Deployment Guide

## Prerequisites

- Node.js 18 or later (Node.js 20+ recommended).
- npm 9 or later.
- A current browser such as Chrome, Edge, Firefox, or Safari.

## Install and run locally

1. Extract the SmartQA frontend ZIP.
2. Open a terminal in the `smartqa` project folder (the folder containing `package.json`).
3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the Vite development server:

   ```bash
   npm run dev
   ```

5. Open the URL printed in the terminal, normally `http://localhost:5173`.

Keep the terminal process running while you use the development app. Press `Ctrl+C` to stop it.

## Available npm commands

| Command | Purpose |
|---|---|
| `npm run dev` | Start the local Vite development server |
| `npm test` | Run Node's built-in analyzer tests |
| `npm run build` | Create production files in `dist/` |
| `npm run preview` | Serve the production build locally |

## Create a production build

```bash
npm run build
npm run preview
```

Vite writes deployable static files to `dist/`. The preview command serves that output for a local smoke check.

## Deploy to a static host

SmartQA is currently a client-side frontend. For Vercel, Netlify, or another static host, use:

- Build command: `npm run build`
- Output directory: `dist`
- Install command: `npm install`

If deploying under a sub-path rather than a domain root, confirm the Vite `base` setting and hosting rewrite behavior. For a single-page app, configure the host to serve `index.html` for application routes if client-side routes are added later.

## Environment variables

The delivered frontend can run without a backend URL. `.env.example` is provided as a placeholder for future integration. If adding an API, a public frontend variable such as `VITE_API_BASE_URL` may contain only a base URL. Do not put private keys, database credentials, or LLM provider secrets in frontend environment variables.

## Common setup problems

- `npm` is not recognized: install Node.js LTS, reopen the terminal, and run `node -v` and `npm -v`.
- Port 5173 is busy: use the alternate URL Vite prints or stop the process using that port.
- Missing dependency: run `npm install` from the folder containing `package.json`.
- Blank or stale page after changes: check the browser console and restart the Vite server; try a hard refresh.
