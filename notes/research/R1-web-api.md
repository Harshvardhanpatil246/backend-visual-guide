# R1 — Backend & API fundamentals (research report)

## 1. Sources opened

Question lists (S1–S18 are the counting base, n = 18):

| # | Title | URL | Type | Qs |
|---|---|---|---|---|
| S1 | 50 Popular Backend Developer Interview Questions (roadmap.sh) | https://roadmap.sh/questions/backend | Q-list | 50 |
| S2 | Top 37 REST API Interview Questions (roadmap.sh) | https://roadmap.sh/questions/rest-api | Q-list | 37 |
| S3 | REST API Interview Questions and Answers, 2026 (DataCamp) | https://www.datacamp.com/blog/rest-api-interview-questions | Q-list | 56 |
| S4 | 50 REST API Interview Questions, Freshers & Experienced (Internshala) | https://internshala.com/blog/rest-api-interview-questions-and-answers/ | Q-list | 50 |
| S5 | 21 REST API interview questions (Educative) | https://www.educative.io/blog/rest-api-interview-questions | Q-list | 21 |
| S6 | Top REST API interview questions (Aced.io, ex-Exponent; redirected) | https://www.aced.io/blog/top-rest-api-interview-questions/ | Q-list | 26 |
| S7 | REST API interview questions (Turing) | https://www.turing.com/interview-questions/rest-api | Q-list | 100 |
| S8 | REST API interview questions (Simplilearn) | https://www.simplilearn.com/rest-api-interview-questions-answers-article | Q-list | 47 |
| S9 | REST API interview questions (Adaface; basic/junior/senior) | https://www.adaface.com/blog/rest-api-interview-questions/ | Q-list | 64 |
| S10 | Backend interview questions, easy/medium/hard (Unstop) | https://unstop.com/blog/backend-interview-questions | Q-list | 75 |
| S11 | Backend Developer Interview Questions, entry/fresher (Internshala) | https://internshala.com/blog/backend-developer-interview-questions/ | Q-list | 49 |
| S12 | Backend interview questions (HubSpot) | https://blog.hubspot.com/website/backend-interview-questions | Q-list | 38 |
| S13 | 39 Backend Developer Interview Questions (Indeed India) | https://in.indeed.com/career-advice/interviewing/backend-developer-interview-questions | Q-list | 39 |
| S14 | Backend developer interview questions (GUVI) | https://www.guvi.in/blog/backend-developer-interview-questions-and-answers/ | Q-list | 82 |
| S15 | Backend developer interview questions (Final Round AI) | https://www.finalroundai.com/blog/backend-developer-interview-questions | Q-list | 92 |
| S16 | FastAPI interview questions (DataCamp) | https://www.datacamp.com/blog/fastapi-interview-questions | Q-list | 75 |
| S17 | Top 50 Express.js interview questions (GeeksforGeeks) | https://www.geeksforgeeks.org/top-50-express-js-interview-questions-and-answers/ | Q-list | 50 |
| S18 | Back-End-Developer-Interview-Questions (GitHub, 17k stars) | https://github.com/arialdomartini/Back-End-Developer-Interview-Questions | GitHub Q-list | ~41 relevant read (total not stated) |

Scope and supporting sources (not counted):
- S19 roadmap.sh Backend roadmap, topic nodes read from the roadmap.sh source repo (github.com/kamranahmedse/developer-roadmap, `roadmaps/backend/content`): includes learn-about-apis, rest, json-apis, soap, grpc, graphql, open-api-specs, real-time-data, websockets, server-sent-events, long--short-polling, architectural-patterns, learn-about-web-servers. Type: roadmap.
- S20 roadmap.sh API Design roadmap nodes (same repo, `roadmaps/api-design/content`): http-methods, http-status-codes, http-headers, content-negotiation, uri-design, url-query--path-parameters, naming-conventions, versioning-strategies, pagination, filtering-sorting--search, error-handling, rfc-7807 problem details, idempotency, hateoas, different-api-styles, real-time-apis, web-sockets, server-sent-events, webhooks-vs-polling, synchronous-vs-asynchronous-apis, streaming-responses, swagger--open-api. Type: roadmap.
- S21 Choosing REST, gRPC, or GraphQL in a system design interview — https://www.techinterview.org/post/3233476810/choosing-rest-grpc-graphql-system-design-interview/ — guide, 4 Qs.
- Docs: MDN Idempotent, 401, 403, 422, 202, Using server-sent events; RFC 9457; FastAPI docs (handling-errors, additional-responses); Claude API streaming docs (platform.claude.com/docs/en/build-with-claude/streaming); Stripe docs (api/idempotent_requests, webhooks).

