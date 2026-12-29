# R3: Scalability and system design fundamentals (fresher / junior)

## 1. Sources opened

Counted sources (S1–S24). Base for counts = 24. Tags: must ≥10 (≥40%), imp 5–9 (20–40%), aware ≤4 (<20%). S3, S6 and S14 list only design problems. S22–S24 are topic lists (microservices, Kafka, Redis), so they only add counts on their own topic.

| # | Title | URL | Type | Qs |
|---|---|---|---|---|
| S1 | roadmap.sh: Top 30 System Design Interview Questions | https://roadmap.sh/questions/system-design | Q-list | 30 |
| S2 | DataCamp: System Design Interview Questions | https://www.datacamp.com/blog/system-design-interview-questions | Q-list | 41 |
| S3 | GfG: Most Commonly Asked System Design Problems | https://www.geeksforgeeks.org/system-design/most-commonly-asked-system-design-interview-problems-questions/ | Q-list (problems) | 29 |
| S4 | donnemartin/system-design-primer | https://github.com/donnemartin/system-design-primer | primer/roadmap | 17 topics + 8 problems |
| S5 | Internshala: Top 42 System Design Qs | https://internshala.com/blog/system-design-interview-questions-and-answers/ | Q-list | 42 |
| S6 | NareshIT: Top 20 System Design Problems (1–5 "for freshers") | https://nareshit.com/blogs/top-20-system-design-interview-problems | Q-list (problems) | 20 |
| S7 | roadmap.sh: 50 Backend Developer Questions | https://roadmap.sh/questions/backend | Q-list | 50 |
| S8 | arialdomartini/Back-End-Developer-Interview-Questions | https://github.com/arialdomartini/Back-End-Developer-Interview-Questions | GitHub Q-list | 44 (relevant sections) |
| S9 | DesignGurus: What questions are asked in a SD interview | https://www.designgurus.io/answers/detail/what-questions-are-asked-in-a-system-design-interview | prep page | ~8 + concepts |
| S10 | Coursera: System Design Interview Questions | https://www.coursera.org/articles/system-design-interview-questions | Q-list | 10 |
| S11 | Hello Interview: Core Concepts | https://www.hellointerview.com/learn/system-design/in-a-hurry/core-concepts | guide | 9 concepts |
| S12 | GfG: Top HLD + LLD Interview Qs | https://www.geeksforgeeks.org/top-10-system-design-interview-questions-and-answers/ | Q-list | 102 (52 HLD) |
| S13 | Hirist: System Design Qs (freshers/experienced/company) | https://www.hirist.com/blog/top-30-system-design-interview-questions-and-answers/ | Q-list + company | 22 + 80 |
| S14 | Educative: Top System Design Questions | https://www.educative.io/blog/top-10-system-design-interview-questions | Q-list (problems) | 30 |
| S15 | dev.to: 20 backend interview questions (practitioner) | https://dev.to/dexter10x/i-will-never-walk-into-a-backend-interview-without-solving-these-20-questions-4mep | practitioner list | 20 |
| S16 | Final Round AI: Backend Developer Qs | https://www.finalroundai.com/blog/backend-developer-interview-questions | Q-list | 92 |
| S17 | ashishps1/awesome-system-design-resources | https://github.com/ashishps1/awesome-system-design-resources | GitHub roadmap | 56 concepts + 45 problems |
| S18 | Unstop: Backend Interview Qs (fresher / experienced) | https://unstop.com/blog/backend-interview-questions | Q-list | 75 |
| S19 | Lets-Code: System Design Roadmap for Freshers 2026 | https://www.lets-code.co.in/blogs/system-design-roadmap-for-freshers-2026/ | fresher roadmap | ~40 topics |
| S20 | Masai School: System design basics for freshers | https://www.masaischool.com/blog/system-design-basics-for-freshers/ | fresher guide | 5 blocks + 7 steps |
| S21 | dev.to (Fahim ul Haq): SD interview, junior vs senior | https://dev.to/fahimulhaq/guide-to-ace-the-system-design-interview-junior-vs-senior-engineers-1den | guide | n/a |
| S22 | DataCamp: Microservices Interview Qs | https://www.datacamp.com/blog/microservices-interview-questions | Q-list (topic) | 40 |
| S23 | DataCamp: Kafka Interview Qs (has a "for Data Engineers" part) | https://www.datacamp.com/blog/kafka-interview-questions | Q-list (topic) | 20 |
| S24 | OneUptime: Redis Interview Qs for Backend Devs | https://oneuptime.com/blog/post/2026-03-31-redis-interview-questions-backend-developers/view | Q-list (topic) | 9 |

