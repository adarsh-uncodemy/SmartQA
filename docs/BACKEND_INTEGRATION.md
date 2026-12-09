# Backend Integration Guide

The frontend is deliberately backend-agnostic. For a production system, add a backend to keep secrets private, authenticate users, persist data centrally, and run automation in isolated workers.

## Suggested API contract

### Analyze a test failure

`POST /api/v1/analyses`

Request:

```json
{
  "log": "[ERROR] TimeoutError: ...",
  "testName": "LoginPage.spec.ts > allows a user to sign in",
  "framework": "playwright",
  "environment": "staging",
  "metadata": {
    "buildId": "build-123",
    "commit": "abc123"
  }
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

Use a server-side provider SDK to call the LLM. Validate and constrain the response to a schema, rate-limit the endpoint, redact secrets/PII, and avoid sending confidential logs to a provider unless your organization's data policy allows it. Treat model-provided code as untrusted suggestions.

### Manage test cases

Recommended endpoints:

- `GET /api/v1/test-cases?status=Failed&query=login`
- `POST /api/v1/test-cases`
- `GET /api/v1/test-cases/:id`
- `PATCH /api/v1/test-cases/:id`
- `DELETE /api/v1/test-cases/:id`

### Start and inspect a test run

- `POST /api/v1/test-runs` — accepts suite, browser, environment, commit/build metadata.
- `GET /api/v1/test-runs` — lists prior executions.
- `GET /api/v1/test-runs/:id` — returns status, test results, duration, and artifact links.
- `GET /api/v1/test-runs/:id/artifacts` — returns screenshots, traces, videos, and logs.

A run is usually asynchronous. Return `202 Accepted` with a run ID and status URL, then publish progress through polling, Server-Sent Events, or WebSockets. Execute Playwright/Selenium/Cypress in an isolated worker/container with resource limits and restricted network access.

### Reports

- `GET /api/v1/reports/quality?from=2026-11-18&to=2026-11-25`
- `GET /api/v1/reports/quality/export?format=json`

Return aggregates from persisted execution data rather than generating chart values in the browser.

## Frontend integration checklist

1. Add an API base URL to environment configuration, for example `VITE_API_BASE_URL`.
2. Create a small `src/api/client.js` wrapper for fetch, auth headers, timeout handling, and normalized errors.
3. Replace `analyzeLog()` with a request to `POST /api/v1/analyses`; preserve the current output shape to minimize UI changes.
4. Replace local case CRUD with the test-case endpoints.
5. Replace `createRun()` with `POST /api/v1/test-runs` and poll the returned run ID until completion.
6. Replace local report calculations with backend aggregates.
7. Use server-side authorization for every workspace resource; never trust a workspace or user ID supplied only by the browser.
8. Keep a local/demo mode for offline previews and UI testing.

## Security considerations

- Never place LLM API keys, runner credentials, or database credentials in `VITE_*` variables. Frontend variables are public after build.
- Enforce authentication and workspace-scoped authorization on the backend.
- Redact bearer tokens, cookies, passwords, email addresses, and customer data from uploaded logs where appropriate.
- Validate upload size and content type on both client and server.
- Store uploaded artifacts with private access and short-lived signed URLs.
- Treat LLM output as untrusted; sanitize rendered markdown/HTML and do not execute suggested code.
- Audit test-run triggers and apply per-user concurrency/time limits.
