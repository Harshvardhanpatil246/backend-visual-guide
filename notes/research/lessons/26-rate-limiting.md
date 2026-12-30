# Lesson 26 `rate-limiting`: Rate Limiting (and Designing a Rate Limiter) (research note)

Base: R2 (`notes/research/R2-auth-security-ops.md`) lesson L7 and row Q11 (rate limiting: what, why, how; 6 of 23 lists: roadmap.sh backend, Unstop, hackajob, Final Round AI, Turing REST, DataCamp REST). R3 (`notes/research/R3-scale-design.md`) lesson L12 and row #2 (design a rate limiter / what is rate limiting; 17 of 24 lists: S1,2,3,5,6,7,10,12,13,14,15,16,17,18,19,21,22). R3 key fact 10 (429, Retry-After may be included).
Links: lesson 24 (API gateway: where limits live), lesson 25 (client side: Retry-After, backoff), lesson 17 (Redis).
Fresh sources opened on 2026-12-30.

## 1. Sources opened (fresh)

Interview lists:

| # | Source | URL | What it gave |
|---|---|---|---|
| Q1 | roadmap.sh system design (R3 S1) | https://roadmap.sh/questions/system-design | "How would you design a rate limiter?": token bucket, sliding window; usually in middleware; Redis counts across distributed servers; 429 for requests over the limit |
| Q2 | DataCamp REST API (R2 S10 / R1 S3) | https://www.datacamp.com/blog/rest-api-interview-questions | Q27 "What is rate limiting and why is it important?" (abuse, fairness; 429; `Retry-After`, `X-RateLimit-Limit`, `X-RateLimit-Remaining`); Q31 "How would you design a distributed rate limiter?" (in-memory counters fail behind a load balancer; token bucket; central Redis; Lua for atomicity); Q51 rate limits per user tier (Redis counter per user per hour, set expiry on first request, 429 + headers, in middleware) |
| Q3 | GeeksforGeeks: Rate limiting in system design (R3 S12 family) | https://www.geeksforgeeks.org/system-design/rate-limiting-in-system-design/ | The five algorithms with behaviour, pros and cons: token bucket (bursts), leaky bucket (smooths, can delay), fixed window (simple; bursts at boundaries), sliding window log (accurate; memory), sliding window counter (approximate, O(1) memory) |
| Q4 | Unstop backend (R2 S2) / Final Round AI (R2 S4) | https://unstop.com/blog/backend-interview-questions | rate limiting in the gateway (Q61); opened for lessons 22–24, re-used |

Docs and engineering posts:

| # | Source | URL |
|---|---|---|
| D1 | Stripe engineering: Scaling your API with rate limiters | https://stripe.com/blog/rate-limiters |
| D2 | Cloudflare: Counting things, a lot of different things (sliding window) | https://blog.cloudflare.com/counting-things-a-lot-of-different-things/ |
| D3 | MDN: 429 Too Many Requests | https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429 |
| D4 | MDN: Retry-After | https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After |
| D5 | Redis: INCR, "Pattern: rate limiter" | https://redis.io/docs/latest/commands/incr/ |
| D6 | NGINX: ngx_http_limit_req_module | https://nginx.org/en/docs/http/ngx_http_limit_req_module.html |
| D7 | Kong Gateway: Rate Limiting plugin | https://developer.konghq.com/plugins/rate-limiting/ |
| D8 | IETF: draft-ietf-httpapi-ratelimit-headers-12 | https://datatracker.ietf.org/doc/draft-ietf-httpapi-ratelimit-headers/ |
| D9 | Claude API: Rate limits | https://platform.claude.com/docs/en/api/rate-limits |

## 2. Ranked questions

| Rank | Question | Base count | Fresh check | Tag |
|---|---|---|---|---|
| 1 | Design a rate limiter / what is rate limiting and why | R3 #2: 17 of 24; R2 Q11: 6 of 23 | Q1, Q2 (Q27, Q31) | must |
| 2 | Which algorithms (token bucket, leaky bucket, fixed / sliding window)? | inside R3 #2 and R2 Q11 | Q1, Q3 | must |
| 3 | What status code and headers do you return? | inside R2 Q11 | Q2 (Q27); D3, D4 | imp |
| 4 | Distributed rate limiter across many servers | inside R3 #2 | Q1, Q2 (Q31); D5, D7 | imp |
| 5 | Where does it live (gateway, middleware)? | R2 L7 outline | Q1; D6, D7 | imp |
| 6 | Limits per user tier / per key | inside R2 Q11 | Q2 (Q51); D7 | aware |

