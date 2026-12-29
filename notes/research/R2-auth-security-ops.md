# R2: Auth, security, reliability and operations (research report)

## 1. Sources opened

Q-lists. Sources 1–10 are general backend or API lists ("Gen"). The others are specialised lists, which lower every topic's share of the total.

| # | Title | URL | Type | Qs |
|---|---|---|---|---|
| 1 | roadmap.sh: 50 Popular Backend Developer Interview Questions | https://roadmap.sh/questions/backend | Q-list (Gen) | 50 |
| 2 | Unstop: Backend interview questions | https://unstop.com/blog/backend-interview-questions | Q-list (Gen, Indian fresher) | 75 |
| 3 | hackajob: Backend Developer Interview Questions 2025 | https://hackajob.com/talent/technical-assessment/backend-developer-interview-questions-preparation-guide-for-2025 | Q-list (Gen) | 57 |
| 4 | Final Round AI: Backend developer interview questions | https://www.finalroundai.com/blog/backend-developer-interview-questions | Q-list (Gen) | 92 |
| 5 | Indeed India: 39 Backend Developer Interview Questions | https://in.indeed.com/career-advice/interviewing/backend-developer-interview-questions | Q-list (Gen) | 39 |
| 6 | HubSpot: Backend interview questions | https://blog.hubspot.com/website/backend-interview-questions | Q-list (Gen) | 38 |
| 7 | CoderPad: Backend interview questions | https://coderpad.io/interview-questions/backend-interview-questions/ | Q-list (Gen) | 31 |
| 8 | arialdomartini/Back-End-Developer-Interview-Questions (GitHub) | https://github.com/arialdomartini/Back-End-Developer-Interview-Questions | Q-list (Gen) | ~212 |
| 9 | Turing: REST API interview questions | https://www.turing.com/interview-questions/rest-api | Q-list (Gen/API) | 100 |
| 10 | DataCamp: REST API Interview Questions (2026) | https://www.datacamp.com/blog/rest-api-interview-questions | Q-list (Gen/API) | 56 |
| 11 | roadmap.sh: Top 50 DevOps Interview Questions | https://roadmap.sh/questions/devops | Q-list (DevOps) | 50 |
| 12 | Simplilearn: DevOps interview questions | https://www.simplilearn.com/tutorials/devops-tutorial/devops-interview-questions | Q-list (DevOps) | 127 |
| 13 | GeeksforGeeks: Docker interview questions | https://www.geeksforgeeks.org/devops/docker-interview-questions/ | Q-list (DevOps) | 71 |
| 14 | GeeksforGeeks: Microservices interview questions | https://www.geeksforgeeks.org/system-design/microservices-interview-questions/ | Q-list (architecture) | 41 |
| 15 | GeeksforGeeks: Node.js interview questions | https://www.geeksforgeeks.org/node-js/node-interview-questions-and-answers/ | Q-list (framework) | 74 |
| 16 | GeeksforGeeks: Spring Boot interview questions | https://www.geeksforgeeks.org/advance-java/spring-boot-interview-questions-and-answers/ | Q-list (framework, service cos.) | 50 |
| 17 | FullStack.Cafe web security Qs (aershov24, GitHub) | https://github.com/aershov24/web-security-interview-questions | Q-list (security) | 58 |
| 18 | Devinterview.io web security Qs (GitHub) | https://github.com/devinterview-io/web-security-interview-questions | Q-list (security) | 15 shown |
| 19 | ClimbTheLadder: 20 JWT Authentication Interview Qs | https://climbtheladder.com/jwt-authentication-interview-questions/ | Q-list (auth) | 20 |
| 20 | JavaInUse: JWT interview questions | https://www.javainuse.com/misc/jwt-interview-questions | Q-list (auth) | 5 |
| 21 | Second Talent: JWT interview guide | https://www.secondtalent.com/interview-guide/jwt/ | Q-list (auth, advanced) | 25 |
| 22 | Java Guides: OAuth 2 interview questions | https://www.javaguides.net/2024/06/oauth-2-interview-questions.html | Q-list (auth) | 10 |
| 23 | ClimbTheLadder: 10 OAuth 2.0 Interview Qs | https://climbtheladder.com/oauth-2-0-interview-questions/ | Q-list (auth) | 10 |

