# SmartQA Backend Integration Guide

## 1. Why add a backend?

The delivered SmartQA project is a frontend demo. A production implementation needs a backend for authenticated users, central persistence, real AI analysis, and controlled execution of test suites. Keep provider credentials and runner secrets on the server.

## 2. Recommended architecture

```text
React + Vite frontend
   ├── POST /api/v1/analyses ──> API service ──> LLM / diagnostic service
   ├── /api/v1/test-cases ────> API service ──> relational database
   ├── /api/v1/test-runs ─────> queue ──> isolated Playwright/Selenium worker
   └── /api/v1/reports ───────> reporting service / database
```

A worker should execute tests in a controlled container with time, memory, concurrency, and network limits. Persist structured results and store screenshots, videos, traces, and logs in private object storage.

## 3. Suggested API contract

### Analyze a test failure

`POST /api/v1/analyses`

Request:

```json
{
  "log": "[ERROR] TimeoutError: waiting for locator...",
  "testName": "LoginPage.spec.ts > allows a user to sign in",
  "framework": "playwright",
  "environment": "staging",
  "metadata": { "buildId": "build-123", "commit": "abc123" }
}
```

Response:

```json
{
  "id": "AN-1234567",
  "createdAt": "2026-11-25T10:42:00.000Z",
  "summary": "A locator timeout was detected.",
  "findings": [
    {
      "category": "Synchronization / timeout",
      "severity": "High",
      "confidence": 0.91,
      "cause": "The element did not become visible before the timeout.",
      "fixes": ["Wait for the expected UI state", "Check that the selector is current"],
      "code": "await expect(locator).toBeVisible();"
    }
  ]
}
```

Validate responses against a schema. If the frontend expects a confidence percentage from 0 to 100, convert server values consistently and document the meaning.

### Test case management

- `GET /api/v1/test-cases?status=Failed&query=login`
- `POST /api/v1/test-cases`
- `GET /api/v1/test-cases/:id`
- `PATCH /api/v1/test-cases/:id`
- `DELETE /api/v1/test-cases/:id`

### Test runs

- `POST /api/v1/test-runs` - accept suite, browser, environment, commit, and build metadata.
- `GET /api/v1/test-runs` - list executions.
- `GET /api/v1/test-runs/:id` - inspect status, result counts, and duration.
- `GET /api/v1/test-runs/:id/artifacts` - obtain authorized artifact links.

A test run is normally asynchronous. Return `202 Accepted` with a run ID and status URL. The frontend can poll the status endpoint or receive progress through Server-Sent Events or WebSockets.

### Reports

- `GET /api/v1/reports/quality?from=2026-11-18&to=2026-11-25`
- `GET /api/v1/reports/quality/export?format=json`

Aggregate report statistics from persisted execution records instead of generating historical trend values in the browser.

## 4. Frontend integration steps

1. Add `VITE_API_BASE_URL` to the frontend environment configuration.
2. Create `src/api/client.js` to handle fetch calls, auth headers, timeouts, and normalized errors.
3. Replace the local `analyzeLog()` call with `POST /api/v1/analyses`; preserve the finding object shape to reduce UI changes.
4. Replace local test-case create/update/delete behavior with the test-case endpoints.
5. Replace simulated `createRun()` with `POST /api/v1/test-runs` and poll until completion.
6. Replace local report aggregates with backend report responses.
7. Add authentication, workspace authorization, loading states, and API error handling.
8. Retain a demo/offline mode for preview and UI development.

## 5. Security and privacy controls

- Never put LLM API keys, runner credentials, or database passwords in `VITE_*` variables. Frontend variables are visible in the built client bundle.
- Authenticate every request and enforce workspace-level authorization on the server.
- Redact tokens, cookies, passwords, email addresses, and customer data from logs where appropriate.
- Validate file size and content type on both client and server.
- Keep artifacts private and issue short-lived signed URLs when necessary.
- Treat LLM responses and generated code as untrusted input. Sanitize rendered content and never execute returned code in the browser.
- Rate-limit analysis and run creation endpoints, set concurrency limits, and audit run triggers.
- Confirm that log sharing with an external model provider is permitted by organizational policy.
