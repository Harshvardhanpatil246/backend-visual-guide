# Lesson 27 `design-url-shortener`: Design Walk-Through: a URL Shortener (research note)

Base: R3 (`notes/research/R3-scale-design.md`) lesson L11 and rows #8 (design a URL shortener, 13 of 24 lists: S1,2,3,4,6,9,13,14,16,17,19,20,21), #39 (how to approach a design question, 4: S9,19,20,21), #43 (back-of-envelope estimation, 3: S4,11,20), #40 (scale to millions / 10x spike, 4: S2,4,7,16). R3 key fact 10: "A 301 response is heuristically cacheable" (RFC 9110 §15.4.2); §15.4.3 (302) has no such sentence; "use 302 to keep counting clicks" is a design inference.
Reuses: lessons 16 (load balancer, stateless), 17 (cache-aside), 20 (sharding), 22 (queues), 26 (rate limiting).
Fresh sources opened on 2026-12-30.

## 1. Sources opened (fresh)

Interview lists and design write-ups:

| # | Source | URL | What it gave |
|---|---|---|---|
| Q1 | roadmap.sh system design (R3 S1) | https://roadmap.sh/questions/system-design | "How would you design a URL shortening service (like bit.ly)?": base62 of an auto-increment ID or hashes; NoSQL store such as Cassandra; Redis for popular URLs; analytics (clicks, referrers, geolocation). Framework: clarify, state assumptions, structure, trade-offs, experience, communicate |
| Q2 | DataCamp system design (R3 S2) | https://www.datacamp.com/blog/system-design-interview-questions | "Design a URL shortener": 100M new links/month, reads ~100× writes; API server + DB + cache; base62 counter (7 chars ≈ 3.5 trillion) or random string + collision check; table code (PK), long URL, created, expires, user id; Redis for hot codes; 302 preferred when analytics matter because browsers cache 301; random codes + rate limiting if users guess codes; shard by short code at 10B links |
| Q3 | system-design-primer: Pastebin / bit.ly solution (R3 S4) | https://github.com/donnemartin/system-design-primer/blob/master/solutions/system_design/pastebin/README.md | 10M writes/month, 10:1 reads; ~4 writes/s, ~40 reads/s; MD5(ip + timestamp) → base62 → first 7 chars (62^7 values); table with `shortlink char(7)` primary key; memory cache for popular content; MapReduce over logs for hit counts; read replicas |
| Q4 | GeeksforGeeks: URL shortening service design (R3 S3/S12 family) | https://www.geeksforgeeks.org/system-design/system-design-url-shortening-service/ | requirements (alias, expiry, analytics), capacity estimate (10M/day, 100:1), API (`POST /api/v1/urls`, `GET /{shortCode}`), Redis first on redirect, click events through Kafka, expired links rejected |
| Q5 | Hello Interview: Design Bit.ly | https://www.hellointerview.com/learn/system-design/problem-breakdowns/bitly | `POST /urls`, `GET /{short_code}`; 302 over 301 (301 cached by browsers, 302 keeps control and tracking); hash + base62 with UNIQUE constraint and retries vs counter + base62 (no collisions, guessable); Redis INCR as a global counter; counter batching (blocks of 1,000 per instance); cache + CDN; split read and write services |

Docs and references:

| # | Source | URL |
|---|---|---|
| D1 | MDN: Redirections in HTTP | https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Redirections |
| D2 | MDN: 301 Moved Permanently | https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/301 |
| D3 | Twitter Snowflake (archived README) | https://github.com/twitter-archive/snowflake/tree/snowflake-2010 |
| D4 | RFC 9110 §15.4.2 (via R3 key fact 10) | https://www.rfc-editor.org/rfc/rfc9110.html |

Could not open: Twitter engineering blog "Announcing Snowflake" (HTTP 403); used the archived GitHub README instead.

## 2. Ranked questions