Docs opened for facts (not counted in the ranking): jwt.io/introduction; MDN 403; MDN CORS guide; MDN Cookies guide; OWASP Password Storage Cheat Sheet; OWASP Top 10:2025 (top10.owasp.org/2025); oauth.net/2.1; RFC 8725 (JWT BCP); AWS Builders' Library "Timeouts, retries and backoff with jitter"; Stripe "Idempotent requests"; Fowler "CircuitBreaker"; Fowler "Practical Test Pyramid"; 12factor.net/config; Docker docs "What is an image"; Google SRE book "Service Level Objectives"; GfG "Session vs token based authentication" (comparison article).

Could not open: greatfrontend.com web-security Qs (HTTP 429); GfG backend interview Qs (404); c-sharpcorner backend Qs (403); InterviewBit microservices (403); roadmap.sh/backend node list (the page did not render its nodes, and the GitHub content folder returned 404). So scope was **not** cross-checked against the roadmap.sh backend nodes.

## 2. Ranked questions

N = 23. Tag: must is 10 or more (40% or more), imp is 5–9, aware is 4 or fewer. "Gen" is the count out of the 10 general lists (sources 1–10).

| Rank | Question (normalised) | Count | Gen/10 | Sources | Tag |
|---|---|---|---|---|---|
| 1 | How do you log and monitor a backend (observability: logs, metrics)? | 11 | 6 | 1,3,4,5,9,10,11,12,13,14,16 | must |
| 2 | Session-based vs token-based auth; how session management works | 9 | 5 | 1,2,6,8,9,15,17,18,19 | imp |
| 3 | What is CI/CD; how would you set up a pipeline? | 9 | 6 | 1,3,4,5,6,8,11,12,13 | imp |
| 4 | What is Docker/containerisation and why use it (container vs VM)? | 8 | 4 | 1,4,5,9,11,12,13,14 | imp |
| 5 | Authentication vs authorization; how do you implement both? | 7 | 5 | 2,3,4,6,9,15,17 | imp |
| 6 | How do you secure an API? (umbrella question) | 7 | 6 | 1,2,3,4,6,9,14 | imp |
| 7 | SQL injection: what it is, how to prevent it | 7 | 5 | 1,2,3,7,8,17,18 | imp |
| 8 | Unit vs integration tests; what tests would you write for an endpoint? | 7 | 6 | 1,3,4,6,8,9,14 | imp |
| 9 | Config, environment variables, secrets management (12-factor) | 7 | 2 | 2,7,11,13,14,15,16 | imp |
| 10 | Deploy strategies: blue-green, canary, rollback, zero downtime | 7 | 4 | 1,2,6,8,11,12,14 | imp |
| 11 | Rate limiting: what, why, how (algorithms, distributed, tiers) | 6 | 6 | 1,2,3,4,9,10 | imp |
| 12 | What is a JWT and how does it work (structure)? | 6 | 3 | 2,9,10,19,20,21 | imp |
| 13 | Idempotency; how to make an API idempotent (payments, idempotency keys) | 5 | 5 | 1,2,3,4,10 | imp |
| 14 | Load/performance testing an API | 5 | 5 | 1,3,5,6,9 | imp |
| 15 | What is OAuth 2.0 and how does it work (roles, grants)? | 5 | 3 | 2,9,10,22,23 | imp |
| 16 | Token expiry, refresh tokens, revoking tokens | 5 | 0 | 19,20,21,22,23 | imp |
| 17 | CSRF: what it is, how to prevent it | 5 | 3 | 3,8,9,17,18 | imp |
| 18 | CORS: what it is, preflight, configuring it safely; CORS vs CSRF | 5 | 2 | 9,10,15,17,18 | imp |
| 19 | Kubernetes: what and why | 5 | 1 | 2,11,12,13,14 | imp |
| 20 | Circuit breaker / fault tolerance | 4 | 3 | 2,4,8,14 | aware |
| 21 | Schema migrations in continuous delivery | 4 | 2 | 1,4,8,11 | aware |
| 22 | Store passwords securely (hash + salt); hashing vs encryption | 3 | 1 | 3,17,18 | aware |
| 23 | XSS: what it is, its types, prevention | 3 | 1 | 8,17,18 | aware |
| 24 | JWT pitfalls (alg none, HS256 vs RS256, validation) | 3 | 1 | 10,19,21 | aware |
| 25 | Where to store tokens (localStorage vs HttpOnly cookie) | 3 | 1 | 10,19,21 | aware |
| 26 | Distributed tracing / correlation IDs | 3 | 2 | 1,9,14 | aware |
| 27 | OWASP Top 10 / common web vulnerabilities | 3 | 1 | 6,17,18 | aware |
| 28 | Health checks | 3 | 0 | 11,13,16 | aware |
| 29 | Authorization code flow + PKCE | 3 | 1 | 10,22,23 | aware |
| 30 | TDD | 3 | 2 | 3,6,8 | aware |
| 31 | OAuth vs OpenID Connect; ID token vs access token | 2 | 0 | 21,23 | aware |
| 32 | Service-to-service auth (client credentials, inter-service security) | 2 | 1 | 1,22 | aware |
| 33 | Webhook signature verification | 2 | 2 | 4,10 | aware |
| 34 | SSO | 1 | 1 | 1 | aware |
| 35 | 401 vs 403 | 1 | 1 | 10 | aware |
| 36 | Mocking / testing external API calls | 1 | 1 | 3 | aware |
| 37 | Test pyramid | 1 | 0 | 15 | aware |
| 38 | Graceful shutdown/degradation | 1 | 1 | 4 | aware |
| 39 | Timeouts / retries with backoff | ~1 | 1 | 6 (weak) | aware* |

