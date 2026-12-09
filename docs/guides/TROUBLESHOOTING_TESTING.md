# Testing and Troubleshooting Guide

## 1. Run the included analyzer tests

From the project folder:

```bash
npm install
npm test
```

The test file `tests/analyzer.test.js` uses Node's built-in test runner. It verifies the eight supported failure categories, unknown-log fallback, and short-input validation.

## 2. Manual frontend smoke checklist

- [ ] App opens and navigation switches between Overview, Failure analyzer, Test cases, Test runs, Reports, and Settings.
- [ ] Built-in sample logs load into the analyzer editor.
- [ ] A text log smaller than or equal to 5 MB can be uploaded.
- [ ] An unsupported file type or file larger than 5 MB is rejected.
- [ ] A log shorter than 12 characters is rejected with a validation message.
- [ ] A recognized log returns a finding with category, severity, confidence, cause, fixes, and example code.
- [ ] Analysis text export and code-copy actions work in a supported browser context.
- [ ] Test cases can be created, edited, deleted, searched, filtered, and exported to CSV.
- [ ] Demo runs can be created, filtered, opened, and exported.
- [ ] Reports render and export a JSON snapshot.
- [ ] Theme and workspace data persist after refresh.
- [ ] Workspace backup can be exported and re-imported.
- [ ] Reset restores starter demo content after confirmation.

## 3. Common issues

### The analyzer says no known pattern was found

The log may use a message not covered by the current regex rules. Include the first exception/error, stack trace, test name, and relevant request/response context. Unknown logs still return general investigation guidance. To support a new signature, add a rule in `src/analyzer.js` and a unit test.

### Clipboard copy fails

Clipboard APIs may require localhost or HTTPS and browser permission. Use the app at its Vite localhost URL or a secure deployment, then allow clipboard access. The app reports when clipboard access is unavailable.

### Workspace data disappeared

The app stores data in the current browser profile. Check whether you opened another browser/profile or cleared site data. Restore a previously exported JSON workspace backup if one exists.

### Imported workspace does not load

Use a JSON backup exported by SmartQA. Confirm that the file is valid JSON and includes `cases` and `runs` arrays. Export the current workspace before importing because import replaces its data.

### Icons do not render

Run `npm install` again and confirm `lucide-react` is listed in `package.json`. Restart the Vite server.

### A test run does not execute a browser

This is expected. The current version simulates run records only. Real automation requires a backend endpoint and an isolated runner such as Playwright, Selenium, or Cypress.

### Report trend bars do not match the saved runs

This is expected for the delivered frontend: execution totals and recent run summaries use stored run data, while the trend chart uses illustrative sample data. Replace the chart dataset with backend report aggregates for production use.

## 4. Production-readiness checklist

- [ ] Add authentication and workspace-scoped authorization.
- [ ] Add a backend database for cases, analyses, and runs.
- [ ] Integrate a server-side AI/diagnostic provider.
- [ ] Integrate an isolated automation worker and run status updates.
- [ ] Persist logs, screenshots, traces, and videos using private storage.
- [ ] Implement privacy redaction and retention controls.
- [ ] Add API rate limits, input validation, audit logging, and monitoring.
- [ ] Replace illustrative report data with persisted execution telemetry.
- [ ] Add browser-level end-to-end tests and accessibility checks.
