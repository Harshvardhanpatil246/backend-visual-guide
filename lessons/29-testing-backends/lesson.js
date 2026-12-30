/* Lesson 29: Testing Backends: Unit, Integration and End-to-End (research: notes/research/lessons/29-testing-backends.md; R2 lesson L10) */
(() => {
  // The test pyramid (top-left) and the system under test (bottom).
  const PYR = {
    pu: { type: 'box', pos: [-280, -60], size: [110, 110, 24], color: 'green' },
    pi: { type: 'box', pos: [-280, -60], z: 24, size: [74, 74, 24], color: 'blue' },
    pe: { type: 'box', pos: [-280, -60], z: 48, size: [40, 40, 24], color: 'purple' },
    ne: { type: 'note', pos: [-165, -150], text: 'end-to-end: very few, slow', size: 'small', align: 'start', tone: 'muted' },
    ni: { type: 'note', pos: [-165, -115], text: 'integration: some', size: 'small', align: 'start', tone: 'info' },
    nu: { type: 'note', pos: [-165, -80], text: 'unit: many, milliseconds', size: 'small', align: 'start', tone: 'good' },
  };
  const SYS = {
    runner: { type: 'box', pos: [-215, 130], size: [56, 56, 34], color: 'ink', icon: 'terminal', label: 'pytest', sub: 'runs in CI' },
    svc: { type: 'box', pos: [-20, 20], size: [72, 72, 44], color: 'accent', icon: 'gear', label: 'OrderService', sub: 'business rules' },
    api: { type: 'server', pos: [-20, 190], label: 'FastAPI app' },
    pay: { type: 'cloud', pos: [290, 30], top: 'Payment API', w: 120 },
  };
  const LINKS = { t1: { from: 'runner', to: 'svc' }, t2: { from: 'runner', to: 'api' }, s1: { from: 'svc', to: 'pay', dashed: true } };

  BK.lesson({
    id: 'testing-backends',
    summary: 'Many fast unit tests, fewer integration tests against real parts, very few end-to-end tests, and fakes for what you do not own. Plus endpoint test cases and load tests.',
    minutes: 10,
    pronounce: { pytest: 'pie test', Testcontainers: 'test containers', TestClient: 'test client', OrderService: 'order service', JMeter: 'J meter', k6: 'K 6', TDD: 'T D D' },
    goals: [
      { text: 'Why test; unit, integration, end-to-end; the pyramid', step: 1 },
      { text: 'Unit tests with pytest', step: 2 },
      { text: 'Test doubles: stubs, mocks, fakes', step: 3 },
      { text: 'Integration tests with a real database', step: 4 },
      { text: 'Which tests to write for an endpoint (and TDD)', step: 5 },
      { text: 'Load testing', step: 6 },
    ],
    steps: [
      {
        short: 'Why and how much', kind: 'concept', title: 'Why test, and how much of each kind',
        body: [
          'Tests catch **regressions**: changes that break something that used to work. They run automatically in CI on every push, so a bad change is blocked before it ships (lesson 31).',
          'There are three sizes. **Unit tests** check one piece of logic alone. **Integration tests** check your code with real parts, such as the database. **End-to-end tests** drive the whole system like a user. The **test pyramid** says: many unit tests, fewer integration tests, very few end-to-end tests.',
        ],
        blocks: [{ type: 'callout', tone: 'insight', text: 'The higher a test sits in the pyramid, the slower, more fragile and more costly it is. Push each check as low as it can go.' }],
        scene: { ents: { ...PYR, ...SYS }, links: LINKS,
          flows: [{ path: ['runner', 'svc'], kind: 'ok', count: 4, gap: 0.3, labels: ['unit ✓', 'unit ✓', 'unit ✓', 'unit ✓'], every: 6 },
            { path: ['runner', 'api'], kind: 'ok', label: 'integration ✓', delay: 2.4, every: 6 }] },
      },
      {
        short: 'Unit tests', kind: 'how', title: 'Unit tests: one piece of logic, in milliseconds',
        body: [
          'A **unit test** checks one function or class in isolation, with no network and no database, so it runs in milliseconds. The service layer from lesson 1 is the perfect target: it holds the business rules.',
          'With pytest, name functions `test_…`, call the code, and `assert` the result. One test can run many cases with parametrize, including edge cases like an empty cart.',
        ],
        blocks: [{ type: 'code', lang: 'python', lines: ['@pytest.mark.parametrize(', '    "items, want", [', '        ([], 0),', '        ([("dosa", 2, 60)], 120),', '    ])', 'def test_total(items, want):', '    assert order_total(items) == want'] }],
        scene: { ents: { pu: { state: 'hl' }, pi: { state: 'dim' }, pe: { state: 'dim' }, svc: { state: 'hl' }, api: { state: 'dim' }, pay: { state: 'dim' },
            res: { type: 'card', pos: [235, -95], title: 'pytest', icon: 'check', color: 'green', lines: ['test_total[empty]    PASSED', 'test_total[2 dosa]   PASSED', 'test_coupon_expired PASSED', '3 passed in 0.04 s'] } },
          flows: [{ path: ['runner', 'svc'], kind: 'req', count: 3, gap: 0.5, labels: ['[]', '2 dosa', 'coupon'], back: { kind: 'ok', label: 'pass' }, every: 6 }] },
      },
      {
        short: 'Test doubles', kind: 'how', title: 'Test doubles: fake what you do not own',
        body: [
          'The order service calls a payment API. A unit test must not charge real money or wait on the network, so replace it with a **test double**. A **stub** returns canned answers, a **mock** also checks how it was called, and a **fake** is a simple working version, like an in-memory repository.',
          'In Python, `unittest.mock` builds them. In FastAPI, `app.dependency_overrides` swaps a dependency, such as the payment client, for a double.',
        ],
        blocks: [{ type: 'code', lang: 'python', lines: ['pay = Mock()', 'pay.charge.return_value = {"ok": True}', 'svc = OrderService(pay=pay)', 'svc.place(order)', 'pay.charge.assert_called_once_with(', '    amount=120)'] }],
        scene: { ents: { res: null, pu: { state: 'hl' }, svc: { state: 'hl' }, api: { state: 'dim' }, pay: { state: 'off' },
            fake: { type: 'box', pos: [150, 20], size: [60, 60, 34], color: 'teal', icon: 'coin', label: 'Mock payment', sub: 'canned reply' },
            nc: { type: 'tag', of: 'pay', text: 'never called in tests', tone: 'info', dx: 0, dy: -40 } },
          links: { s2: { from: 'svc', to: 'fake' } },
          flows: [{ path: ['runner', 'svc', 'fake'], kind: 'req', label: 'place(order)', back: { kind: 'ok', label: '{"ok": true}' }, every: 7 }] },
      },
      {
        short: 'Integration', kind: 'how', title: 'Integration tests: the real wiring',
        body: [
          'Mocks can hide real bugs: wrong SQL, a missing column, bad JSON. An **integration test** runs the real wiring: the FastAPI app, through HTTP, against a real Postgres.',
          '`TestClient` calls the app without a server, and **Testcontainers** starts a throwaway Postgres in Docker, so tests never touch production. A `client` fixture wires them together.',
        ],
        blocks: [
          { type: 'code', lang: 'python', lines: ['def test_create_order(client):', '    b = {"item": "dosa", "qty": 2}', '    r = client.post("/orders",', '                    json=b)', '    assert r.status_code == 201', '    assert r.json()["qty"] == 2'] },
          { type: 'callout', tone: 'note', text: 'Keep a few **end-to-end** tests for journeys like checkout. **Contract tests** (Pact) check two services still agree on their API.' },
        ],
        scene: { ents: { nc: null, pu: { state: null }, pi: { state: 'hl' }, svc: { state: 'dim' }, fake: { state: 'dim' }, pay: { state: 'dim' }, api: { state: 'hl' },
            pg: { type: 'db', pos: [150, 190], label: 'Postgres', sub: 'test container', color: 'blue' } },
          links: { a1: { from: 'api', to: 'pg' } },
          flows: [{ path: ['runner', 'api', 'pg'], kind: 'req', label: 'POST /orders', back: { kind: 'ok', label: '201' }, every: 6 }] },
      },
      {
        short: 'Endpoint tests', kind: 'example', title: 'Which tests for a new endpoint?',
        body: [
          'For a new endpoint such as `POST /orders`, cover the **happy path**, 201 with the right body, and each way it should fail: invalid input, no token, the wrong user, a missing order.',
          'Add edge cases: zero quantity, a repeated request, very large values. Test behaviour through the public interface, not private details. With **TDD**, you write the failing test first, then just enough code to pass it, then tidy up.',
        ],
        blocks: [{ type: 'table', head: ['Case', 'Expect'], rows: [['valid body', '201 + order JSON'], ['qty missing or 0', '422'], ['no token', '401'], ['someone else\'s order', '403'], ['unknown order id', '404']] }],
        scene: { ents: { pi: { state: 'hl' }, api: { state: 'hl' }, svc: { state: 'dim' }, fake: { state: 'dim' }, pay: { state: 'dim' } },
          flows: [{ path: ['runner', 'api'], kind: 'req', label: 'valid body', back: { kind: 'ok', label: '201' }, every: 9 },
            { path: ['runner', 'api'], kind: 'req', label: 'qty: 0', back: { kind: 'fail', label: '422' }, delay: 2.2, every: 9 },
            { path: ['runner', 'api'], kind: 'req', label: 'no token', back: { kind: 'fail', label: '401' }, delay: 4.4, every: 9 },
            { path: ['runner', 'api'], kind: 'req', label: '/orders/999', back: { kind: 'fail', label: '404' }, delay: 6.6, every: 9 }] },
      },
      {
        short: 'Load tests', kind: 'how', title: 'Load tests: will it survive sale day?',
        body: [
          'Correct is not enough: will it hold sale-day traffic? A **load test** simulates many users with a tool like Locust, k6 or JMeter, in an environment that looks like production.',
          'Ramp the users up and watch requests per second, p95 latency and the error rate. When latency climbs while throughput stops growing, you have found the limit, and the bottleneck to fix, often the database (lesson 19).',
        ],
        blocks: [{ type: 'code', lang: 'python', lines: ['from locust import HttpUser, task', '', 'class Shopper(HttpUser):', '    @task', '    def menu(self):', '        self.client.get("/menu")'], caption: 'Run locust, then open http://localhost:8089.' }],
        scene: { ents: { pay: null, pu: { state: 'dim' }, pi: { state: 'dim' }, pe: { state: 'dim' }, api: { state: 'busy' }, pg: { state: 'bad' },
            runner: { label: 'Locust', sub: '1,000 virtual users', icon: 'users', color: 'slate' },
            lt: { type: 'card', pos: [235, -95], title: 'Load test result', icon: 'chart', color: 'yellow', lines: ['users  100  →  1,000', 'req/s  900  →  1,100 (flat)', 'p95    80 ms → 900 ms', 'bottleneck: DB connections'] } },
          flows: [{ path: ['runner', 'api', 'pg'], kind: 'req', count: 6, gap: 0.25, back: { kind: 'res' }, every: 4 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['Answer with the pyramid, then show you know what each layer catches, with real tools.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'A unit test checks one piece of logic in isolation; an integration test checks it together with real parts such as the database; an end-to-end test drives the whole system like a user.' },
          { type: 'say', title: '30-second answer', text: 'I follow the test pyramid. Most tests are fast unit tests of the service layer, with pytest and test doubles for the payment or LLM client. Integration tests run the FastAPI app through TestClient against a real Postgres in a test container, which covers the SQL and the JSON. For each endpoint I test the happy path and the failures: 422, 401, 403, 404. A few end-to-end tests cover checkout. Everything runs in CI on every push, and before big launches we load-test with Locust.' },
          { type: 'qa', items: [
            { q: 'Unit vs integration test?', a: 'Unit: one piece of logic, dependencies replaced, milliseconds. Integration: real parts together (app + DB), slower, catches wiring bugs.' },
            { q: 'Mock vs stub?', a: 'A stub returns canned answers. A mock also verifies how it was called.' },
            { q: 'How do you test code that calls an external API?', a: 'Replace the client with a double in unit tests; check the real contract separately (a contract test or one integration test).' }] },
        ],
        scene: { ents: { lt: null, runner: { label: 'pytest', sub: 'runs in CI', icon: 'terminal', color: 'ink' }, pu: { state: 'hl' }, pi: { state: 'hl' }, pe: { state: 'hl' } },
          flows: [{ path: ['runner', 'svc'], kind: 'ok', count: 4, gap: 0.3, labels: ['unit ✓', 'unit ✓', 'unit ✓', 'unit ✓'], every: 6 },
            { path: ['runner', 'api', 'pg'], kind: 'ok', label: 'integration ✓', back: { kind: 'ok', label: '201' }, delay: 2.2, every: 6 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['Fast tests at the bottom, real wiring in the middle, a few journeys at the top, all in CI. Next: packaging the tested app with its config.'],
        blocks: [{ type: 'checklist', items: [
          'Pyramid: many unit tests, fewer integration tests, very few end-to-end tests.',
          'Unit: service logic, no DB or network, pytest + parametrize.',
          'Doubles: stub (canned), mock (checks calls), fake (simple working copy); FastAPI dependency_overrides.',
          'Integration: TestClient + a real Postgres in a test container; never production.',
          'Endpoint: 201, 422, 401, 403, 404, edge cases. Load test with Locust or k6 before launches.'] }],
        scene: { ents: { pu: { state: 'hl' }, pi: { state: 'hl' }, pe: { state: 'hl' } },
          flows: [{ path: ['runner', 'svc'], kind: 'ok', count: 4, gap: 0.3, labels: ['unit ✓', 'unit ✓', 'unit ✓', 'unit ✓'], every: 6 },
            { path: ['runner', 'api', 'pg'], kind: 'ok', label: 'integration ✓', back: { kind: 'ok', label: '201' }, delay: 2.2, every: 6 }] },
      },
    ],
  });
})();
