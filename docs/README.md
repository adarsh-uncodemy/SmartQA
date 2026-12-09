# SmartQA Documentation Pack

This folder contains guides for **SmartQA - AI-Powered Testing Assistant**, the React + Vite frontend project.

## Read in this order

1. `SmartQA_Project_Documentation.pdf` - combined manual for setup, features, architecture, analyzer behavior, data, and deployment.
2. `SmartQA_Project_Documentation.docx` - editable version of the same manual.
3. `guides/USER_GUIDE.md` - step-by-step instructions for using the UI.
4. `guides/TECHNICAL_GUIDE.md` - source structure, state, diagnostic logic, and testing.
5. `guides/BACKEND_INTEGRATION.md` - suggested REST API contracts and production integration approach.
6. `guides/INSTALLATION_DEPLOYMENT.md` - local setup and static deployment.
7. `guides/TROUBLESHOOTING_TESTING.md` - test checklist and common fixes.

## Important scope note

The included project is a frontend demo. The analyzer is a local regular-expression/rule-based matcher; it does not call an LLM. The test-run flow records simulated results; it does not launch Playwright, Selenium, Cypress, or another runner. Workspace data is stored in the current browser profile using `localStorage`.

## Fast start

```bash
cd smartqa
npm install
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

## Useful commands

```bash
npm test        # Run analyzer unit tests
npm run build   # Build production assets into dist/
npm run preview # Preview the production build locally
```

The documentation describes the delivered frontend as it exists, and identifies backend features as recommendations rather than built-in functionality.