Docs opened (used for facts only, not counted): D1 Redis key eviction https://redis.io/docs/latest/develop/reference/eviction/ · D2 AWS "How ELB works" https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/how-elastic-load-balancing-works.html · D3 AWS SQS at-least-once https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html · D4 Confluent delivery semantics https://docs.confluent.io/kafka/design/delivery-semantics.html · D5 Kafka intro https://kafka.apache.org/intro · D6 RabbitMQ AMQP concepts https://www.rabbitmq.com/tutorials/amqp-concepts · D7 Django QuerySet API https://docs.djangoproject.com/en/stable/ref/models/querysets/ · D8 HikariCP About Pool Sizing https://github.com/brettwooldridge/HikariCP/wiki/About-Pool-Sizing · D9 Fowler MonolithFirst https://martinfowler.com/bliki/MonolithFirst.html · D10 Wikipedia Consistent hashing https://en.wikipedia.org/wiki/Consistent_hashing · D11 MDN 429 https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429 · D12 RFC 9110 §15.4.2 https://www.rfc-editor.org/rfc/rfc9110.html

Could not open: InterviewBit SD questions (403, both URLs) · Naukri Code360 SD questions (403) · Medium javarevisited top-30 (403) · roadmap.sh/system-design roadmap (nodes not readable, JS-rendered) · developer-roadmap GitHub content folder (404) · kafka.apache.org/documentation#semantics (redirect page only).

## 2. Ranked questions