Could not open: InterviewBit REST API page (HTTP 403); Naukri Code360 REST API page (HTTP 403); a GeeksforGeeks REST API Q-page (URL tried returned 404, and search found no GfG REST page); roadmap.sh/backend and /api-design HTML (no node text, so the repo was used instead).

## 2. Ranked questions (n = 18; must ≥ 8 sources, imp 4–7, aware ≤ 3)

| Rank | Question (normalized) | Count | Sources | Tag |
|---|---|---|---|---|
| 1 | What is REST / a RESTful API? Its principles/constraints | 13 | 1,2,3,4,5,6,7,8,9,11,13,14,16 | must |
| 2 | HTTP status codes: classes, common codes, how to choose | 11 | 2,3,4,5,6,7,8,9,10,11,16 | must |
| 3 | API versioning and backward compatibility | 11 | 1,2,3,4,5,7,8,9,14,16,18 | must |
| 4 | Error handling / consistent error response format | 11 | 3,4,5,7,8,9,11,12,14,16,17 | must |
| 5 | REST vs SOAP | 10 | 2,3,5,6,7,9,10,12,14,18 | must |
| 6 | Statelessness (what, why it matters) | 10 | 1,2,3,4,5,6,7,8,9,18 | must |
| 7 | Idempotency: which methods, safe retries, duplicate POSTs, idempotency keys | 10 | 1,2,3,5,6,8,9,10,14,15 | must |
| 8 | What is an API / endpoint / resource | 10 | 1,2,3,4,6,7,8,9,10,11 | must |
| 9 | API documentation, OpenAPI/Swagger | 10 | 2,3,4,5,7,8,9,14,15,16 | must |
| 10 | HTTP methods and when to use each | 9 | 2,3,4,5,6,7,8,10,17 | must |
| 11 | Pagination (offset vs cursor) | 9 | 2,3,5,7,8,9,14,15,16 | must |
| 12 | PUT vs POST vs PATCH | 8 | 2,3,4,5,6,7,8,9 | must |
| 13 | Filtering, sorting, search in an API | 8 | 3,5,7,8,9,14,15,16 | must |
| 14 | Long-running operations / sync vs async APIs | 8 | 1,3,7,8,9,14,16,18 | must |
| 15 | HTTP caching (Cache-Control, ETag) | 8 | 2,3,4,5,6,7,8,9 | must (caching domain) |
| 16 | URI design / naming / nested resources | 7 | 2,3,4,6,7,8,9 | imp |
| 17 | CORS / OPTIONS preflight | 7 | 2,3,4,7,9,16,17 | imp (security domain?) |
| 18 | JSON, JSON vs XML, serialization | 7 | 2,4,7,8,9,10,15 | imp |
| 19 | REST vs GraphQL | 6 | 2,7,8,9,10,14 | imp |
| 20 | WebSockets / real-time (vs HTTP, vs SSE) | 6 | 1,3,10,11,14,15 | imp |
| 21 | Webhooks: what, how to implement and verify | 6 | 1,2,3,7,10,15 | imp |
| 22 | HTTP request/response anatomy; request–response cycle | 6 | 1,2,4,6,7,10 | imp |
| 23 | Path vs query parameters | 6 | 2,3,4,7,8,16 | imp |
| 24 | Headers and content negotiation (Accept, Content-Type) | 6 | 2,3,4,7,8,9 | imp |
| 25 | "Design a REST API for X" scenario | 6 | 3,8,9,12,14,15 | imp |
| 26 | File uploads | 6 | 1,3,9,14,15,16 | imp |
| 27 | GET vs POST | 5 | 4,7,10,11,12 | imp |
| 28 | Input validation | 5 | 4,7,15,16,17 | imp |
| 29 | HATEOAS | 5 | 2,3,7,9,14 | imp (low practical value) |
| 30 | gRPC vs REST | 4 | 2,3,9,10 | imp |
| 31 | Middleware | 4 | 10,11,16,17 | imp |
| 32 | MVC / layered architecture | 4 | 10,11,13,18 | imp |
| 33 | What is a backend / frontend vs backend / web server | 4 | 10,11,12,13 | imp |
| 34 | CRUD and its HTTP mapping | 4 | 5,8,10,11 | imp |
| 35 | 401 vs 403 (also 400 vs 422, 404 vs 405, 409, 429) | 3 | 3,4,8 | aware (fold into status codes) |
| 36 | Safe vs idempotent methods | 3 | 2,3,6 | aware (fold) |
| 37 | Routing / route definition | 2 | 16,17 | aware (fold) |
| 38 | Dependency injection | 2 | 10,16 | aware |
| 39 | URI vs URL | 2 | 7,9 | aware |
| 40 | Swagger vs OpenAPI | 2 | 2,7 | aware |
| 41 | REST vs AJAX | 2 | 5,6 | aware |
| 42 | Streaming responses | 1 | 18 (+ S19, S20 nodes) | aware (AI-engineer relevant) |

