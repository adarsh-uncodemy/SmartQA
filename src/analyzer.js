const patterns = [
  {
    key: 'timeout', re: /timeout|timed out|exceeded.*\d+\s*ms|waiting for.*selector/i,
    category: 'Synchronization / timeout', severity: 'High',
    cause: 'The test is waiting for an element or operation that did not become ready within the configured time.',
    fixes: [
      'Wait for the specific state the test needs (visible, enabled, or attached) instead of relying on a fixed sleep.',
      'Check whether the page is still loading or the API response is delayed; inspect network activity around the failure.',
      'Verify the selector still matches the current UI and increase the timeout only when the longer wait is expected.'
    ],
    code: `// Playwright: wait for the UI state before interacting\nconst submit = page.getByTestId('submit-login');\nawait expect(submit).toBeVisible({ timeout: 10000 });\nawait submit.click();`
  },
  {
    key: 'selector', re: /element not found|no element|strict mode violation|locator.*0 elements|unable to locate|no such element/i,
    category: 'Locator / selector mismatch', severity: 'High',
    cause: 'The locator did not resolve to a unique element. The UI may have changed, the selector may be brittle, or the element may not be rendered yet.',
    fixes: [
      'Prefer stable data-testid or accessible role/name locators over generated CSS classes or long XPath expressions.',
      'Confirm the element exists in the current DOM and is not inside a frame, shadow root, or conditional render.',
      'Check for duplicate matches and scope the locator to the correct container.'
    ],
    code: `// Prefer semantic, stable locators\nconst submit = page.getByRole('button', { name: 'Sign in' });\nawait expect(submit).toHaveCount(1);\nawait submit.click();`
  },
  {
    key: 'assertion', re: /expected:|expect\(|assertionerror|to equal|to be\(|tohave|expected .* received|assert .* failed/i,
    category: 'Assertion mismatch', severity: 'Medium',
    cause: 'The actual value differs from the test expectation. This can indicate a product regression, stale fixture, incorrect calculation, or an assertion that no longer reflects the requirement.',
    fixes: [
      'Compare the expected and received values and trace the value back to the fixture, API response, and UI calculation.',
      'Check whether asynchronous state updates have completed before asserting.',
      'Confirm the requirement has not changed; update the assertion only when the new behavior is intended.'
    ],
    code: `// Wait for the observable result, then assert the current value\nawait expect(page.getByTestId('subtotal')).toHaveText('$59.98');`
  },
  {
    key: 'network', re: /axioserror|fetch failed|econnrefused|networkerror|status code 5\d\d|http 5\d\d|internal server error|socket hang up/i,
    category: 'API / network failure', severity: 'Critical',
    cause: 'A request failed at the network or server layer. The failing endpoint, response status, and server trace are the best starting points.',
    fixes: [
      'Inspect the failed request URL, method, payload, response body, and correlation/trace ID in the browser network panel.',
      'Check service health, server logs, test-environment configuration, and database connectivity for the same timestamp.',
      'Mock the dependency for isolated UI tests, or add a clear retry policy for transient failures.'
    ],
    code: `// Playwright: capture the response that the flow depends on\nconst responsePromise = page.waitForResponse(r =>\n  r.url().includes('/api/v1/orders') && r.request().method() === 'POST'\n);\nawait page.getByRole('button', { name: 'Place order' }).click();\nconst response = await responsePromise;\nexpect(response.ok()).toBeTruthy();`
  },
  {
    key: 'null', re: /cannot read propert|undefined.*reading|cannot access.*undefined|nullpointer|null reference|is not defined/i,
    category: 'Null / undefined reference', severity: 'High',
    cause: 'The code tried to access a property on a missing value. A fixture, API response, or component prop may be absent or not initialized.',
    fixes: [
      'Trace the object to its source and verify the test fixture/API response contains the required field.',
      'Add a loading, empty, or error state when data is not available yet.',
      'Use a defensive guard or optional chaining where absence is a valid state; do not hide invalid data contracts.'
    ],
    code: `// Guard the data contract before reading nested fields\nif (!user) {\n  return <ProfileSkeleton />;\n}\nreturn <span>{user.email ?? 'No email provided'}</span>;`
  },
  {
    key: 'auth', re: /401 unauthorized|403 forbidden|unauthorized|authentication failed|invalid token|jwt expired|full authentication required/i,
    category: 'Authentication / authorization', severity: 'High',
    cause: 'The test request is missing valid credentials or does not have permission to access the resource.',
    fixes: [
      'Confirm the login/setup step completed and that the latest token is attached to the request.',
      'Check token expiry, test-user roles, scopes, and environment-specific secrets.',
      'Keep authentication setup isolated and refresh credentials before they expire during long suites.'
    ],
    code: `// Example API request with a test token\nconst response = await request.get('/api/profile', {\n  headers: { Authorization: 'Bearer <test-token>' }\n});\nexpect(response.status()).toBe(200);`
  },
  {
    key: 'environment', re: /enoent|file not found|no such file|module not found|cannot find module|connection refused|port.*already in use|configuration.*missing/i,
    category: 'Environment / configuration', severity: 'Medium',
    cause: 'The test runner may be missing a file, dependency, environment variable, service, or expected port/configuration.',
    fixes: [
      'Re-run setup from a clean install and confirm the lockfile and runtime versions match CI.',
      'Validate required environment variables and service URLs before starting the suite.',
      'Check whether the dependent service is healthy and listening on the expected host and port.'
    ],
    code: `// Fail fast when required configuration is missing\nconst baseUrl = process.env.TEST_BASE_URL;\nif (!baseUrl) throw new Error('TEST_BASE_URL is required');`
  },
  {
    key: 'flaky', re: /intermittent|flaky|randomly|race condition|sometimes fails|unstable/i,
    category: 'Potential flaky test', severity: 'Medium',
    cause: 'The failure may depend on timing, shared state, test order, or an external dependency that behaves inconsistently.',
    fixes: [
      'Run the test repeatedly and compare timestamps, retries, screenshots, and traces to identify the variable step.',
      'Remove shared mutable test data and make setup/teardown deterministic and independent.',
      'Wait on observable events and isolate unstable third-party services with controlled test doubles.'
    ],
    code: `// Use an event-based wait instead of a fixed delay\nawait page.waitForLoadState('networkidle');\nawait expect(page.getByTestId('results')).toBeVisible();`
  }
];

function confidenceFor(text, re) {
  const matches = text.match(re);
  return matches ? Math.min(96, 74 + matches.length * 6) : 0;
}

export function analyzeLog(rawLog) {
  const log = String(rawLog || '').trim();
  if (log.length < 12) throw new Error('Please paste a longer error log (at least 12 characters).');
  const matches = patterns
    .map(p => ({ ...p, confidence: confidenceFor(log, p.re) }))
    .filter(p => p.confidence > 0)
    .sort((a, b) => b.confidence - a.confidence);

  const findings = matches.length ? matches.slice(0, 3).map((p, i) => ({
    id: `${p.key}-${i}`,
    category: p.category,
    severity: p.severity,
    confidence: p.confidence,
    cause: p.cause,
    fixes: p.fixes,
    code: p.code.replaceAll('\u001b[0m', '')
  })) : [{
    id: 'unknown-0', category: 'Unclassified failure', severity: 'Medium', confidence: 45,
    cause: 'The log does not match a known failure signature. The error may be application-specific or require surrounding test output.',
    fixes: [
      'Start with the first ERROR or exception in the log; later failures may be cascading symptoms.',
      'Include the test name, stack trace, environment, and relevant request/response details, then analyze again.',
      'Compare this run with the most recent passing run to spot code, data, or configuration changes.'
    ],
    code: `// Add context around the failing step\nconsole.info('Test context:', { testName, baseUrl, testData });\n// Capture a screenshot / trace when the test fails.`
  }];

  const lines = log.split(/\r?\n/).filter(Boolean);
  const errorLine = lines.findIndex(line => /error|exception|failed|assertion/i.test(line));
  const excerpt = lines.slice(Math.max(0, errorLine - 1), Math.min(lines.length, Math.max(0, errorLine) + 4)).join('\n') || lines.slice(0, 4).join('\n');
  const critical = findings.some(f => f.severity === 'Critical');
  const high = findings.some(f => f.severity === 'High');
  return {
    id: `AN-${Date.now().toString().slice(-7)}`,
    createdAt: new Date().toISOString(),
    title: findings[0].category,
    status: critical || high ? 'Needs attention' : 'Review suggested fixes',
    summary: `${findings.length} likely failure pattern${findings.length === 1 ? '' : 's'} detected from ${lines.length} log lines.`,
    findings,
    excerpt,
    log,
    lineCount: lines.length
  };
}