| Rank | Question (normalized) | Count | Sources | Tag |
|---|---|---|---|---|
| 1 | What is caching, where do you put a cache (Redis, distributed cache)? | 20 | S1,2,4,5,6,7,9,10,11,12,13,14,15,16,17,18,19,20,21,24 | must |
| 2 | Design a rate limiter / what is rate limiting | 17 | S1,2,3,5,6,7,10,12,13,14,15,16,17,18,19,21,22 | must |
| 3 | Message queues: why and how (Kafka, RabbitMQ) | 15 | S1,3,4,5,7,9,12,14,15,16,17,18,19,20,23 | must |
| 4 | Sharding / partitioning: what, when, how | 14 | S1,2,4,5,9,10,11,12,13,16,17,18,19,20 | must |
| 5 | Design a news feed (Twitter/Instagram) | 14 | S1,2,3,4,5,6,9,13,14,16,17,18,19,20 | must |
| 6 | Horizontal vs vertical scaling | 13 | S1,4,5,7,8,9,10,12,13,16,17,18,19 | must |
| 7 | Replication / read replicas / replication lag | 13 | S1,2,4,5,7,9,12,16,17,18,19,20,21 | must |
| 8 | Design a URL shortener | 13 | S1,2,3,4,6,9,13,14,16,17,19,20,21 | must |
| 9 | CAP theorem (DBMS owns it) | 13 | S1,4,5,7,9,11,12,13,17,18,19,20,22 | must |
| 10 | CDN (CN owns the network view) | 12 | S1,3,4,5,9,12,13,14,16,17,19,20 | must |
| 11 | SQL vs NoSQL (DBMS owns it) | 12 | S1,4,5,7,9,10,12,13,16,17,18,19 | must |
| 12 | Load balancer: what, why, algorithms | 11 | S1,4,5,7,9,12,13,17,18,19,20 | must |
| 13 | Strong vs eventual consistency | 11 | S1,4,5,7,9,12,13,16,18,19,22 | must |
| 14 | Monolith vs microservices | 10 | S4,5,7,8,12,16,17,18,19,22 | must |
| 15 | Design a chat system (WhatsApp) | 10 | S1,2,3,6,9,13,14,16,17,20 | must (mid-level) |
| 16 | Cache strategies: cache-aside / write-through / write-back | 8 | S4,5,12,13,16,17,19,24 | imp |
| 17 | Background jobs / long-running tasks / task queues | 8 | S2,3,4,7,15,16,18,19 | imp |
| 18 | Circuit breaker / retries / timeouts / fault tolerance | 8 | S2,5,12,16,17,18,19,22 | imp |
| 19 | Design a notification system | 8 | S1,2,3,6,13,16,17,20 | imp |
| 20 | API gateway | 7 | S1,2,12,17,18,19,22 | imp |
| 21 | Reverse proxy | 7 | S1,4,7,12,17,18,19 | imp |
| 22 | Idempotency (APIs and consumers) | 7 | S5,7,15,16,17,18,19 | imp |
| 23 | Service discovery | 6 | S4,12,16,17,19,22 | imp |
| 24 | Event-driven architecture | 6 | S12,13,16,17,18,22 | imp |
| 25 | High availability / SPOF / failover | 6 | S4,5,7,12,17,20 | imp |
| 26 | Latency, throughput, availability | 6 | S4,9,12,13,17,19 | imp |
| 27 | App ↔ DB: connection pooling (3: S7,16,18) + N+1/ORM (3: S8,15,18) + "DB is the bottleneck" (S2) | 6 | S2,7,8,15,16,18 | imp |
| 28 | Cache eviction (LRU/LFU) and TTL | 5 | S7,12,15,17,24 | imp |
| 29 | Redis use cases / Redis vs Memcached | 5 | S9,15,18,19,24 | imp |
| 30 | Sync vs async communication | 5 | S1,5,8,12,22 | imp |
| 31 | Optimistic vs pessimistic locking / double booking | 5 | S7,12,15,16,18 | imp |
| 32 | Stateless vs stateful / session state behind an LB / sticky sessions | 4 | S5,7,12,22 | aware |
| 33 | Cache invalidation | 4 | S4,12,13,15 | aware |
| 34 | Cache stampede / thundering herd | 4 | S1,11,15,24 | aware |
| 35 | Consistent hashing | 4 | S1,11,12,17 | aware |
| 36 | Distributed lock | 4 | S1,14,15,17 | aware |
| 37 | Kafka vs RabbitMQ | 4 | S1,12,15,23 | aware |
| 38 | Distributed transactions / saga / 2PC | 4 | S8,16,18,22 | aware |
| 39 | How to approach a design question (framework) | 4 | S9,19,20,21 | aware (but this is what freshers are judged on) |
| 40 | Scale to millions of users / 10x traffic spike | 4 | S2,4,7,16 | aware |
| 41 | Queue vs pub/sub | 3 | S8,14,17 | aware |
| 42 | Auto-scaling | 3 | S2,12,20 | aware |
| 43 | Back-of-envelope estimation | 3 | S4,11,20 | aware |
| 44 | Leader election | 3 | S12,13,18 | aware |
| 45 | Dead-letter queue / poison messages | 2 | S5,15 | aware |
| 46 | Delivery semantics / Kafka offset commit | 2 | S15,23 | aware |
| 47 | Message ordering | 2 | S15,23 | aware |
| 48 | L4 vs L7 load balancing | 1 | S4 (+D2) | aware |
| 49 | LB health checks | 1 | S12 (+D2) | aware |