*Retries with backoff and jitter come up mostly in the sample answers next to circuit breakers and idempotency (search snippets for sources 3 and 4), not as question headings. They are folded into L8.

**Lesson priority rule:** the specialised lists lower each topic's share of 23. So a lesson is `must` if its top question is must overall **or** appears in 5 or more of the 10 general lists. Otherwise it is `imp`.

## 3. Proposed lessons

There are 11 lessons, foundations first. If the lead wants 10, merge L5 and L6 into one lesson, "web-security-essentials".

### L1 `authn-vs-authz`: Authentication vs authorization (must)
- **Concept:** Every request answers two questions in order: who are you (authN), then are you allowed (authZ).
- **Answers:** Q5, Q22, Q35, Q27 (broken access control).
- **Outline:**
  1. Two gates: a request meets a "who?" gate, then an "allowed?" gate.
  2. Login: email and password arrive over HTTPS.
  3. Never store plaintext: the DB row shows a hash. A leak exposes no passwords.
  4. Salt and slow hash: the same password gives different hashes. Argon2id/bcrypt cost makes guessing slow.
  5. Identity proven: the server issues a session or token (sets up L2).
  6. RBAC: user → role → permissions (admin vs viewer).
  7. 401 vs 403: no or invalid identity gives 401. Known but not allowed gives 403.
  8. Check every resource on the server: /orders/42 must belong to the caller (OWASP A01 Broken Access Control).
- **Scene:** client → API server with two gate arches → DB (users table with hash and salt, roles table). A credentials packet passes a hashing spinner and gets an identity badge. Red 401/403 packets bounce back.
- **Links:** CN encryption/hashing (hash vs encryption), CN HTTPS, DBMS tables/joins.

### L2 `sessions-vs-tokens`: Staying logged in: sessions vs tokens (must)
- **Concept:** HTTP forgets you between requests. Either the server remembers you (session) or you carry a signed proof (token).
- **Answers:** Q2, Q25, Q6.
- **Outline:**
  1. Stateless HTTP: the 2nd request arrives with no memory of the 1st.
  2. Session login: the server stores sid→user and sends `Set-Cookie: sid`.
  3. Session request: the browser attaches the cookie automatically and the server looks up the store.
  4. Scaling sessions: 3 servers behind a load balancer need sticky sessions or a shared Redis store.
  5. Token login: the server signs a token and the client sends `Authorization: Bearer`.
  6. Token request: any server checks the signature with no lookup (stateless).
  7. Trade-offs table: logout/revocation is easy for sessions and hard for tokens. Mobile and APIs suit tokens.
  8. Where the client keeps it: an HttpOnly+Secure+SameSite cookie vs localStorage (readable by XSS).
