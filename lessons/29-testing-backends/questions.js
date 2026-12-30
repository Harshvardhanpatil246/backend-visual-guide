/* Question bank: Lesson 29. "verified" = the question appears on the interview lists named in src (counted in notes/research/R2-auth-security-ops.md and lessons/29-testing-backends.md). */
BK.bank('testing-backends', {
  intro: 'Ranked from the backend and API interview lists in R2 (23 lists), re-checked on roadmap.sh, hackajob, Turing, HubSpot, Final Round AI and GeeksforGeeks. Unit vs integration testing is the most asked (7 lists), then load testing (5).',
  sections: [
    { title: 'A. Most asked', note: 'Seen on real interview lists. Learn these answers well.', qs: [
      { type: 'w', tag: 'verified', pri: 'must', step: 1, src: 'roadmap.sh backend; hackajob; Final Round AI; HubSpot; Back-End-Developer-Interview-Questions; Turing REST; GfG Microservices (7 of 23 lists)',
        q: 'What is the difference between unit tests and integration tests?', a: 'A unit test checks one function or class in isolation, with dependencies such as the database or payment API replaced by test doubles, so it runs in milliseconds. An integration test checks real parts working together, such as the API with a real database, so it is slower but catches wiring bugs: wrong SQL, missing columns, bad serialization.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 5, src: 'roadmap.sh backend; Final Round AI (Q11)',
        q: 'What tests would you write for a new API endpoint?', a: 'Unit tests for its business logic in the service layer. Integration tests through HTTP with a real test database: the happy path (201 and the response body) and each failure: 422 for invalid input, 401 without a token, 403 for the wrong user, 404 for unknown ids, plus edge cases. Before a big launch, a load test.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 6, src: 'roadmap.sh backend; hackajob; Indeed India; HubSpot; Turing REST (5 of 23 lists)',
        q: 'How would you load-test a backend API?', a: 'Set a goal (for example 1,000 concurrent users with p95 under 300 ms), use an environment like production, and simulate users with Locust, k6 or JMeter. Ramp the load up while watching requests per second, latency percentiles and the error rate. Where latency climbs and throughput flattens is the limit; find the bottleneck, fix it, and repeat.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 5, src: 'hackajob; HubSpot; Back-End-Developer-Interview-Questions (3 of 23 lists)',
        q: 'What is TDD, and when is it useful?', a: 'Test-driven development: write a failing test for the next small behaviour, write just enough code to pass it, then refactor, and repeat. It keeps code aligned with requirements and gives a safety net, and is most useful for complex business logic.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 3, src: 'hackajob (1 of 23 lists)',
        q: 'How do you test code that calls external APIs?', a: 'In unit tests, replace the client with a test double (unittest.mock, or FastAPI dependency_overrides) that returns canned responses and errors, so tests are fast, free and repeatable. Check the real agreement separately with a contract test or a small number of integration tests against a sandbox.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 4, src: 'Turing REST (Q10, Q11); hackajob',
        q: 'What is contract testing?', a: 'A test that checks a consumer and a provider still agree on an API. With consumer-driven contracts (for example Pact), the consumer records what it expects, and the provider runs those expectations in its own pipeline, so a breaking change fails before deploy.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 1, src: 'GfG Node.js (1 of 23 lists)',
        q: 'What is the test pyramid?', a: 'A guide to the mix of tests: a wide base of fast unit tests, fewer integration tests, and very few slow end-to-end tests at the top. The higher the level, the fewer tests, because they are slower, more fragile and costlier to maintain.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 1, src: 'HubSpot; hackajob; Final Round AI',
        q: 'How do tests fit into your development workflow?', a: 'They run automatically in CI on every push and pull request, fastest first (lint, unit, then integration), and a failing test blocks the merge or deploy. A few end-to-end smoke tests run against staging after deploy.' },
    ]},
    { title: 'B. Concepts', qs: [
      { type: 'w', tag: 'core', step: 3, q: 'What is the difference between a stub, a mock and a fake?', a: 'A stub returns canned answers. A mock is set up with the calls it expects and is checked afterwards. A fake is a simple working implementation, such as an in-memory repository instead of Postgres.' },
      { type: 'w', tag: 'core', step: 4, q: 'Why keep only a few end-to-end tests?', a: 'They are slow, flaky and expensive to maintain, and a failure is hard to pin down. Cover logic with unit tests and wiring with integration tests, and keep end-to-end tests for a few critical journeys such as checkout.' },
      { type: 'w', tag: 'core', step: 4, q: 'Why use a real database in integration tests instead of mocking it?', a: 'A mock agrees with whatever you assume, so it cannot catch wrong SQL, missing columns, constraint errors or migration problems. A throwaway Postgres (for example from Testcontainers) runs the real queries without touching production.' },
      { type: 'w', tag: 'core', step: 4, q: 'What is a pytest fixture?', a: 'A function marked @pytest.fixture that prepares something a test needs, such as a TestClient or a database session. A test asks for it by naming it as an argument. With yield, code after the yield cleans up; the scope (function, module, session) controls how often it is created.' },
      { type: 'w', tag: 'core', step: 3, q: 'What does FastAPI\'s dependency_overrides do in tests?', a: 'It maps an original dependency function to a replacement, so FastAPI calls the replacement instead, for example a fake payment client or a test user. Reset it with app.dependency_overrides = {} after the test.' },
      { type: 'w', tag: 'core', step: 2, q: 'What is pytest.mark.parametrize for?', a: 'Running the same test once per set of inputs and expected outputs, so edge cases (empty cart, one item, a coupon) are listed as data instead of copied tests.' },
    ]},
    { title: 'C. Scenarios', qs: [
      { type: 'w', tag: 'new', step: 4, q: 'All unit tests pass with a mocked repository, but production fails with "column qty does not exist". What was missing?', a: 'An integration test against a real database with the real migrations. It would have run the actual SQL and caught the schema mismatch before deploy.' },
      { type: 'w', tag: 'new', step: 1, q: 'Your test suite takes 40 minutes, mostly browser tests, and fails at random. What do you change?', a: 'Invert the mix: move each check down the pyramid into unit and integration tests, delete duplicates, and keep a handful of end-to-end tests for critical journeys. Run the fast tests first in CI.' },
      { type: 'w', tag: 'new', step: 3, q: 'Tests call the real payment provider and sometimes fail when its sandbox is slow. Fix?', a: 'Replace the payment client with a test double in unit and most integration tests (dependency_overrides or a mock), including canned failures and timeouts. Keep one separate contract or sandbox test for the real integration.' },
    ]},
    { title: 'D. MCQ and true/false', qs: [
      { type: 'mcq', tag: 'mcq', step: 1, q: 'Which kind of test should you have the most of?', opts: ['End-to-end', 'Integration', 'Unit', 'Manual'], ans: 2, a: 'The base of the pyramid: fast, cheap unit tests.' },
      { type: 'mcq', tag: 'mcq', step: 3, q: 'Which test double verifies how it was called?', opts: ['Dummy', 'Stub', 'Mock', 'Fake'], ans: 2, a: 'A mock carries expectations about calls and is verified. A stub only returns canned answers.' },
      { type: 'mcq', tag: 'mcq', step: 6, q: 'In a load test, latency keeps climbing while requests per second stay flat. This means:', opts: ['The test tool is broken', 'The system has hit its capacity limit', 'Caching is working', 'There are no errors'], ans: 1, a: 'The service is saturated; find the bottleneck (often the database or a pool).' },
      { type: 'tf', tag: 'new', step: 4, q: 'Integration tests should run against the production database for realism.', ans: false, a: 'Never. Use a throwaway test database, for example a Postgres container.' },
      { type: 'tf', tag: 'new', step: 2, q: 'A unit test of the service layer should open a real network connection.', ans: false, a: 'Unit tests replace the network and the database so they run in milliseconds and give the same result every time.' },
    ]},
  ],
});