What freshers get: S9 says system design is "rarely asked of freshers", and that when it is, the questions are simplified. S19 says freshers "usually get easier questions": TinyURL, parking lot, rate limiter, elevator, a basic Instagram feed. S21 says juniors "can stick to basic concepts", may rely on "boilerplate solutions", and need only "identify where a trade-off exists". So the course should teach the building blocks, their trade-offs and one framework for answering, not depth.

## 3. Proposed lessons (10 concept lessons + 2 walk-throughs, foundations first)

### L1 `scale-out-load-balancing`: Scaling out: stateless servers behind a load balancer (must)
- **Concept:** to grow, run many identical copies of the app. That works only if the copies keep no state, with a load balancer handing out the requests.
- **Answers:** #6, #12, #32, #25, #21, #42, #48, #49
- **Outline:** 1 One server maxes out (CPU and response time climb). 2 Vertical: a bigger box; simple, but has a ceiling and is a SPOF. 3 Horizontal: N copies. 4 The state trap: a session in RAM means the next request lands on another server and the user is logged out. Fix: put sessions in Redis or use tokens, so servers are stateless. 5 LB algorithms: round robin, least connections, IP hash. 6 Health checks: a dead server is taken out and comes back when healthy. 7 L4 (IP:port) vs L7 (URL, headers, so `/api` and `/static` can go to different pools). Reverse proxy (nginx) in front of FastAPI/Node: TLS termination, static files. 8 Sticky sessions (and why stateless is better), the LB as a SPOF (pair or managed LB), auto-scaling, one line each.
- **Scene:** clients → one server glowing red → splits into 3 servers behind an LB box. Request dots fan out round-robin. A server turns grey (health check fails) and dots skip it. A session token moves from a server into a Redis box.
- **Links:** CN (load balancer network view, cookies/sessions/tokens), OS (processes/threads).

### L2 `caching-cache-aside`: Caching: serve hot reads from memory (must)
- **Concept:** keep a copy of often-read data in a fast store (Redis) so most reads skip the database. Cache-aside is the default pattern.
- **Answers:** #1, #10 (backend view), #29
- **Outline:** 1 The cost: every read hits the DB. 2 Cache layers: browser → CDN → app cache (Redis) → DB. What belongs where (static files on the CDN, link CN). 3 Cache-aside read: check the cache; on a miss read the DB, then fill the cache. 4 Hit rate: why a small hot set gives big wins. 5 Key design (`user:42`) and TTL as a safety net. 6 What not to cache (per-user data that changes often, money balances). 7 Redis beyond caching: sessions, rate-limit counters, leaderboards (one line each); Redis vs Memcached in one line. 8 Recap. Data/AI note: cache costly computed results (for example an LLM or embedding call result for the same input).
- **Scene:** server → Redis → DB. A green dot returns fast from Redis (hit). A red dot goes on to the DB, comes back and drops a copy into Redis (miss then fill). A hit/miss counter ticks.
- **Links:** CN (CDN/caching network view), OS (memory vs disk).

### L3 `cache-writes-invalidation`: When cached data goes stale: write strategies, eviction, invalidation, stampede (must: these sub-questions together appear in 11 sources)
- **Concept:** a cache is a copy, and copies go stale or fill up. Each strategy trades freshness, speed and safety.
- **Answers:** #16, #28, #33, #34
- **Outline:** 1 The stale-read bug: the user edits their email but the old one is still served. 2 Invalidate on write: update the DB, then delete the key. 3 Write-through: write the cache and the DB together (slow write, fresh reads). 4 Write-back (write-behind): write the cache now and the DB later (fast, but data is lost if the cache dies). 5 Full memory leads to eviction: LRU vs LFU, with `allkeys-lru` as a sane default. 6 TTL plus jitter. 7 Stampede: a hot key expires and 1,000 requests hit the DB at once. Fixes: one rebuilder (lock/single-flight), staggered TTLs. 8 Recap table: strategy → consistency → speed → risk.
- **Scene:** a write dot goes to the DB while a stale copy glows orange in Redis and is then deleted. A Redis box fills up and the least recently used key fades out. A clock hits zero and a burst of dots floods the DB; with a lock, only one dot goes and the rest wait.
- **Links:** DBMS (consistency), OS (LRU page replacement: same idea).

