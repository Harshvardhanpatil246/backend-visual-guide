# Lesson 28 `observability`: Logs, Metrics, Traces and Health Checks (research note)

Base: R2 (`notes/research/R2-auth-security-ops.md`) lesson L9 and rows #1 (how do you log and monitor a backend, 11 of 23 lists: the top question in R2), #26 (distributed tracing / correlation IDs, 3), #28 (health checks, 3), plus SLI/SLO awareness.
Related: lesson 1 (middleware), 16 (load balancer health checks), 25 (timeouts), 31 (Kubernetes, rollouts), 44 (LLM calls).
Fresh sources opened on 2026-12-30.

## 1. Sources opened (fresh)

Interview lists:

| # | Source | URL | What it gave |
|---|---|---|---|
| Q1 | roadmap.sh backend questions (R2 #1) | https://roadmap.sh/questions/backend | "How do you instrument and monitor the performance of backend applications?" (APM: New Relic, AppDynamics, Dynatrace); "What are correlation IDs, and how can they be used for tracing requests across services?"; debugging tools |
| Q2 | roadmap.sh DevOps questions (R2 #11) | https://roadmap.sh/questions/devops | "What is continuous monitoring?"; "How would you monitor the health of a Kubernetes cluster?" (Prometheus + Grafana, EFK/ELK, Alertmanager); "What is Prometheus?"; "Describe how you would implement logging for a distributed system" (consistent structure, central store such as ELK, unique request IDs) |
| Q3 | hackajob backend questions 2025 (R2 #3) | https://hackajob.com/talent/technical-assessment/backend-developer-interview-questions-preparation-guide-for-2025 | "How do you debug slow performance in a production backend system?" (logs, distributed traces, dashboards; Grafana, Prometheus, Datadog, OpenTelemetry); "How do you ensure your services are observable?" (structured logs; latency, error rate, throughput; alerts); "What would you do if a production service suddenly started throwing 500s?" (logs, recent deployments, health checks, roll back); "How do you log or monitor AI-driven features?" |
| Q4 | Final Round AI backend questions (R2 #4) | https://www.finalroundai.com/blog/backend-developer-interview-questions | Q12 "How do you handle error logging and monitoring in your applications?" (centralized logging: ELK, Splunk; Prometheus + Grafana alerting); Q61 "How would you design a distributed logging system?" (Filebeat → Logstash → Elasticsearch, retention, access control) |
| Q5 | GeeksforGeeks microservices questions (R2 #14) | https://www.geeksforgeeks.org/system-design/microservices-interview-questions/ | Q25 "What is Distributed Tracing?" (Zipkin, Jaeger, OpenTelemetry); Q29 "How do you monitor microservices effectively?" (health, metrics, logs, traces; Actuator, Prometheus, Grafana, ELK) |
| Q6 | Indeed India backend questions (R2 #5) | https://in.indeed.com/career-advice/interviewing/backend-developer-interview-questions | "What are some metrics with which we can measure system performance?" (latency, availability, throughput) |

Official docs and practical guides:

| # | Source | URL |
|---|---|---|
| D1 | Google SRE book: Monitoring Distributed Systems | https://sre.google/sre-book/monitoring-distributed-systems/ |
| D2 | Google SRE book: Service Level Objectives | https://sre.google/sre-book/service-level-objectives/ |
| D3 | Prometheus: Metric types | https://prometheus.io/docs/concepts/metric_types/ |
| D4 | OpenTelemetry: Traces | https://opentelemetry.io/docs/concepts/signals/traces/ |
| D5 | OpenTelemetry: Context propagation | https://opentelemetry.io/docs/concepts/context-propagation/ |
| D6 | OpenTelemetry: Python zero-code instrumentation | https://opentelemetry.io/docs/zero-code/python/ |
| D7 | Kubernetes: Liveness, readiness and startup probes | https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/ |
| D8 | structlog: Getting started; Context variables | https://www.structlog.org/en/stable/getting-started.html , https://www.structlog.org/en/stable/contextvars.html |
| D9 | FastAPI: Middleware | https://fastapi.tiangolo.com/tutorial/middleware/ |

## 2. Ranked questions

| Rank | Question | Base count | Fresh check | Tag |
|---|---|---|---|---|
| 1 | How do you log and monitor a backend (make it observable)? | R2 #1: 11 of 23 (1,3,4,5,9,10,11,12,13,14,16) | 6 (Q1–Q6) | must |
| 2 | Correlation IDs / distributed tracing across services | R2 #26: 3 (1,9,14) | 3 (Q1, Q2 request IDs, Q5) | imp |
| 3 | Debug production: 500s or slow performance | inside #1 | 2 (Q3 ×2, Q1 debugging) | imp |
| 4 | Logging for a distributed system (central logs) | inside #1 | 2 (Q2, Q4) | imp |
| 5 | Which metrics measure system performance? | inside #1 | 2 (Q3, Q6) | imp |
| 6 | Health checks (liveness vs readiness) | R2 #28: 3 (11,13,16) | 2 (Q2, Q3) | aware |
| 7 | What is Prometheus? | inside #1 | 1 (Q2) | aware |
| 8 | SLI / SLO / SLA | R2 L9 outline | D2 | aware (one step part) |
| 9 | Monitoring AI features (LLM calls) | — | 1 (Q3) | aware (one line) |

## 3. Facts (each with its source)

Monitoring and the golden signals
1. Monitoring is "Collecting, processing, aggregating, and displaying real-time quantitative data about a system" (D1).
2. The four golden signals: latency (time to serve a request; track successful and failed requests separately), traffic (demand, e.g. requests per second), errors (rate of failing requests), saturation (how full the most constrained resource is). "If you can only measure four metrics … focus on these four" (D1).
3. Averages hide slow tails; record latency in buckets (histograms) so the distribution and tail (for example the 99th percentile) are visible (D1). For latency SLIs, a high percentile "such as the 99th or 99.9th, shows you a plausible worst-case value" (D2).
4. Monitoring answers "what's broken, and why?"; page mainly on symptoms; causes help debugging; "Every page should be actionable"; every page should warrant urgency (D1).

Metric types (Prometheus)
5. Counter: "can only increase or be reset to zero on restart"; do not use it for values that can decrease (D3).
6. Gauge: a single value that "can arbitrarily go up and down" (memory in use, concurrent requests) (D3).
7. Histogram: counts observations such as request durations in configurable buckets, plus a sum and count; quantiles via `histogram_quantile()` (D3). Summary: quantiles over a sliding window (D3).
8. Prometheus collects metrics, stores them in a time-series database, and supports querying and alerting; commonly paired with Grafana dashboards and Alertmanager (Q2).

SLI / SLO / SLA
9. SLI: "a carefully defined quantitative measure of some aspect of the level of service"; SLO: "a target value or range of values for a service level that is measured by an SLI"; SLA: a contract "that includes consequences of meeting (or missing) the SLOs" (D2). Examples: request latency, error rate (fraction of all requests), availability (D2). Error budget: the rate at which SLOs can be missed (D2).

Logs
10. Logging for distributed systems: a consistent structure, logs centralized (ELK, Splunk), unique request IDs to trace requests across services (Q2, Q4). Structured logs are part of being observable (Q3).
11. structlog: `log = structlog.get_logger()`; `structlog.configure(processors=[structlog.processors.JSONRenderer()])`; in middleware, `structlog.contextvars.clear_contextvars()` then `bind_contextvars(request_id=...)`; the `merge_contextvars` processor adds the bound values to every log line (D8).
12. FastAPI middleware runs code before the path operation and after the response is created (`@app.middleware("http")`, `await call_next(request)`) (D9).

Traces
13. A span is a unit of work with a name, parent span id (empty for the root span), start and end timestamps, attributes and a span context that holds the trace id (D4). A trace gives "the big picture of what happens when a request is made" (D4).
14. Context propagation lets signals be correlated across services; OpenTelemetry uses W3C Trace Context by default; the `traceparent` header holds version, trace id, parent id and flags, e.g. `00-a0892f3577b34da6a3ce929d0e0e4736-f03067aa0ba902b7-01` (D5).
15. OpenTelemetry SDKs can add the trace id and span id to log records, so logs can be viewed in the context of their trace (D5).
16. Zero-code Python: `pip install opentelemetry-distro opentelemetry-exporter-otlp`, `opentelemetry-bootstrap -a install`, then `opentelemetry-instrument python myapp.py`, configured with `OTEL_SERVICE_NAME`, `OTEL_TRACES_EXPORTER` etc.; it patches popular libraries at runtime (D6).
17. Distributed tracing tools named on interview lists: Zipkin, Jaeger, OpenTelemetry (Q5).

Health checks
18. Liveness probes "determine when to restart a container"; they can catch a deadlock; they must indicate truly unrecoverable failure, and badly designed ones can cause cascading failures (D7).
19. Readiness probes "determine when a container is ready to accept traffic"; on failure the Pod's IP is removed from the Service's endpoints (no traffic); they run for the whole lifecycle (D7). When an app depends on back-end services, the liveness probe passes when the app itself is healthy and the readiness probe additionally checks the required back-end services (D7).
20. Startup probes hold off liveness and readiness probes until the app has started (slow starters) (D7).

Debugging production
21. 500s in production: start with logs, recent deployments and health checks; consider rolling back (Q3). Slow performance: logs, distributed traces and dashboards to find the bottleneck (Q3).

## 4. Practical notes (real projects)

- FastAPI: a middleware reads `X-Request-ID` (or makes a UUID), binds it with structlog contextvars, and every log line carries it; the response echoes it so support can quote it.
- Expose `/metrics` (Prometheus client or OpenTelemetry metrics); dashboard per service with the four golden signals; latency as p95/p99 histograms.
- Alerts in Alertmanager or the cloud monitor on error rate and p99 against the SLO, not on CPU alone.
- Run the app with OpenTelemetry auto-instrumentation and export to Jaeger / Tempo / a vendor; the same trace id appears in logs.
- `/health` returns 200 if the process can answer; `/ready` checks the DB (and other hard dependencies) and returns 503 when not ready; Kubernetes probes point at them.
- AI features: log and measure LLM call latency, errors, token counts and cost per request; respect privacy in prompt logging (Q3; lesson 44).

## 5. Skip / one line

- Log shippers and stack internals (Filebeat, Logstash, Fluentd), Elasticsearch indexing, retention tiers: name ELK only.
- PromQL, recording rules, Alertmanager routing, exemplars: skip.
- Summary vs histogram trade-offs, label cardinality: skip.
- APM vendors (New Relic, Datadog, Dynatrace): name only.
- Error budgets policy, burn-rate alerts: one line at most.
- eBPF, profiling, continuous profiling: skip.