- **Scene:** browser → load balancer → 3 API servers → Redis session store. Mode 2: a token badge travels, servers check it with a key icon, and Redis greys out.
- **Links:** CN cookies/sessions/tokens (basic), CN load balancer, DBMS key-value NoSQL.

### L3 `jwt-access-refresh`: JWT, access tokens and refresh tokens (imp)
- **Concept:** A JWT is a signed, not encrypted, set of claims. Keep access tokens short-lived and renew them with a refresh token.
- **Answers:** Q12, Q16, Q24.
- **Outline:**
  1. Anatomy: header.payload.signature, each part Base64Url.
  2. Signed ≠ encrypted: anyone can decode the payload, so never put secrets in it.
  3. HS256 vs RS256: a shared secret, vs private-key signing with public-key checking (many services).
  4. Validate: signature with the expected alg (reject `none`), then `exp`, `iss`, `aud`.
  5. The revocation problem: a stateless token can't be "deleted", so keep the access token to minutes.
  6. Refresh token: long-lived, stored safely, swapped at /refresh for a new access token.
  7. Rotation: each use issues a new refresh token. Reuse means theft, so revoke. A jti denylist is optional.
  8. When to choose JWT vs a session (recap).
- **Scene:** auth server issues a 3-colour token → client → API servers check it with a public key. A countdown ring sits on the access token. The refresh token loops back to the auth server. A Redis denylist sits on the side.
- **Links:** CN encryption/hashing (signatures, public/private keys), CN HTTPS.

### L4 `oauth-oidc-sso`: OAuth 2.0, OpenID Connect and SSO (imp)
- **Concept:** Delegation. A trusted authorization server issues limited tokens, so apps never see the user's password.
- **Answers:** Q15, Q29, Q31, Q32, Q34.
- **Outline:**
  1. Problem: an app wants your Google data without your Google password.
  2. Four roles: resource owner, client, authorization server, resource server.
  3. Auth code flow: redirect to login and consent → code → the backend swaps the code for tokens.
  4. PKCE and scopes: the verifier/challenge makes a stolen code useless. Scopes limit access. OAuth 2.1 drops implicit and password grants.
  5. OIDC: adds an ID token (a JWT about the user), which is "Login with Google". Access tokens are for APIs.
  6. SSO: one identity-provider session logs you into many apps (SAML gets one line).
  7. Machine-to-machine: the client-credentials grant, and API keys (server-side only, kept in env vars, rotated). AI angle: LLM API keys.
  8. Recap: OAuth = authorization, OIDC = authentication.
- **Scene:** browser, client-app backend, authorization server (IdP), resource API. Arrows show the 302 redirect, the code, the back-channel token swap, and the access token sent to the API. An SSO panel shows two apps sharing one IdP session.
- **Links:** CN HTTP (redirects), CN HTTPS.

### L5 `injection-sqli-xss`: Injection: SQL injection and XSS (must)
- **Concept:** Untrusted input becomes code when you glue it into a query or a page.
- **Answers:** Q7, Q23, Q27.
- **Outline:**
  1. All input is untrusted: body, query, headers.
  2. SQLi: a concatenated query plus `' OR '1'='1` dumps every row.
  3. Fix: parameterised queries/ORM (input stays data) and a least-privilege DB user.
  4. Stored XSS: an attacker saves `<script>` in a comment, and the server serves it to every visitor.
  5. What XSS does: the script runs as the victim and reads localStorage tokens.
  6. Fix: escape output (template auto-escape), add a CSP, use HttpOnly cookies.
  7. Rule: validate input against a schema (e.g. Pydantic) and encode output.
  8. Map to OWASP Top 10:2025 (A05 Injection, A01 Broken Access Control).
- **Scene:** attacker → API → DB. An input packet morphs into an SQL fragment and the DB spills rows. In the fixed version the packet drops into a sealed "data" slot. XSS: comment → DB → victim browser, and a script icon sends the token to the attacker's server.
- **Links:** DBMS SQL basics, CN network attacks (for contrast).

