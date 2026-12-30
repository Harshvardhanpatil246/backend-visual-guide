# Lesson 29 `testing-backends`: Unit, Integration and End-to-End Tests (research note)

Base: R2 (`notes/research/R2-auth-security-ops.md`) lesson L10 and rows #8 (unit vs integration; tests for an endpoint, 7 of 23 lists), #14 (load testing, 5), #30 (TDD, 3), #36 (mocking external APIs, 1), #37 (test pyramid, 1).
Related: lesson 1 (service and repository layers, `Depends`), 19 (DB bottlenecks), 31 (CI runs the tests).
Fresh sources opened on 2026-12-30.

## 1. Sources opened (fresh)

Interview lists:

| # | Source | URL | What it gave |
|---|---|---|---|
| Q1 | roadmap.sh backend questions (R2 #1) | https://roadmap.sh/questions/backend | "What kind of tests would you write for a new API endpoint?" (unit tests of business logic without DBs; integration tests of the full endpoint with real dependencies; load tests); "How would you approach load testing a backend API?" (production-like environment, JMeter/LoadRunner, ramp up load, monitor, repeat) |
| Q2 | hackajob backend questions 2025 (R2 #3) | https://hackajob.com/talent/technical-assessment/backend-developer-interview-questions-preparation-guide-for-2025 | "What's the difference between unit and integration testing?"; "How do you test asynchronous code?"; "What is TDD, and when should you use it?" (red, green, refactor; best for complex logic); "How do you test external API calls?" (mocks, or contract tests); "What's performance testing?" (JMeter, k6, Locust); "How do you set up CI for backend projects?" |
| Q3 | Turing REST API questions (R2 #9) | https://www.turing.com/interview-questions/rest-api | Q7 testing tools (Postman, Rest-Assured, JMeter…); Q8 "How do you perform load testing for a RESTful API?" (ramp up concurrent users; track response time, throughput, error rate); Q10/Q11 contract testing (Pact, Spring Cloud Contract); Q24 API testing strategies |
| Q4 | HubSpot backend questions (R2 #6) | https://blog.hubspot.com/website/backend-interview-questions | "How would you unit test a new feature?"; "How would you integrate tests into your workflow?" (tests on every push, staging); "What are some performance testing steps?"; "Why are TDD tests written before code?" |
| Q5 | Final Round AI backend questions (R2 #4) | https://www.finalroundai.com/blog/backend-developer-interview-questions | Q11 "What is your approach to writing unit tests and integration tests for backend applications?" (run both in CI/CD) |
| Q6 | GeeksforGeeks Node.js questions (R2 #15) | https://www.geeksforgeeks.org/node-js/node-interview-questions-and-answers/ | Q57 "What is a test pyramid?" (many unit, fewer integration, few slow end-to-end) |

Official docs and practical guides:

| # | Source | URL |
|---|---|---|
| D1 | Martin Fowler / Ham Vocke: The Practical Test Pyramid | https://martinfowler.com/articles/practical-test-pyramid.html |
| D2 | Martin Fowler: TestDouble | https://martinfowler.com/bliki/TestDouble.html |
| D3 | FastAPI: Testing | https://fastapi.tiangolo.com/tutorial/testing/ |
| D4 | FastAPI: Testing dependencies with overrides | https://fastapi.tiangolo.com/advanced/testing-dependencies/ |
| D5 | pytest: fixtures | https://docs.pytest.org/en/stable/how-to/fixtures.html |
| D6 | pytest: parametrize | https://docs.pytest.org/en/stable/how-to/parametrize.html |
| D7 | Python docs: unittest.mock | https://docs.python.org/3/library/unittest.mock.html |
| D8 | Testcontainers for Python | https://testcontainers-python.readthedocs.io/en/latest/ |
| D9 | Locust: Quickstart | https://docs.locust.io/en/stable/quickstart.html |

## 2. Ranked questions

| Rank | Question | Base count | Fresh check | Tag |
|---|---|---|---|---|
| 1 | Unit vs integration tests; how do you test a backend? | R2 #8: 7 of 23 (1,3,4,6,8,9,14) | 4 (Q1,Q2,Q4,Q5) | must |
| 2 | Which tests for a new API endpoint? | inside #8 | 1 (Q1) | must |
| 3 | Load / performance testing an API | R2 #14: 5 (1,3,5,6,9) | 4 (Q1,Q2,Q3,Q4) | imp |
| 4 | TDD | R2 #30: 3 (3,6,8) | 2 (Q2,Q4) | aware |
| 5 | Testing external API calls (mocks, contract tests) | R2 #36: 1 (3) | 1 (Q2) | aware |
| 6 | Contract testing | — | 2 (Q2,Q3) | aware |
| 7 | Test pyramid | R2 #37: 1 (15) | 1 (Q6) | aware |
| 8 | Tests in the workflow / CI | — | 3 (Q2,Q4,Q5) | aware (lesson 31) |

## 3. Facts (each with its source)

The pyramid
1. Layers (Cohn): unit, service, UI; names can vary. "The more high-level you get the fewer tests you should have" (D1). Many small, fast unit tests (D1).
2. End-to-end tests are "notoriously flaky"; "reduce the number of end-to-end tests to a bare minimum" (D1). Push tests as far down the pyramid as you can and remove higher-level duplicates (D1).
3. Order the CI pipeline by speed: fast tests first (D1).

Unit tests and doubles
4. A unit can be a function, a method or a class; solitary tests stub collaborators, sociable tests use real ones (D1). Test observable behaviour, not internal structure; skip trivial code (D1).
5. Test doubles (Meszaros, via Fowler): dummy (passed, never used), fake (working but simplified, e.g. in-memory), stub (canned answers), spy (stub that records calls), mock (pre-programmed with expected calls, verified) (D2).
6. `unittest.mock`: replace parts of the system under test with mock objects and assert how they were used; `return_value`, `side_effect` (can raise), `patch()` (patch where the object is looked up), `assert_called_once_with` (D7).
7. FastAPI: `app.dependency_overrides[original] = override` makes FastAPI call the override; reset with `app.dependency_overrides = {}`; use case: an external auth provider that costs money and time per call (D4).

pytest and FastAPI
8. pytest finds `test_` functions; plain `assert` (D3). Fixtures are requested by naming them as test arguments; `yield` fixtures do setup and teardown; scope defaults to `function` (also class, module, package, session) (D5).
9. `@pytest.mark.parametrize("test_input,expected", [...])` runs one test once per case (D6).
10. `TestClient(app)` calls the app without a running server; needs `httpx`; tests are normal `def` functions (D3).

Integration tests
11. Integration tests check integration with databases, filesystems and separate services; write them "for all pieces of code where you either serialize or deserialize data"; never test against production (D1).
12. Testcontainers starts throwaway Docker containers for integration tests; `with PostgresContainer("postgres:16") as postgres: postgres.get_connection_url()` (D8). (The import path differs between versions, so the lesson does not show it.)
13. Unit tests of business logic avoid DBs; integration tests exercise the full endpoint against real dependencies (Q1).

Contracts, TDD, load
14. Consumer-driven contract tests: consumers define expectations, providers run them continuously; Pact (D1, Q3).
15. TDD: write a failing test, make it pass, refactor; useful for complex logic (Q2). Tests written first keep code aligned with requirements (Q4).
16. Load testing: production-like environment, ramp up users, watch response time, throughput and error rate (Q1, Q3). Tools: JMeter, k6, Locust (Q2). Locust: a `locustfile.py` with `class X(HttpUser)` and `@task` methods calling `self.client.get(...)`; run `locust`, web UI on port 8089; shows requests per second, response times, failures; rising response times while RPS stops increasing means the target is saturated (D9).

## 4. Practical notes (real projects)

- FastAPI project layout: `tests/unit` (service functions, mocks for payment / LLM clients), `tests/integration` (TestClient + Postgres from Testcontainers, migrations applied in a session fixture, a transaction rolled back per test), a handful of E2E smoke tests against staging after deploy.
- Endpoint checklist: 201 happy path with body checked; 422 validation; 401 no token; 403 wrong user; 404 unknown id; idempotent retry (lesson 02); pagination limits.
- CI (lesson 31): lint, unit tests, integration tests, build image; fail the pipeline on any red test.
- LLM features: mock the LLM client in unit tests; evaluate prompts separately (lesson 48).

## 5. Skip / one line

- Coverage targets and mutation testing: skip.
- BDD (Gherkin), property-based testing (Hypothesis): skip.
- Async test plugins (pytest-asyncio), snapshot testing: skip.
- Selenium / Playwright details: name only under E2E? (skip; E2E stays one line).
- Chaos testing: skip (R2 skip list).