### L4 `db-connections-n-plus-1`: Talking to the database: connection pool and the N+1 problem (imp)
- **Concept:** every database round trip costs time, so reuse connections (a pool) and cut the number of queries (fix N+1).
- **Answers:** #27
- **Outline:** 1 Opening a DB connection is slow (TCP plus auth handshake). 2 Pool: keep N connections open; borrow and return. 3 Pool size: bigger is not faster (HikariCP); requests queue when the pool is full. 4 Leak or exhaustion: a connection not returned leads to timeouts. 5 ORM: objects instead of SQL, which hides the queries. 6 N+1: 1 query for 50 posts plus 50 queries for their authors. 7 Fix: eager loading or a join (Django `select_related`/`prefetch_related`, SQLAlchemy `selectinload`, Prisma `include`), which brings it down to 1–2 queries. 8 Habit: log the query count and slow queries.
- **Scene:** server ↔ a "pool" tray of 5 pipe connections ↔ DB. Requests grab a pipe and return it; a 6th request waits. Then the N+1 view: one big dot, then 50 small dots in a stream, collapsing into 2 dots after the fix.
- **Links:** DBMS (joins, indexing), CN (TCP handshake), OS (threads).

### L5 `scaling-the-database`: Scaling the database: read replicas, lag and sharding (must)
- **Concept:** when one database can't keep up, copy it for reads (replicas) and split it for writes and size (shards). The app must route queries and live with stale reads.
- **Answers:** #7, #4, #13, #35, #9 (one line)
- **Outline:** 1 The usual order: cache first, then replicas, then shards. 2 Primary takes writes, replicas take reads; the app or ORM routes them. 3 Async replication means lag. 4 Read-your-writes bug: the user saves, refreshes and sees the old value. Fix: read from the primary after a write. 5 Strong vs eventual per feature (balance vs like count); CAP in one line, link DBMS. 6 Sharding: shard key → shard (`user_id % N`), hot shards, cross-shard queries are costly. 7 Adding a shard with `% N` moves almost every key; a consistent-hashing ring moves only about 1/N (awareness level). 8 Failover: promote a replica (one line).
- **Scene:** server → primary DB (writes in red) → arrows to 2 replica DBs (reads in blue). A write dot reaches the replica late (lag timer) and a reader gets an old value. Then the DB splits into 3 shard boxes on a ring; a 4th node joins and only a slice of keys moves.
- **Links:** DBMS (replication, sharding, CAP), do not re-teach.

### L6 `concurrency-locking`: Two requests, one row: optimistic vs pessimistic locking (imp)
- **Concept:** concurrent requests that read, check and then write the same data can overwrite each other (double booking). Lock first, or check a version when writing.
- **Answers:** #31, #36
- **Outline:** 1 Two users book the last seat at the same moment. 2 The interleaving: both read "1 left" and both write (lost update). 3 Pessimistic: `SELECT … FOR UPDATE`; the second request waits. 4 Optimistic: a `version` column, `UPDATE … WHERE id=? AND version=?`; 0 rows updated means retry or return 409. 5 Which one: high contention → pessimistic, low → optimistic. 6 Often simplest: an atomic `UPDATE seats SET left=left-1 WHERE left>0`, or a unique constraint. 7 Many servers and a non-DB resource: a distributed lock (Redis `SET NX` with expiry), awareness only. 8 Recap.
- **Scene:** two clients → two servers → one DB row "seat 12A". Two dots race. In the pessimistic run a padlock appears and one dot waits. In the optimistic run the row shows v1→v2 and the late dot bounces back with 409.
- **Links:** OS (race conditions, mutex), DBMS (locking, MVCC, isolation levels).