### L6 `csrf-and-cors`: CSRF and CORS (imp)
- **Concept:** The browser auto-attaches cookies to cross-site requests (the CSRF risk). The same-origin policy limits what JS can read, and CORS is the server's opt-in to relax it.
- **Answers:** Q17, Q18.
- **Outline:**
  1. Origin = scheme + host + port. The same-origin policy.
  2. CSRF attack: a form on evil.com posts to bank.com and the cookie rides along.
  3. CSRF defence: SameSite cookies, a CSRF token, an Origin check. A Bearer header is not sent automatically.
  4. The CORS problem: app.com's JS calls api.com and the browser hides the response.
  5. CORS headers: `Access-Control-Allow-Origin: https://app.com`.
  6. Preflight: JSON, custom headers or PUT/DELETE trigger an OPTIONS request first.
  7. Credentials: with cookies you cannot use `*`; you need an explicit origin plus Allow-Credentials.
  8. CORS is not API security: only browsers enforce it, curl ignores it, and it does not stop CSRF.
- **Scene:** two browser tabs (app.com, evil.com), an API server and a cookie-jar icon. An OPTIONS packet goes first, then the real request. A blocked response hits a red wall inside the browser.
- **Links:** CN HTTP basics (methods, headers), CN cookies.

### L7 `rate-limiting`: Rate limiting (must)
- **Concept:** Count requests per key over time and reject the extras with 429 before they hurt the service.
- **Answers:** Q11, Q6.
- **Outline:**
  1. Why: abuse, brute-force logins, one noisy client, cost.
  2. Key and limit: per IP, user, API key or tier. Reply 429 Too Many Requests with Retry-After.
  3. Fixed window: a counter per minute. Its flaw is a 2× burst at the window edge.
  4. Sliding window: a log or weighted counter gives a smoother limit.
  5. Token bucket: refills at rate r and bursts up to size b (the common default).
  6. Leaky bucket: a queue drains at a constant rate.
  7. Where it lives: gateway, reverse proxy or middleware. Many servers share an atomic Redis counter.
  8. Client side: on a 429, back off and retry (→ L8). External APIs, such as LLM APIs, rate-limit you too.
- **Scene:** many clients → API gateway with an animated bucket of tokens → servers, with a Redis counter beside it. Red 429 packets bounce back.
- **Links:** CN network attacks (DDoS), CN load balancer/proxy, DBMS key-value store.

### L8 `timeouts-retries-idempotency`: When calls fail: timeouts, retries, idempotency, circuit breaker (must)
- **Concept:** A call to another service can fail or hang. Bound the wait, retry only when it is safe, and stop calling a service that is down.
- **Answers:** Q13, Q20, Q38, and the retry/backoff sample answers.
- **Outline:**
  1. Slow dependency: the payment API hangs and threads and connections pile up.
  2. Timeout: give up after N ms and free the resources.
  3. Retry only transient failures (timeout, 503, 429), never 400s.
  4. Exponential backoff with jitter, retrying at one layer only, so you avoid a thundering herd.
  5. Duplicate danger: the response is lost, the retry runs, and the card is charged twice.
  6. Idempotency key: the client sends `Idempotency-Key: <uuid>`. The server stores key→result (unique constraint) and replays the result.
  7. Circuit breaker: closed → open after failures (fail fast) → half-open trial call.
  8. Graceful degradation: a fallback (cached or default answer) keeps the core working. Data angle: a re-run job must be idempotent.
- **Scene:** client → order service → payment service (flickering red). Timer rings on calls, retry packets spaced further and further apart, an idempotency table in the DB, a breaker switch between the services, and a fallback cache.
- **Links:** CN TCP (timeouts), OS threads/thread pools, DBMS transactions and unique constraints.