## 3. Facts (each with its source)

What and why
1. Protect availability when one user causes a traffic spike or runs a misbehaving script (D1). Purpose: protect against abuse and keep usage fair (Q2); spam and DoS (Q1).
2. 429: "the client has sent too many requests in a given amount of time"; "A `Retry-After` header may be included" (D3). `Retry-After: <http-date>` or `<delay-seconds>`; used with 429, 503 and redirects (D4).
3. `X-RateLimit-Limit` / `X-RateLimit-Remaining` are conventions (Q2); Kong sends `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset` and `Retry-After` on 429 (D7). The IETF `RateLimit` / `RateLimit-Policy` headers are an Internet-Draft (version 12, November 2026), not an RFC (D8).
4. Key: client IP when unauthenticated, otherwise the consumer (user or API key); per service or per route (D7). Tiered limits keyed by user id (Q2 Q51).

Where it lives
5. Usually middleware, with Redis for counting across servers (Q1); in the gateway (Kong plugin, NGINX module) (D6, D7; lesson 24).
6. NGINX `limit_req` uses "the 'leaky bucket' method"; `limit_req_zone $binary_remote_addr zone=one:10m rate=1r/s`; `burst=5` delays excess requests until the burst is exceeded, then rejects; `nodelay` serves the burst at once; the default rejection status is 503 (`limit_req_status`) (D6).

Algorithms
7. Fixed window: counts per interval, resets when a new window begins; simple, low memory; allows bursts at window boundaries (Q3; D2 "regular traffic spikes"). A full quota just before and just after the reset ≈ 2× the limit in a short span (Q3; R2 L7 outline).
8. Sliding window log: stores a timestamp per request; accurate; memory grows with traffic (Q3; D2 "huge processing and memory requirements").
9. Sliding window counter: weight the previous window: `rate = 42 * ((60-15)/60) + 18 = 49.5` for a 50/min limit; "only two numbers per counter"; approximation; Cloudflare measured 0.003% of requests wrongly allowed or limited over 400 million requests (D2).
10. Token bucket: tokens added at a fixed rate up to capacity; each request takes one; empty = reject or delay; supports bursts (Q3). Stripe uses token bucket in Redis (D1). The Claude API uses the token bucket algorithm: "capacity is continuously replenished up to your maximum limit, rather than being reset at fixed intervals"; it returns 429 with `retry-after` (D9).
11. Leaky bucket: requests queue in a fixed-size bucket processed at a constant rate; extra requests rejected when full; smooths traffic, can add delay (Q3; D6).

Distributed limiter
12. In-memory counters fail behind a load balancer; use a central Redis store; Lua scripts prevent races (Q2 Q31). Kong: `local` policy is per node (inaccurate when scaled), `redis` policy shares counters (D7).
13. Redis rate limiter 1: key = ip + ":" + current second; `MULTI` → `INCR` + `EXPIRE` → `EXEC`; over 10 → error. Rate limiter 2 has a race (INCR without EXPIRE leaks the key), fixed with a Lua script (D5).
14. Stripe: rate limiter bugs or Redis outages should not take down the API (fail open); show clear 429 errors; dark launch new limiters; keep kill switches (D1). Stripe also uses a concurrent-requests limiter and load shedders (D1; one line at most).

## 4. Practical notes (real projects)

- FastAPI: a middleware or dependency builds the key (`rl:{user_id or ip}:{minute}`), runs `INCR` + `EXPIRE` in one Redis pipeline (transaction) or Lua, returns 429 with `Retry-After`.
- Login endpoint: a tight per-IP and per-account limit against brute force.
- Tiers: free 100/hour, pro 1,000/hour (Q2 Q51) keyed by API key.
- AI apps are rate-limited too: an LLM API returns 429 + `retry-after`; queue calls (lesson 22) and back off (lesson 25).

## 5. Skip / one line

- Concurrent-request limiters and load shedding: one line at most.
- GCRA, distributed token-bucket math, Redis cell module: skip.
- DDoS protection at the network edge: CN course.