### L7 `queues-background-workers`: Message queues and background workers (must)
- **Concept:** move slow work out of the request: the API puts a job on a queue and returns at once, and workers process jobs at their own pace.
- **Answers:** #3, #17, #30, #41, #37, #24 (pub/sub part)
- **Outline:** 1 A slow request (email, PDF, LLM call, ETL step) blocks the user. 2 Producer → queue → worker. The API returns `202` plus a job id. 3 Gains: fast responses, spikes are buffered, workers scale separately, failed jobs can be retried. 4 Queue (each message goes to one worker) vs pub/sub (every subscriber gets a copy) leads to event-driven systems. 5 RabbitMQ (broker, message deleted on ack) vs Kafka (log kept after reading, partitions, consumer offsets, replay; the data-engineering choice). 6 Stack tools: Celery/RQ/arq (Python), BullMQ (Node), SQS. 7 Telling the user it's done: polling a status endpoint, a webhook, or WebSocket push. 8 Back-pressure (one line) and a recap.
- **Scene:** client → API → a queue tube of message blocks → 3 worker boxes pulling blocks → DB/email. The API sends a "202" bubble back at once. Then pub/sub: one event "OrderPlaced" fans out to email, inventory and analytics boxes.
- **Links:** OS (IPC, producer-consumer), CN (WebSockets basic).

### L8 `reliable-message-processing`: At-least-once delivery, idempotent consumers and dead-letter queues (imp)
- **Concept:** queues redeliver messages when a worker fails, so a message can arrive twice. Make consumers idempotent and set aside messages that keep failing.
- **Answers:** #22 (consumer side), #45, #46, #47
- **Outline:** 1 A worker crashes before ack, so the message is redelivered. 2 At-most-once vs at-least-once vs exactly-once; Kafka defaults to at-least-once. 3 Duplicates hurt: double charge, double email. 4 Idempotent consumer: a processed-ids table with a unique constraint, or upsert by key. 5 Retries with exponential backoff. 6 A poison message fails N times and goes to the DLQ, to inspect and replay. 7 Ordering is kept only within a Kafka partition (key by `order_id`). 8 Recap. Data note: pipeline re-runs must be idempotent too.
- **Scene:** queue → worker. The worker explodes mid-job, the block slides back into the queue and arrives again. A "seen ids" ledger rejects the duplicate with a tick. A red block bounces 3 times and drops into a "DLQ" bin.
- **Links:** DBMS (unique constraints, transactions).

### L9 `monolith-vs-microservices`: Monolith vs microservices and their price (must)
- **Concept:** microservices split one app into independently deployable services. You gain team and scale independence and pay with network calls, partial failures and spread-out data.
- **Answers:** #14, #30, #24, #18, #38 (one line)
- **Outline:** 1 Monolith: one codebase, one deploy, one DB. Fine to start with ("Monolith First"). 2 Pain at size: one change redeploys everything, the whole app scales as one, teams collide. 3 Microservices: one service per business area, each with its own DB. 4 How they talk: sync REST/gRPC vs async events. 5 The price: network latency and failures, cascading slowness. 6 Survive it: timeouts, retries with backoff, circuit breaker (closed/open/half-open). 7 Data across services: no shared transaction, so eventual consistency; saga in one line. 8 Interview answer: when each fits, plus the modular monolith middle ground.
- **Scene:** one big box "App + DB" cracks into 4 small service boxes, each with a mini DB. Request lines link them. One service turns red, calls pile up behind it, then a breaker icon flips open and calls fail fast.
- **Links:** OS (containers, link only).