Seen often but owned by other domains (not counted into my lessons): authentication/JWT/OAuth (most lists), rate limiting (≥10 lists), message queues/background jobs, microservices vs monolith, caching strategies, async/event loop, ORM.

## 3. Proposed lessons (9, foundations first)

### L1 `backend-request-lifecycle` — What a backend is and the life of a request · must
- Concept: a backend is a program behind an API; every request passes the same layers in and out.
- Answers: #8, #22, #31, #32, #33, #37.
- Steps: 1 Client vs server: frontend draws, backend decides and stores. 2 API = contract: method + path = endpoint. 3 Web/app server accepts the request (uvicorn, Node). 4 Router matches method+path to a handler. 5 Middleware chain runs before/after (log, auth, CORS). 6 Handler → service (business rules) → repository → DB. 7 Response back: status + headers + JSON body. 8 Why layers (MVC vs layered): each layer swappable and testable; DI in one line (FastAPI `Depends`).
- Scene: browser + phone → API server box that opens into stacked layers (router, middleware gates, controller, service, repository) → Postgres cylinder; request packet "GET /orders/42" goes down, "200 + JSON" packet climbs back.
- Links: CN "type a URL" and HTTP basics; OS processes/threads (server workers).

### L2 `http-methods-idempotency` — HTTP methods, safe vs idempotent · must
- Concept: each method promises a meaning; idempotency is what makes retries safe.
- Answers: #10, #12, #7, #27, #34, #36.
- Steps: 1 CRUD ↔ POST/GET/PUT-PATCH/DELETE. 2 GET vs POST (read vs create; body; cacheable). 3 PUT (replace) vs PATCH (partial) vs POST (create). 4 Safe = no state change (GET, HEAD, OPTIONS). 5 Idempotent = same effect on repeat (safe + PUT, DELETE; not POST/PATCH). 6 The timeout problem: client retries a POST → double order. 7 Fix: Idempotency-Key header; server stores key → saved response. 8 Recap table of methods × safe × idempotent.
- Scene: client fires 3 identical requests through a lightning "timeout" link; POST adds 3 rows to a DB table, PUT keeps 1 row; then a key-store box beside the server returns the saved response for the duplicates.
- Links: CN HTTP basics; DBMS unique constraint/transactions (key store).

### L3 `status-codes-errors` — Status codes and error responses · must
- Concept: the status code tells the client what happened; the error body tells it what to do.
- Answers: #2, #4, #35.
- Steps: 1 Five classes 1xx–5xx. 2 Success: 200, 201 (+Location), 204. 3 Redirect/cache: 301, 304 (one line). 4 Client errors: 400, 404, 405, 409, 422, 429. 5 401 (who are you?) vs 403 (I know you, no). 6 Server errors: 500, 502, 503, 504. 7 One error shape for all endpoints: problem+json (type, title, status, detail, instance). 8 Never leak stack traces; log with a request id.
- Scene: packets leave the server colored by class (green/blue/amber/red); auth gate rejects "no badge" with 401 and "badge, wrong role" with 403; a JSON error card pops out.
- Links: CN HTTP basics.

