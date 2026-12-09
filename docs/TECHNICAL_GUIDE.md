# SmartQA Technical Guide

## Architecture

SmartQA is a client-side single-page application. `src/main.jsx` mounts the React app. `src/App.jsx` owns page navigation, UI state, persistence, file import/export, and the page components. `src/analyzer.js` contains the local diagnostic engine. `src/data/seed.js` supplies starter content. `src/styles.css` contains the design system, responsive layout, and light/dark theme rules.

## Diagnostic engine

`analyzeLog(rawLog)` validates the input, matches a set of regular-expression signatures, ranks findings by heuristic confidence, and returns a structured result. The current detector covers:

- Timeout / synchronization issues
- Selector / locator mismatch
- Assertion mismatch
- API / network failure
- Null / undefined reference
- Authentication / authorization
- Environment / configuration
- Potential flaky test

If no pattern is found, the engine returns an `Unclassified failure` finding with general debugging steps. The detector does not execute code, modify the project, or make a network request.

### Confidence score

The displayed confidence is an explainable UI heuristic derived from signature matches. It should not be interpreted as a statistically calibrated model probability. A production LLM or classifier should return its own confidence semantics and evaluation metadata.

## State model

The app persists the following shape under `smartqa-v1`:

```json
{
  "cases": [],
  "runs": [],
  "analyses": [],
  "theme": "dark",
  "userName": "SmartQA user"
}
```

The notification preference object is stored under `smartqa-prefs`. `readStored()` handles absent or malformed data by falling back to starter records. The Settings import flow validates that `cases` and `runs` are arrays before applying a workspace backup.

## Main UI state flows

- Navigation state switches the visible page without a full page reload.
- Analyzer state stores the draft log and current structured analysis.
- Test case state supports create/update/delete/status changes.
- Test run state appends a simulated run record.
- Report state is derived from stored test cases and runs.
- Modal state controls test case creation/editing, run configuration, run details, and help.

## Extending the app

Keep reusable detection logic in `src/analyzer.js`. Add new matchers to the `patterns` array with a category, severity, probable cause, fixes, and code example. Add a sample in `src/data/seed.js` to make the matcher easy to demonstrate. For a larger app, move page components into `src/components/` and move state/data operations into dedicated hooks or API modules.

## Quality checklist

- [ ] `npm install` completes successfully.
- [ ] `npm run build` completes without errors.
- [ ] Dashboard navigation works at desktop and mobile widths.
- [ ] A supplied sample log returns expected findings.
- [ ] Uploading a text log replaces the editor content.
- [ ] Test case create/edit/delete/search/filter actions work.
- [ ] Test run creation and details modal work.
- [ ] CSV and JSON exports open correctly.
- [ ] Workspace export/import and reset work.
- [ ] Theme preference persists after refresh.

## Running diagnostic tests

The project uses Node's built-in test runner; no additional test framework is required. Run `npm test` to validate the pattern matcher and unknown/short-input handling.