| Rank | Question | R3 count | Fresh check | Tag |
|---|---|---|---|---|
| 1 | Design a URL shortener (TinyURL / bit.ly) | #8: 13 of 24 | Q1, Q2, Q3, Q4, Q5 | must |
| 2 | How do you generate the short code (counter + base62 vs hash vs random)? | inside #8 | Q1, Q2, Q3, Q5 | must |
| 3 | 301 or 302 for the redirect? | inside #8 | Q2, Q5; D1, D2 | imp |
| 4 | How do you approach a system design question? | #39: 4 | Q1 | aware (but how freshers are judged) |
| 5 | Back-of-envelope estimation | #43: 3 | Q2, Q3, Q4 | aware |
| 6 | Scale to millions of users / a traffic spike | #40: 4 | Q2, Q5 | aware |

## 3. Facts and numbers (computed with Node, 2026-12-30)

Estimates (assumption from Q2: 100M new links/month, reads 100× writes; 500 bytes per record from Q4)
1. 100,000,000 / (30 × 86,400 s = 2,592,000 s) = 38.6 writes/s; × 100 = 3,858 reads/s.
2. 100M × 500 B = 50 GB/month; 600 GB/year; 3.00 TB in 5 years; 6 billion links in 5 years.
3. 62^6 = 56,800,235,584 (≈ 56.8 billion); 62^7 = 3,521,614,606,208 (≈ 3.52 trillion). At 100M/month, 62^7 lasts about 2,900 years. Q2: 7 characters ≈ 3.5 trillion codes.
4. Base62 with alphabet 0-9 a-z A-Z: 125 → "21" (2 × 62 + 1); 1,000,000,000 → "15FTGg" (6 characters).

Short-code generation
5. Counter + base62: unique, no collision checks, but sequential and guessable; codes grow with the count; a shared counter (DB sequence or Redis INCR, which is atomic) or per-server blocks of numbers (e.g., 1,000) (Q5, Q1, Q2).
6. Hash (MD5 / SHA-256) + base62 + first 7 characters: collisions possible as the space fills; fix with a UNIQUE constraint and retries (Q3, Q5). Random code + collision check (Q2).
7. Snowflake: 64-bit IDs = 41 bits time (ms, custom epoch, 69 years) + 10 bits machine id (1,024 machines) + 12 bits sequence (4,096 per ms per machine); machines "should not have to coordinate"; roughly time-sorted (D3).

Redirect
8. 301 and 308 are permanent: crawlers update the original URL; 302, 303, 307 are temporary: crawlers do not memorize the new URL (D1). A browser receiving 301 requests the URL in `Location` (D2). A 301 response is heuristically cacheable (RFC 9110 §15.4.2); 302 is not by default (R3 key fact 10).
9. Design choice: 302 when click analytics matter or links can change or expire, since cached 301s skip the server (Q2, Q5). 307/308 keep the method and body (D1); irrelevant for GET links.

Data and scale
10. Table: code (primary key), long_url, created_at, expires_at, user_id (Q2, Q3). Access pattern is a key lookup; SQL or a key-value/NoSQL store both work (Q1 Cassandra; Q5 Postgres is enough for the write rate).
11. Cache hot codes in Redis; the database sees misses (Q1, Q2, Q3, Q4). Read replicas for misses (Q3). Shard by short code at very large scale (Q2).
12. Clicks: publish events to a queue (Kafka) off the redirect path (Q4) or process logs in batch (Q3).
13. Abuse: if users guess or spam, random codes and rate limiting on creation (Q2).

## 4. Interview structure (what freshers are judged on)

Clarify requirements → estimate → API → data model → short-code generation → high-level design and redirect path → scale (cache, stateless servers, replicas/shards, queue for analytics, rate limits) → trade-offs. (Q1 framework; R3 L11 outline.)

## 5. Skip / one line

- CDN edge redirects, multi-region writes, Bloom filters for collision checks, key generation service internals: skip or one line.
- Custom domains, link previews, malware scanning: skip (one line for abuse at most).