### L9 `observability`: Logs, metrics, traces, health checks (must)
- **Concept:** You can't fix what you can't see. Three signals show what happened, how much and how fast, and where time went.
- **Answers:** Q1, Q26, Q28, plus SLI/SLO awareness.
- **Outline:**
  1. Production throws 500s and you have no debugger.
  2. Logs: structured JSON with level, time and request id. Never log passwords or tokens.
  3. Metrics: request rate, error rate, latency p95/p99, shown on dashboards (Prometheus/Grafana awareness).
  4. Alerts: page someone on symptoms (error rate, latency), not on every log line.
  5. Traces: a trace/correlation id passes across services, and spans show where time went.
  6. Health checks: liveness `/health` and readiness (DB reachable), used by the load balancer and K8s.
  7. SLI → SLO → SLA (measure, target, contract).
  8. Debug walk: alert → dashboard → trace → log line. AI angle: log LLM call latency and errors.
- **Scene:** client → gateway → service A → service B → DB. Each box drips log lines into a log store and metric ticks into a dashboard. A trace bar grows across the hops, and a load balancer pings /health.
- **Links:** CN latency/bandwidth, OS process CPU/memory.

### L10 `testing-backends`: Unit, integration, end-to-end tests (must)
- **Concept:** Test at different sizes: many fast unit tests, fewer integration tests, very few e2e tests. Fake what you don't own.
- **Answers:** Q8, Q14, Q30, Q36, Q37.
- **Outline:**
  1. Why: catch regressions before deploy, run automatically in CI.
  2. Unit test: one function, no network or DB, milliseconds.
  3. Test doubles/mocks: fake the payment or LLM API with canned replies.
  4. Integration test: API plus a real test DB, which checks the wiring.
  5. E2E: the full flow over HTTP like a user. Slow, so keep few.
  6. Test pyramid: the higher the level, the fewer the tests.
  7. Tests for a new endpoint: happy path, validation (400/422), auth (401/403), edge cases.
  8. Load testing: requests/s before latency climbs. TDD gets one line.
- **Scene:** a pyramid on the side lights up per layer. A code box with a dashed "fake" payment box, then API plus test DB, then client → full stack, then a swarm of load-test clients.
- **Links:** DBMS (test DB), L8 (mocking failures).

### L11 `ship-to-production`: From git push to production (must)
- **Concept:** Build one immutable artifact, inject config per environment, and promote it through an automated pipeline with a safe rollout.
- **Answers:** Q3, Q4, Q9, Q10, Q19, Q21.
- **Outline:**
  1. Environments: dev, staging and prod run the same code with different config.
  2. Config and secrets in env vars or a secrets manager. `.env` never goes in git.
  3. Dockerfile → image: immutable, layered, app plus dependencies.
  4. Image vs container: a container is a running instance with a writable layer, and the same image runs everywhere.
  5. CI: push → install → test → build image → push to registry.
  6. CD: continuous delivery (manual approve) vs continuous deployment (automatic to prod).
  7. Blue-green (switch all traffic) vs canary (send a small % first). Rollback = switch back.
  8. K8s awareness: it keeps N copies running, restarts crashed ones and does rolling updates via health checks. DB migrations must stay backward compatible.
- **Scene:** laptop → git repo → CI runner (✓ tests, build) → registry (image cube) → staging → prod cluster. A load balancer splits traffic blue/green, then 95/5 for the canary.
- **Links:** OS virtualization/containers (container vs VM), CN load balancer, DBMS schema changes. AI/data angle: ship a model or pipeline as an image.

## 4. Skip / one-line list
- **Leave to the CN course** (link only): SSL/TLS/PKI/certificates, symmetric vs asymmetric encryption, DDoS, MITM, firewalls. They appear in sources 5, 8, 17 and 18, and CN already teaches them.
- **One line in L4:** SAML; the implicit and password grants (removed in OAuth 2.1).
- **One line in L1:** 2FA/MFA (source 8 only).
- **Skip, advanced** (source 21 only): JWE vs JWS, kid/jku/x5u abuse, JWKS rotation, DPoP, SD-JWT, BFF pattern.
- **Skip or one line, security-engineer roles** (sources 17/18 only): clickjacking/X-Frame-Options, HSTS, HPKP, XST, ESAPI, CSP deep dive, IDS/honeypot/botnet, pen testing, bug bounty.
- **Skip, only 1 source:** GDPR and encryption at rest (source 1).
- **One line:** webhook signature verification (sources 4 and 10), likely better in the API domain (R1).
- **Skip, DevOps-engineer roles** (sources 11/12 only): Jenkins internals, Nagios, Ansible/Puppet/Chef/Terraform/IaC, Helm, Operators, service mesh, GitOps, multi-cloud, Selenium.
- **Skip, Docker depth** (source 13): CMD vs ENTRYPOINT, volumes, Swarm, save/export commands. Multi-stage builds get one line.
- **One line in L11:** K8s internals (pods, deployments, components). Feature flags. Schema migrations, linking to DBMS.
- **One line in L10:** contract testing (Pact) and TDD.
- **Skip:** chaos engineering, bulkhead pattern, sagas/2PC (sagas belong to an architecture domain if any).
- **Not mine:** statelessness (6 sources) belongs to R1 (REST/API). L2 links to it in one line. API gateway as a concept belongs to R1/R3; L7 only names it as the place rate limits live.

