import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeLog } from '../src/analyzer.js';

const cases = [
  ['TimeoutError: timed out waiting for element', 'Synchronization / timeout'],
  ['locator resolved to 0 elements', 'Locator / selector mismatch'],
  ['Expected: 12 Received: 8', 'Assertion mismatch'],
  ['AxiosError: Request failed with status code 500', 'API / network failure'],
  ["Cannot read properties of undefined (reading 'email')", 'Null / undefined reference'],
  ['401 Unauthorized: JWT expired', 'Authentication / authorization'],
  ['Error: Cannot find module config.json', 'Environment / configuration'],
  ['This test is flaky and intermittently fails', 'Potential flaky test'],
];

for (const [log, expected] of cases) {
  test(`detects ${expected}`, () => {
    const result = analyzeLog(log);
    assert.equal(result.findings[0].category, expected);
    assert.ok(result.findings[0].fixes.length > 0);
    assert.ok(result.findings[0].confidence > 0);
  });
}

test('returns a general diagnosis for an unknown failure', () => {
  const result = analyzeLog('Something unexpected happened in this custom test runner output.');
  assert.equal(result.findings[0].category, 'Unclassified failure');
});

test('rejects an empty or very short log', () => {
  assert.throws(() => analyzeLog('fail'), /at least 12 characters/);
});
