# SmartQA — AI-Powered Testing Assistant (Frontend)

SmartQA is a responsive QA workspace built with **React + Vite**. It helps a tester inspect failed test output, understand likely failure categories, see suggested fixes and code examples, manage test cases, review simulated test runs, and export quality reports.

> **Important implementation note:** This deliverable is a fully interactive frontend demo. The failure analyzer currently uses an in-browser, rule-based pattern engine. It does not call a hosted AI model, and the test-run action creates simulated run records rather than launching a real browser automation suite. Those integrations require a backend and are described below.

## Features

### 1. Overview dashboard
- Test case, pass rate, failure, and flaky-test metrics.
- Execution activity chart and suite-health distribution.
- Recent run history and test cases that need attention.
- Quick access to the failure analyzer and new test run flow.

### 2. Failure analyzer
- Paste raw logs directly into the editor.
- Load four built-in sample failures.
- Upload `.log`, `.txt`, `.json`, `.out`, or another text file (maximum 5 MB).
- Recognizes common patterns: timeouts, locator/selector errors, assertion mismatches, API/network errors, null/undefined references, authentication/authorization failures, environment/configuration problems, and flaky-test signals.
- Displays likely root cause, severity, confidence estimate, prioritized fixes, and a code/approach example.
- Expand/collapse findings, view the relevant log excerpt, copy suggested code, export a text report, and reopen previous analyses.
- Logs stay in the browser; no upload to a server is performed by this version.

### 3. Test case management
- Create, edit, delete, search, and filter test cases.
- Track suite, owner, priority, status, duration, and last-updated information.
- Click a status pill to cycle through Passed, Failed, Flaky, and Blocked.
- Export the current test case list as CSV.

### 4. Test runs
- Start a configurable demo run for all cases, smoke tests, regression, or checkout.
- Select a browser and environment label.
- Review run details, result counts, pass rate, duration, and configuration.
- Filter runs by all, failed, or passed; export run data to CSV.
- **Demo behavior:** no actual test suite is executed until a backend runner is connected.

### 5. Reports
- Overall execution pass rate, total executions, failed executions, and AI investigation count.
- Execution trend visualization and current test-case status distribution.
- Recent run summary and JSON report export.

### 6. Settings and data
- Switch between dark and light themes.
- Edit the local workspace display name.
- Toggle notification preferences.
- Export/import a JSON workspace backup.
- Restore starter demo data.

## Technology stack

| Area | Technology |
|---|---|
| UI | React 19 (installed from the `latest` npm tag) |
| Build tool / dev server | Vite |
| Language | JavaScript + JSX |
| Icons | Lucide React |
| Styling | Custom responsive CSS (no Tailwind build step required) |
| Browser persistence | `localStorage` |
| File handling | FileReader + Blob download APIs |

## Requirements

- Node.js 18+ (Node.js 20+ recommended)
- npm 9+
- A modern browser (Chrome, Edge, Firefox, or Safari)

## Run locally

1. Extract the ZIP and open a terminal in the `smartqa` folder.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the Vite development server:

   ```bash
   npm run dev
   ```

4. Open the local URL printed by Vite (normally `http://localhost:5173`).

## Production build

```bash
npm run build
npm run preview
```

Run the included local diagnostic-engine tests with:

```bash
npm test
```

The production assets are created in `dist/`. Deploy that folder to a static host such as Vercel, Netlify, or any static web server. Use the host's default Vite build command (`npm run build`) and output directory (`dist`).

## Project structure

```text
smartqa/
├── public/
│   └── favicon.svg
├── src/
│   ├── data/
│   │   └── seed.js          # Starter test cases and sample failure logs
│   ├── App.jsx              # App shell, pages, interactions, modals
│   ├── analyzer.js          # Local diagnostic / pattern matching engine
│   ├── main.jsx             # React entry point
│   └── styles.css           # Responsive UI and theme styles
├── docs/
│   ├── USER_GUIDE.md
│   ├── TECHNICAL_GUIDE.md
│   └── BACKEND_INTEGRATION.md
├── index.html
├── package.json
└── README.md
```

## Data and privacy

Workspace data is stored in browser `localStorage` under the key `smartqa-v1`. Notification preference toggles are stored separately under `smartqa-prefs`. Use **Settings → Export workspace backup** to save a JSON copy. Importing a backup replaces the current workspace data. Reset restores the original starter cases and runs and clears saved analyses.

Do not paste production secrets, access tokens, personal data, or confidential customer information into a shared demo browser. Although this version does not send logs to a server, the data remains accessible to users of the same browser profile until cleared.

## Backend integration path

For real AI-assisted diagnosis and execution, add a backend service that:

1. Accepts sanitized test logs and metadata.
2. Calls an approved LLM or diagnostic service from the server (never expose provider API keys in frontend code).
3. Returns structured findings: category, severity, confidence, likely cause, recommended fixes, and code suggestions.
4. Starts Playwright, Selenium, Cypress, or another runner in a controlled worker/container.
5. Stores test-run results, artifacts, traces, and reports in a database/object store.

See [`docs/BACKEND_INTEGRATION.md`](docs/BACKEND_INTEGRATION.md) for suggested endpoints and response shapes.

## Troubleshooting

- **`npm` is not recognized:** install Node.js LTS, reopen the terminal, and check `node -v` and `npm -v`.
- **Port 5173 is busy:** Vite will usually offer another port. Open the URL it prints.
- **Icons do not render:** run `npm install` again and confirm `lucide-react` is in `node_modules`.
- **Browser data looks stale:** use Settings → Reset demo data, or clear `localStorage` for the local site.
- **Clipboard does not work:** use localhost or HTTPS and allow clipboard access in the browser.
- **A log is not recognized:** include the first exception/error line, stack trace, test name, and relevant request/response context. Unknown logs still return general debugging guidance.
