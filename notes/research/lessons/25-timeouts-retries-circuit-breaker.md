# Lesson 25 `timeouts-retries-circuit-breaker`: When Calls Fail (research note)

Base: R2 (`notes/research/R2-auth-security-ops.md`) lesson L8 and rows #20 (circuit breaker / fault tolerance, 4 of 23 lists), #13 (idempotency, 5 of 23), #38 (graceful degradation, 1), #39 (timeouts / retries with backoff, weak: mostly in sample answers).
Scope: idempotency keys are taught in lesson 02 (one step here links to it). Rate limiting and 429 are lesson 26. Lesson 23 links here for retry timing; lesson 24 links here for timeouts and circuit breakers.
Fresh sources opened on 2026-12-30.

## 1. Sources opened (fresh)

Interview lists:

| # | Source | URL | What it gave |
|---|---|---|---|
| Q1 | Unstop backend questions (R2 #2) | https://unstop.com/blog/backend-interview-questions | Q62 "What is circuit breaking in microservices architecture?" (blocks calls to a failing service to prevent cascading failures; closed, open, half-open; Hystrix, Resilience4j); Q48 idempotent API request (safe retries) |
| Q2 | Final Round AI backend questions (R2 #4) | https://www.finalroundai.com/blog/backend-developer-interview-questions | Q60 "How do you implement circuit breakers in distributed systems?" (closed/open/half-open on failure thresholds; fallback responses; half-open tests recovery after a timeout); Q37 idempotency; retries with exponential backoff in the answers to Q47, Q48, Q55; Q89 "circuit breakers and intelligent retries"; Q92 Retry-After headers and graceful degradation |
| Q3 | GeeksforGeeks microservices questions (R2 #14) | https://www.geeksforgeeks.org/system-design/microservices-interview-questions/ | "What is Fault Tolerance in Microservices?" (retries, circuit breakers, fallbacks); "What is the Circuit Breaker Pattern?" (three states); "What is Resilience4j?" |
| Q4 | Back-End-Developer-Interview-Questions, GitHub (R2 #8) | https://github.com/arialdomartini/Back-End-Developer-Interview-Questions | "How would you manage fault tolerance in a web application?" |
| Q5 | roadmap.sh backend questions (R2 #1) | https://roadmap.sh/questions/backend | "What strategies exist for handling idempotency in REST API design?" (idempotent methods or a client-supplied key); timeouts mentioned for DB transactions |

Official docs and practical guides:

| # | Source | URL |
|---|---|---|
| D1 | AWS Builders' Library: Timeouts, retries, and backoff with jitter (now on builder.aws.com) | https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter |
| D2 | Martin Fowler: CircuitBreaker | https://martinfowler.com/bliki/CircuitBreaker.html |
| D3 | Azure Architecture Center: Circuit Breaker pattern | https://learn.microsoft.com/en-us/azure/architecture/patterns/circuit-breaker |
| D4 | Azure Architecture Center: Retry pattern | https://learn.microsoft.com/en-us/azure/architecture/patterns/retry |
| D5 | HTTPX: Timeouts | https://www.python-httpx.org/advanced/timeouts/ |
| D6 | Tenacity docs | https://tenacity.readthedocs.io/en/latest/ |
| D7 | MDN: Retry-After | https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Retry-After |

Could not open: AWS Architecture Blog "Exponential Backoff and Jitter" (the fetched page held only site navigation). Jitter facts come from D1 and the jitter formula from D6.

## 2. Ranked questions

| Rank | Question | Base count | Fresh check | Tag |
|---|---|---|---|---|
| 1 | What is the circuit breaker pattern? Its states? How do you implement it? | R2 #20: 4 of 23 (2,4,8,14) | 3 (Q1,Q2,Q3) | imp |
| 2 | Idempotency: how do you make an API (and its retries) safe? | R2 #13: 5 of 23 (1,2,3,4,10) | 3 (Q1,Q2,Q5) | imp (taught in lesson 02; linked) |
| 3 | Fault tolerance in a web app / microservices | R2 #20 | 3 (Q3,Q4; Q1 mentions) | imp |
| 4 | Retries with exponential backoff (and jitter) | R2 #39 (in sample answers) | Q2 answers only | core (not a question heading) |
| 5 | Graceful degradation / fallbacks | R2 #38: 1 (4) | Q2 Q92, Q3 (fallbacks) | aware |
| 6 | Timeouts | R2 #39 | Q2 (connection timeouts), Q5 | core |
| 7 | Retry-After | — | Q2 Q92 | aware |

## 3. Facts (each with its source)

The problem
1. Remote calls "can fail, or hang without a response until some timeout limit is reached"; with many callers on an unresponsive supplier "you can run out of critical resources leading to cascading failures across multiple systems" (D2).
2. Blocked requests hold memory, threads and database connections; this can fail other, unrelated parts of the system that need the same resources (D3).

Timeouts
3. When many requests hold resources for a long time, the server can run out of them (D1). So every remote call needs a timeout.
4. Choosing a value: pick an acceptable false-timeout rate (for example 0.1%) and use the matching downstream latency percentile (p99.9) (D1). Too low a timeout causes extra retry traffic and can trigger an outage (D1). Azure: shorter, but long enough to succeed most of the time (D3).
5. HTTPX defaults to a 5-second timeout; it has connect, read, write and pool timeouts; `httpx.Timeout(10.0, connect=60.0)`; `timeout=None` disables it; it raises `TimeoutException` (`ConnectTimeout`, `ReadTimeout`, …) (D5).

Retries
6. Transient faults: momentary loss of connectivity, temporary unavailability, timeouts when a service is busy; usually self-correcting after a delay (D4).
7. Strategies: cancel (not transient), retry immediately (rare faults), retry after a delay, with incremental or exponential delays up to a maximum number of attempts (D4).
8. Client errors should not be retried with the same request (D1). Do not use retries for business-logic errors or long-lasting faults (D4).
9. "APIs with side effects aren't safe to retry unless they provide idempotency" (D1). A service may process a request but fail to send the response; a retry then runs it twice (D4). Fix: idempotency key (lesson 02).
10. Retries are "selfish" (they spend more of the server's time) (D1). Retrying at every layer multiplies load: three retries at each of five layers = 243x at the database (D1). "Retry at a single point in the stack" (D1); Azure: a lower layer should fail fast and let the caller decide (D4).
11. Limit retries: a token bucket (retry budget), built into the AWS SDK since 2016 (D1).
12. Log early failures as info and only the last failed attempt as an error (D4).
13. Interactive web apps: few retries with short delays, then tell the user; batch jobs: more retries with exponential delays (D4).

Backoff and jitter
14. Exponential backoff lengthens the wait after each attempt, capped at a maximum, plus a limit on the number of retries (D1).
15. Clients that back off to the same times collide again; "Jitter adds some amount of randomness to the backoff to spread the retries around in time" (D1).
16. Tenacity: `@retry` with no arguments retries forever with no wait; `stop=stop_after_attempt(n)`; `wait=wait_exponential(multiplier, min, max)`; `wait=wait_random_exponential(multiplier=1, max=60)` = "Randomly wait up to 2^x * 1 seconds … until the range reaches 60 seconds"; `retry=retry_if_exception_type(...)`; `reraise=True` (D6).
17. `Retry-After` tells the client how long to wait: with 503 (expected downtime) and 429 (rate limited); value in seconds or an HTTP date (D7). A service can return 429 or 503 with the expected delay (D3).

Circuit breaker
18. States (D2, D3): **Closed**: calls pass; failures are counted (Azure: in a time window). Past the threshold it trips to **Open**: calls fail immediately with an error, the protected call is not made, and a timer starts. After the timeout: **Half-open**: a limited number of trial calls; success closes it (counter reset), any failure re-opens it and restarts the timer.
19. Half-open protects a recovering service from a sudden flood (D3).
20. Retry vs circuit breaker: retry expects the operation to eventually succeed; a breaker prevents operations likely to fail. Combine them, but retry logic must stop when the breaker says the fault is not transient (D3).
21. Log state changes and expose the state for monitoring; operators can trip or reset manually (D2, D3). Libraries: Hystrix, Resilience4j (Q1, Q3); service meshes can do circuit breaking without app code (D3).
22. A breaker does not help if the call it wraps has a very long timeout (D3).

Fallbacks / graceful degradation
23. When the breaker is open, decide: fail the operation or use a workaround, such as queueing a credit-card authorization for later or showing stale data (D2). Azure: return default or cached responses and tell users some data is temporarily unavailable (D3).

## 4. Practical notes (real projects)

- Food-delivery checkout: the order service calls a payment provider. Timeout ~2 s (from the provider's p99), retry timeouts / 503 up to 3 times with jittered backoff, always with the same `Idempotency-Key`; on breaker open, save the order as "payment pending" and retry from a queue (lesson 22), or ask the user to try another method.
- Read paths: recommendations down → show cached "popular near you"; never block the menu page on a non-critical call.
- Python: `httpx.Client(timeout=httpx.Timeout(2.0, connect=1.0))`; `tenacity` for retries; most cloud SDKs (AWS, LLM APIs) retry with backoff already, so do not wrap them in another retry loop (D1 "single point", D4).
- LLM APIs rate-limit with 429; respect `Retry-After` and back off with jitter (lesson 44).

## 5. Skip / one line

- Bulkhead pattern, load shedding, hedged requests, deadline propagation (gRPC deadlines): skip (bulkhead was on the R2 skip list).
- Equal / decorrelated jitter formulas, token-bucket retry budget internals: skip (one line: limit total retries).
- Adaptive / ML-tuned breaker thresholds, multi-region breakers: skip.
- Hystrix vs Resilience4j comparison: name only.