### L4 `json-validation` — JSON, content types and input validation · imp
- Concept: the backend never trusts input: it parses, validates, and only then acts.
- Answers: #18, #24, #28, #26, #35 (400 vs 422).
- Steps: 1 Serialization: object ↔ JSON (why JSON beat XML). 2 Content-Type says what I send; Accept says what I want (415/406). 3 Validate at the edge with a schema (Pydantic / Joi/Zod). 4 Malformed JSON → 400; valid JSON but wrong values → 422. 5 Return field-level error details. 6 Response models: send only allowed fields (no password hash). 7 File uploads: multipart/form-data, size limits, store file in object storage, keep URL in DB.
- Scene: JSON parcel arrives at a validator gate (schema stencil); bad parcel bounced with 422 field list; good parcel becomes a typed object → service; upload parcel diverted to an object-storage bucket.
- Links: CN HTTP headers; security domain (injection) in one line.

### L5 `rest-principles` — What makes an API RESTful · must
- Concept: REST = resources + uniform HTTP interface + stateless requests.
- Answers: #1, #6, #8, #29, #5 (vs HTTP).
- Steps: 1 REST is a style, HTTP is the protocol. 2 Resources are nouns with URLs (`/users/7`). 3 Uniform interface: same verbs on every resource. 4 Client–server separation. 5 Stateless: each request carries all it needs (token), no server memory of the client. 6 Why stateless scales: any replica can answer behind a load balancer; session data goes to a shared store. 7 Cacheable + layered (one line each). 8 HATEOAS in one line (rarely used in practice).
- Scene: load balancer → 3 identical API replicas; each request carries a token tag; a replica is removed and traffic flows on; shared Redis box holds session data.
- Links: CN cookies/sessions/tokens, CN load balancer.

### L6 `rest-api-design` — Designing REST endpoints · must
- Concept: a good API is predictable: plural nouns, clear params, versioned, documented.
- Answers: #3, #9, #16, #23, #25, #39, #40.
- Steps: 1 Naming: plural nouns, no verbs (`/orders`, not `/getOrders`). 2 Nesting one level (`/users/7/orders`). 3 Path param = which resource; query param = how to filter/shape. 4 Breaking vs non-breaking changes. 5 Versioning: URL `/v1` (most common) vs header. 6 Deprecate, don't break: run v1 and v2 side by side. 7 OpenAPI contract → auto docs (FastAPI `/docs`). 8 Worked example: design a library API (books, loans, return).
- Scene: an endpoint "menu board" on the server; old mobile app talks to the v1 door, new app to v2; an OpenAPI scroll prints a docs page.
- Links: none needed.

### L7 `pagination-filtering` — Pagination, filtering and sorting · must
- Concept: never return everything: return a page, and let the client narrow and order it.
- Answers: #11, #13.
- Steps: 1 Why: 1M rows kill latency and memory. 2 Offset/limit: simple, page numbers. 3 Offset's cost: DB still walks skipped rows; inserts shift pages (duplicates/misses). 4 Cursor (`?after=<last id>`): stable and fast on an index. 5 Response shape: items + next cursor/link (+ total only if cheap). 6 Filters and sort as query params (`?status=paid&sort=-created_at`). 7 Guardrails: max page size, whitelist sortable fields.
- Scene: DB table with 1M rows; offset arrow scans and skips rows slowly, a new row drops in and shifts the page; cursor bookmark jumps straight to id 120; a funnel of query params narrows the stream.
- Links: DBMS indexing (cursor uses the index), DBMS query basics.

### L8 `api-styles` — REST vs GraphQL vs gRPC (vs SOAP) · must
- Concept: same goal, different contracts; pick by client and traffic.
- Answers: #5, #19, #30, #1.
- Steps: 1 REST: many resource URLs, JSON, HTTP caching. 2 Over-/under-fetching problem. 3 GraphQL: one endpoint, client picks fields; caching harder, N+1 risk. 4 gRPC: Protocol Buffers over HTTP/2, generated code, internal service calls, streaming. 5 SOAP: XML envelope + WSDL, strict, legacy enterprise/banking. 6 Decision table: public API → REST; varied UI data → GraphQL; internal high-throughput → gRPC. 7 Real systems mix them.
- Scene: one backend with four doors: REST (several URL doors, CDN cache in front), GraphQL (single door, client hands a field list), gRPC (binary tube between two internal services), SOAP (XML envelope to a legacy bank box).
- Links: CN HTTP/TCP basics.

