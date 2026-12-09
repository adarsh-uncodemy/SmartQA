# SmartQA User Guide

## 1. Overview

SmartQA is a browser-based QA workspace for reviewing test health, organizing test cases, inspecting failure logs, and viewing execution summaries. The starter workspace includes sample cases and historical demo runs.

The left navigation contains **Overview**, **Failure analyzer**, **Test cases**, **Test runs**, and **Reports**. **Settings** is available near the bottom of the navigation. A theme toggle and notification panel are available in the top bar.

## 2. Analyze a failed test

1. Open **Failure analyzer**.
2. Paste a test log into the editor, or select one of the built-in sample logs.
3. To load a local file, choose **Upload log**. Supported extensions include `.log`, `.txt`, `.json`, and `.out`; text MIME types are also accepted. The maximum file size is 5 MB.
4. Select **Analyze failure**.
5. Review the result summary and expand findings to see the likely cause, severity, confidence estimate, prioritized fixes, and suggested code/approach.
6. Copy an example, export the analysis as a text report, or reopen a previous analysis from the history list.

The analyzer requires at least 12 characters. It checks the supplied text locally in the browser. It does not upload the log to a server in this version.

### Understand the result

- **Category:** the failure signature most closely matched by the local detector.
- **Severity:** a triage label attached to that signature. It is a guide, not an incident-management SLA.
- **Confidence:** a heuristic match score derived from matching log patterns. It is not a calibrated probability or an LLM confidence score.
- **Likely cause:** a typical explanation for the matched signature.
- **Recommended fixes:** investigation steps for a developer or tester to validate.
- **Suggested code:** an illustrative example. It is not inserted into your repository and must be reviewed before use.

Up to three matching patterns can be displayed. When no known pattern is found, SmartQA returns a general **Unclassified failure** result with debugging guidance.

## 3. Manage test cases

1. Open **Test cases**.
2. Use the search field and status filter to locate a test case.
3. Choose **Create test case** to add a record. Enter a title, suite, priority, status, and owner.
4. Use the edit action to update a row, or the delete action to remove it.
5. Click the status pill to cycle through **Passed**, **Failed**, **Flaky**, and **Blocked**.
6. Choose **Export CSV** to download the current case list.

The create/edit form includes suite values such as Authentication, Checkout, Search, Profile, Notifications, API, and Dashboard. Test case changes are saved in the current browser.

## 4. Start a demo test run

1. Open **Test runs** and select **Run tests**.
2. Enter a run name if desired.
3. Select a suite: All test cases, Smoke tests, Regression suite, or Checkout suite.
4. Select a browser label: Chromium, Firefox, or WebKit.
5. Select an environment label: Staging, Development, or Production (read-only).
6. Choose **Start demo run** and inspect the new record.

**Important:** the frontend creates simulated pass/fail/skip counts and a run record. It does not launch a browser or execute real test scripts. In this version, Smoke tests are scoped to high-priority cases; Checkout suite is scoped to cases whose suite is Checkout; All and Regression use the complete current case list. Result counts and duration are randomized demo values.

Select a run row to view its summary and configuration. Use the Failed filter to focus on runs with failures. A run with failures provides a shortcut to the Failure analyzer.

## 5. Review reports

The **Reports** page summarizes saved run records and current test-case status. The period selector offers 7, 30, and 90 day views. The overall execution totals are calculated from stored run records. The test-case status distribution is calculated from current cases.

The execution trend bars are illustrative sample data in this frontend and should not be treated as historical production telemetry. Select **Export report** to download a JSON snapshot.

## 6. Settings, themes, and backups

- Switch between Dark and Light appearance.
- Update the workspace display name where available.
- Change local notification preferences.
- Select **Export workspace backup** to save cases, runs, analysis history, and workspace settings as JSON.
- Select **Import workspace backup** to restore a JSON backup. Import replaces current workspace data; export a backup first.
- Use **Reset workspace data** to restore starter cases and runs and clear saved analyses. Confirm the reset only when you intend to replace the current local workspace.

## 7. Where is data saved?

The workspace is saved in the browser's `localStorage` under `smartqa-v1`. Notification preferences are stored separately under `smartqa-prefs`. Data is not synchronized across browsers, devices, or users. Clearing site data or using a different browser profile can make the workspace appear empty or reset to starter content.

## 8. Practical tips

- Share the first error/exception and relevant stack trace, not only the final cascading error.
- Remove access tokens, cookies, passwords, customer identifiers, and confidential data before pasting logs into a shared workstation.
- Include the test name, framework, environment, and relevant request/response details when investigating an unclassified error.
- Treat suggested code as a starting point; validate it against the real application and test framework.