### L10 `gateway-discovery`: API gateway and service discovery (imp)
- **Concept:** once there are many services, clients need one front door (the gateway), and services need a live address book to find each other (discovery).
- **Answers:** #20, #23, #21 (gateway vs LB vs reverse proxy)
- **Outline:** 1 The problem: a mobile app calling 8 services directly. 2 Gateway as the single entry: routing by path. 3 Cross-cutting jobs in one place: auth check, rate limiting, request logging, response aggregation. 4 Gateway vs load balancer vs reverse proxy (a common confusion; a table). 5 Service IPs change (containers restart and scale), so hard-coded addresses break. 6 Service registry: services register and send heartbeats; callers look them up (Consul/Eureka/Kubernetes DNS). 7 Client-side vs server-side discovery (one line). 8 Recap and the gateway as a SPOF.
- **Scene:** client → a gateway box → paths fan out to the user, order and payment services. A registry "phonebook" box: services blink in and out with heartbeats, and the gateway reads the new address before routing.
- **Links:** CN (DNS, proxy).

### L11 `design-url-shortener`: Walk-through: design a URL shortener (must)
- **Concept:** how to answer a fresher design question: requirements → estimate → API → data → high-level design → scale → trade-offs, reusing L1–L7.
- **Answers:** #8, #39, #43, #40
- **Outline:** 1 Clarify: shorten and redirect, custom alias?, expiry?, read-heavy. 2 Rough numbers (writes/day, reads ≫ writes, storage). 3 API: `POST /shorten`, `GET /{code}`. 4 Short code: base62 of an ID counter vs a hash plus collision check. 5 Data: `code → long_url` key-value table, index on code. 6 Redirect 301 vs 302 (301 is cacheable, which hurts click counts). 7 Scale: cache hot codes (L2), stateless servers behind an LB (L1), read replicas (L5); click analytics through a queue (L7). 8 Trade-offs recap.
- **Scene:** a browser sends a long URL → LB → app → DB, and gets back a short "abc12" tag. Then the redirect path: browser → LB → app → Redis hit → 302 bubble → the destination site. A click event drops into a queue → analytics worker.

### L12 `design-rate-limiter`: Walk-through: design a rate limiter (must; check overlap with the API-domain agent)
- **Concept:** cap requests per user per time window with shared counters, so one client can't overload the API.
- **Answers:** #2
- **Outline:** 1 Why: abuse, cost, fairness. AI note: upstream LLM APIs rate-limit you too. 2 Where: gateway or middleware. 3 Key: user id, API key or IP. 4 Fixed window counter (simple, with a burst at the edge). 5 Sliding window and token bucket (allows controlled bursts). 6 Shared counter in Redis (`INCR` + `EXPIRE`) so every server sees the same count (L1 statelessness). 7 Response: `429 Too Many Requests` plus `Retry-After`. 8 Trade-offs: accuracy vs memory, what to do if Redis is down (fail open vs fail closed).
- **Scene:** many client dots → gateway → a Redis counter box per user that fills like a bucket. Once full, dots bounce back with "429"; tokens drip back in over time.
- **If the API domain already teaches rate-limit algorithms,** swap L12 for "Design a news feed" (fan-out on write vs read, cache, queue).

**Walk-through note:** 1–2 are worth it. Fresher sources name URL shortener and rate limiter first (S6, S19), and S20's worked example is a URL shortener. They are small enough for a fresher and reuse almost every lesson above. Chat (10) and news feed (14) are mostly mid-level (S14 rates the feed "Hard" and chat "Medium"), so give them one line each: chat = WebSockets + message store + presence + queue; feed = fan-out on write vs on read + cache.