### L9 `async-realtime-webhooks` — When the answer isn't instant: 202, polling, SSE, WebSockets, webhooks · must
- Concept: if work is slow or data changes later, choose how the client learns the result.
- Answers: #14, #20, #21, #42.
- Steps: 1 Sync request–response and its timeout limit. 2 Long job → 202 Accepted + job id + status URL; work goes to a queue/worker. 3 Short polling `GET /jobs/{id}` (simple, wasteful). 4 Long polling: server holds the request until data or timeout. 5 SSE: one-way server→client stream; how LLM APIs stream tokens. 6 WebSockets: two-way persistent channel (chat, live collaboration). 7 Webhooks: server→server POST on an event; verify signature, return 2xx fast, dedupe by event id, expect retries. 8 Decision table: one-way push → SSE; two-way → WebSocket; partner system → webhook; rare updates → poll.
- Scene: client uploads "transcribe call" → API returns 202 ticket → job drops into a queue → worker → status store; then side-by-side lanes: many short-poll arrows, one held long-poll arrow, SSE one-way stream of tokens from a model box, WebSocket two-way pipe, webhook arrow from a payment provider to the server with a signature seal.
- Links: CN WebSockets basics, TCP; OS blocking threads; queue/worker lesson in the async/messaging domain.
- Optional split if the lead wants 10 lessons: L9a `async-jobs-202` and L9b `realtime-webhooks`.

Cross-domain notes for the lead: CORS (7 lists) belongs in security; if nobody covers it, add one step to L4. HTTP caching (8 lists) belongs in caching; L3 keeps only "304 = use your cache".

## 4. Skip / one-line list
- HATEOAS deep dive: in 5 lists but rarely used in real APIs; one line in L5.
- REST vs AJAX (2), URI vs URL (2), Swagger vs OpenAPI (2): one line each at most (Swagger = tooling, OpenAPI = spec).
- Payload in GET/DELETE (1), DELETE vs TRUNCATE (Turing, a DB question): skip.
- Framework trivia: Express default port, scaffolding/Yeoman, Pug/template engines, Spring/JAX-RS annotations: skip; teach concepts, name the FastAPI/Express equivalent in one line.
- SOAP internals (WSDL, WS-*): compare only, in L8.
- GraphQL schema/resolvers/subscriptions, protobuf syntax, gRPC streaming types: one line each in L8.
- Senior distributed-systems questions in S18 (RPC pitfalls, fallacies of distributed computing, partition reconciliation): too deep for fresher; skip.
- Client vs server-side rendering (S12, S18): frontend topic; skip.
- HTTP/2/3 internals, TLS: CN course.
- Auth, rate limiting, queues, microservices, caching strategies, async programming: other domains.

## 5. Key facts with sources
1. Idempotency is about the effect on server state, not the response: safe methods, PUT and DELETE are idempotent; POST and PATCH are not guaranteed; a repeated DELETE may return 200 then 404 and is still idempotent. — MDN, Glossary: Idempotent.
2. 401 = request lacks valid authentication credentials, sent with a `WWW-Authenticate` header; 403 = credentials are valid but permission is missing, and re-authenticating makes no difference. 422 = syntax and content type are fine but the server cannot process the instructions (semantic error). FastAPI's generated OpenAPI lists a "422 Validation Error" response. — MDN 401, 403, 422; FastAPI docs (additional-responses).
3. 202 Accepted is non-committal: HTTP has no way to send the outcome later, so the API must give a status/monitor URL (or callback). — MDN 202.
4. Standard error body: RFC 9457 "Problem Details for HTTP APIs" obsoletes RFC 7807 (roadmap.sh still names 7807); media type `application/problem+json`; members `type`, `status`, `title`, `detail`, `instance`. — RFC 9457.
5. SSE: server responds with `text/event-stream`; one-way (client cannot send events back); browser reconnects automatically; without HTTP/2 the limit is 6 connections per browser per domain. LLM APIs stream tokens with SSE (`"stream": true`). — MDN Using server-sent events; Claude API streaming docs.
6. Real-world idempotency keys and webhooks (Stripe): POST accepts an `Idempotency-Key` header; retries with the same key return the saved first response (including 500s); keys are removed after at least 24 h; sending keys on GET/DELETE has no effect. Webhook receivers must verify the `Stripe-Signature` header (HMAC SHA-256 over the raw body), return 2xx quickly before heavy work, expect duplicates (track event IDs) and no ordering; live-mode retries run up to 3 days with exponential backoff. — Stripe docs (idempotent_requests, webhooks).
