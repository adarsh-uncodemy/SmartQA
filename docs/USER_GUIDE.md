# SmartQA User Guide

## Start here
Open the app in your browser. The starter workspace includes sample test cases and recent runs so the dashboard has realistic example content immediately.

## Analyze a failed test
1. Open **Failure analyzer** in the left navigation.
2. Paste the test output into the editor, or choose one of the sample logs.
3. To use a local file, click **Upload log** and select a text-based `.log`, `.txt`, `.json`, or `.out` file. The maximum supported size is 5 MB.
4. Click **Analyze failure**.
5. Expand each finding to view its likely cause, recommended next steps, and code/approach example.
6. Copy a code suggestion or export a text report. Your latest analyses appear in the right-side history list.

### Understanding results
- **Category** identifies the likely type of failure.
- **Severity** is a triage hint, not a production incident classification.
- **Confidence** is a heuristic match score from the local pattern detector, not a calibrated probability.
- **Likely root cause** explains why the detected signature commonly occurs.
- **Recommended fixes** are debugging steps to validate. They are not automatically applied to your source code.

## Manage test cases
Open **Test cases** to search, filter, and manage checks. Use **Create test case** to add a record. Use the edit icon to update the title, suite, owner, priority, or status. Use the trash icon to remove a record. Click the status pill to cycle through the statuses. Export CSV to use the current test case data elsewhere.

## Run a demo execution
Open **Test runs** and select **Run tests**. Choose the suite, browser label, and environment label, then start the demo. SmartQA records simulated pass/fail/skip counts. It does not connect to a real browser driver in this frontend-only version.

Select a run row to inspect the result summary and configuration. Failed runs include a shortcut to the failure analyzer.

## Reports
The **Reports** page summarizes stored run records and current case status. Select a reporting period and use **Export report** to download a JSON snapshot. Execution bars are illustrative UI sample data; the summary counts are derived from saved run records.

## Settings and backups
- Switch between dark and light themes.
- Change the display name.
- Toggle local notification preferences.
- Export all workspace data to JSON before changing devices or clearing the browser.
- Import a previously exported SmartQA workspace JSON file.
- Reset demo data to restore the default sample cases and runs.

## Where is data saved?
The browser stores workspace data in `localStorage`. It is not synchronized across browsers or computers. Export a backup before clearing browser storage.
