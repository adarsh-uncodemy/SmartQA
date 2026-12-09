export const seedCases = [
  { id: 'TC-1042', title: 'User can sign in with valid credentials', suite: 'Authentication', priority: 'High', status: 'Passed', duration: '1.24s', owner: 'Alex Morgan', updated: 'Today, 10:42 AM' },
  { id: 'TC-1043', title: 'Show validation message for an invalid email', suite: 'Authentication', priority: 'Medium', status: 'Failed', duration: '0.82s', owner: 'Jamie Lee', updated: 'Today, 10:38 AM' },
  { id: 'TC-1051', title: 'Customer can add an item to cart', suite: 'Checkout', priority: 'High', status: 'Passed', duration: '2.16s', owner: 'Taylor Kim', updated: 'Today, 10:31 AM' },
  { id: 'TC-1060', title: 'Search results load within two seconds', suite: 'Search', priority: 'Medium', status: 'Flaky', duration: '3.84s', owner: 'Alex Morgan', updated: 'Yesterday' },
  { id: 'TC-1064', title: 'Order confirmation email is sent', suite: 'Notifications', priority: 'Low', status: 'Passed', duration: '1.71s', owner: 'Sam Rivera', updated: 'Yesterday' },
  { id: 'TC-1072', title: 'User profile can be updated', suite: 'Profile', priority: 'Medium', status: 'Blocked', duration: '—', owner: 'Jamie Lee', updated: 'Nov 23, 2026' },
  { id: 'TC-1088', title: 'Payment declines with expired card', suite: 'Checkout', priority: 'High', status: 'Failed', duration: '1.03s', owner: 'Taylor Kim', updated: 'Nov 23, 2026' },
];

export const sampleLogs = [
  {
    name: 'Element not found',
    log: `[INFO] Starting test: should allow user to sign in\n[INFO] Navigating to /login\n[INFO] Waiting for selector: [data-testid="submit-login"]\n[ERROR] TimeoutError: locator.click: Timeout 30000ms exceeded.\nCall log:\n  - waiting for locator('[data-testid="submit-login"]')\n  - locator resolved to 0 elements\n[ERROR] Test failed: LoginPage.spec.ts:42:7\nExpected: button to be visible\nReceived: element not found`
  },
  {
    name: 'API request failed',
    log: `2026-11-25T10:42:11.120Z INFO  GET /api/v1/orders 200 142ms\n2026-11-25T10:42:11.406Z INFO  POST /api/v1/orders 500 823ms\n2026-11-25T10:42:11.407Z ERROR AxiosError: Request failed with status code 500\n at createOrder (src/api/orders.js:28:18)\nResponse: {"message":"Internal server error","traceId":"req-8f31"}\nTest: checkout_should_create_order FAILED`
  },
  {
    name: 'Assertion mismatch',
    log: `FAIL  src/tests/cart.spec.js\n● Cart page › updates subtotal when quantity changes\n  expect(received).toBe(expected)\n  Expected: "$59.98"\n  Received: "$39.99"\n    88 | expect(screen.getByTestId('subtotal')).toHaveTextContent('$59.98')\n       |                                          ^\n  at Object.toBe (src/tests/cart.spec.js:88:42)\nTests: 1 failed, 16 passed, 17 total`
  },
  {
    name: 'Null reference',
    log: `TypeError: Cannot read properties of undefined (reading 'email')\n at ProfilePanel (src/components/ProfilePanel.jsx:36:28)\n at renderWithHooks (node_modules/react-dom/cjs/react-dom.development.js:16305:18)\n at mountIndeterminateComponent (node_modules/react-dom/cjs/react-dom.development.js:20074:13)\nTest suite: profile.render.spec.jsx\nExpected component to render with a valid user fixture.`
  }
];