## 4. Skip or one-line list
- **SQL vs NoSQL, CAP theory, ACID vs BASE, replication/sharding internals:** the DBMS course owns them; L5 only links.
- **CDN internals, DNS, L4/L7 networking, TCP/UDP, OSI:** the CN course owns them; L1/L2 take only the backend decision.
- **Race-condition theory, mutex/semaphore:** the OS course owns them; L6 links.
- **Thread-per-request vs async event loop:** 1 source (S18 Q25). It belongs to the runtime/framework domain. If no one owns it, it gets one step in L1.
- **Webhooks, pagination, API versioning, REST idempotency keys, auth/SSO:** API and security domains (overlap flag: idempotency appears here only on the consumer side).
- **Consensus (Raft/Paxos), gossip, leader election, ZooKeeper, Bloom filters, CQRS/event sourcing, 2PC detail, service mesh, geo-replication, multi-region:** counts ≤4 and senior-level (S21: juniors "stick to basic concepts").
- **Kafka internals (ISR, log compaction, zero-copy, KRaft):** S23 depth for specialists. Partitions + consumer groups/offsets + retention is enough.
- **Distributed lock implementation (Redlock) and lock-service design:** awareness, one step in L6.
- **Refresh-ahead caching:** S4 only, one line in L3 at most.
- **Big designs (YouTube, Uber, Google Docs, Maps, payments, autocomplete, crawler):** mid/senior (S14 tiers Medium/Hard).
- **Parking lot, elevator, vending machine, tic-tac-toe:** low-level OOP design, not backend scaling; they belong to an OOP/LLD track if one exists.
- **Estimation math, latency-number tables:** one step in L11, not a lesson (S11: Numbers to Know; S4 appendix).
- **Logging, monitoring, tracing, correlation IDs, blue-green deploys:** observability/devops domain.

## 5. Key facts with sources
1. **L4 vs L7:** L4 "look[s] at info at the transport layer", L7 "at the application layer"; L4 needs less time and compute but is less flexible (S4). An AWS ALB's default routing is round robin. An NLB uses a flow hash and keeps each TCP connection on one target for its life. The LB routes only to healthy targets and resumes a target once it is healthy again (D2).
2. **Write strategies:** write-through is "a slow overall operation" for writes but later reads are fast. Write-behind: "There could be data loss if the cache goes down prior to its contents hitting the data store" (S4).
3. **Redis eviction:** `maxmemory` 0 (no limit) is the default on 64-bit systems. `noeviction` returns errors on writes when memory is full. `allkeys-lru` is "a good default option". Redis LRU and LFU are approximated by sampling, not exact (D1). The part of the page read does not state which policy is the default, so do not claim one.
4. **Consistency:** eventual means "Data is replicated asynchronously" and strong means "replicated synchronously". "The more read slaves… greater replication lag" (S4).
5. **Consistent hashing:** "only n/m keys need to be remapped on average", vs "nearly all keys" with modulo. Virtual nodes even out spacing (D10). Hello Interview: you "rarely need to explain how consistent hashing works unless specifically asked" (S11), so keep it at awareness level.
6. **Delivery:** Kafka "by default… guarantees at-least-once delivery". Committing the offset after processing means a crash causes reprocessing, so use idempotent updates (D4). Ordering holds per partition, and events are "not deleted after consumption" (D5). RabbitMQ: "If a consumer dies without sending an acknowledgement, the broker will redeliver it" (D6). SQS: "Design your applications to be idempotent" (D3).
7. **N+1 fix:** `select_related` uses a SQL join ("same database query"); `prefetch_related` adds "one extra batch query", which reduces the Pizza example "to just two queries" (D7).
8. **Pool size:** HikariCP: `connections = ((core_count * 2) + effective_spindle_count)`; "Once the number of threads exceeds the number of CPU cores, you're going slower" (D8).
9. **Microservices:** "you shouldn't start a new project with microservices" and "Almost all the successful microservice stories have started with a monolith" (D9).
10. **Rate limit and redirect:** 429 = too many requests, and a `Retry-After` header "may be included" (D11). "A 301 response is heuristically cacheable" (RFC 9110 §15.4.2, D12). §15.4.3 (302) has no such sentence. The inference that a URL shortener uses 302 to keep counting clicks is ours, not the RFC's.