## 5. Key facts with sources
1. **A JWT is signed, not encrypted.** The payload is "readable by anyone". Header and payload are Base64Url. "Do not put secret information in the payload". Sources: jwt.io/introduction. RFC 8725 lists `alg: none`, RS256→HS256 confusion and weak HMAC keys as threats, and says to check alg, `iss` and `aud`. **Warning:** the GfG session-vs-token article wrongly says the server "decrypts the token". Do not copy it.
2. **401 vs 403.** With 403, "authenticating or re-authenticating makes no difference". The server knows who you are but you lack permission (MDN 403).
3. **CORS** is a header mechanism that lets the server tell the **browser** which other origins may read responses. Non-simple requests (e.g. JSON content type, custom headers) get an OPTIONS preflight. A credentialed request cannot use `Access-Control-Allow-Origin: *` (MDN CORS).
4. **Cookie flags.** HttpOnly blocks JS access, which "helps mitigate XSS". SameSite gives "some protection against CSRF". "Some browsers treat the cookie as Lax by default". SameSite=None requires Secure (MDN Cookies).
5. **Password storage, in order:** Argon2id (min 19 MiB, t=2, p=1), then scrypt, then bcrypt for legacy systems (cost 10 or more, 72-byte input limit), then PBKDF2 for FIPS (600,000 iterations). Libraries generate salts automatically. Hash passwords, never encrypt them (OWASP Password Storage Cheat Sheet).
6. **The current OWASP Top 10 is the 2025 edition:** A01 Broken Access Control, A02 Security Misconfiguration, A03 Software Supply Chain Failures, A04 Cryptographic Failures, A05 Injection, A06 Insecure Design, A07 Authentication Failures, A08 Software or Data Integrity Failures, A09 Security Logging and Alerting Failures, A10 Mishandling of Exceptional Conditions (top10.owasp.org/2025). Many interview lists still quote the 2021 list.

Supporting facts for lesson writers (all from docs opened):
- **OAuth 2.1:** PKCE required for the code flow; implicit and password grants removed; exact redirect-URI matching; no bearer tokens in query strings (oauth.net/2.1).
- **Retries:** retries are "selfish" and multiply across layers (the page gives 243×). Use exponential backoff plus jitter, retry at a single point in the stack, and "APIs with side effects aren't safe to retry unless they provide idempotency" (AWS Builders' Library).
- **Idempotency keys:** client-made (UUID v4) and sent in an `Idempotency-Key` header. The server saves the first status and body and replays them, even a 500 (API v1). Keys are removed after at least 24 h. Different params with the same key cause an error. Keys are not needed on GET/DELETE (Stripe docs).
- **Circuit breaker states:** closed, open (fail fast), half-open (trial call). It prevents cascading failure (Fowler).
- **12-factor config:** config is "everything that is likely to vary between deploys" and is stored in env vars. Litmus test: could you open-source the code now without leaking credentials? (12factor.net/config)
- **Docker images** are immutable and layered. A container adds a thin writable layer (Docker docs).
- **Test pyramid:** unit, service and UI layers; "the more high-level you get the fewer tests you should have" (Fowler).
- **SLI / SLO / SLA:** SLI = a measure, SLO = a target for that SLI, SLA = a contract with consequences (Google SRE book).
