# Lesson 24 `monolith-vs-microservices`: Monolith vs Microservices, API Gateway and Service Discovery (research note)

Base: R3 (`notes/research/R3-scale-design.md`) lessons L9 + L10 and rows #14 (monolith vs microservices, 10 of 24 lists), #20 (API gateway, 7), #21 (reverse proxy / gateway vs LB, 7), #23 (service discovery, 6), #30 (sync vs async, 5; taught in lesson 22), #38 (distributed transactions / saga / 2PC, 4; one line), #18 (circuit breaker, 8; lesson 25, one line). R3 key fact 9 (Fowler MonolithFirst).
Fresh sources opened on 2026-12-30.

## 1. Sources opened (fresh)

Interview lists:

| # | Source | URL | What it gave |
|---|---|---|---|
| Q1 | DataCamp: Microservices interview questions (R3 S22) | https://www.datacamp.com/blog/microservices-interview-questions | Q2 monolith vs microservices; Q3 benefits (independent scaling and deploys, tech choice, isolated failures); Q4 downsides (complexity, debugging, distributed data, network latency and failures); Q5 how services communicate (REST, gRPC, brokers); Q6 API gateway (routing, auth, rate limiting, aggregation); Q8/Q11 service discovery (registry, lookup, load balancing); Q21 data consistency (eventual consistency: sagas, outbox; 2PC complex); Q30 service size (one business capability, one team); Q32 breaking up a monolith gradually, only for real pain; Q14 circuit breaker (lesson 25) |
| Q2 | Unstop backend (R3 S18) | https://unstop.com/blog/backend-interview-questions | Q24 monolithic vs microservices; Q32 what are microservices and why; Q50 monolith vs microservices vs serverless; Q61 API gateways (single entry point; auth, rate limiting, load balancing, aggregation; Kong, Apigee, AWS API Gateway, nginx); Q62 circuit breaking; Q65 sagas (compensating actions; choreography vs orchestration) |
| Q3 | roadmap.sh backend (R3 S7) | https://roadmap.sh/questions/backend | "What are microservices, and how would you decompose a monolith into microservices?" (find logical boundaries, separate data, extract incrementally); "Discuss the benefits and drawbacks of microservice architectures"; "How would you secure inter-service communication?" (private network, TLS, API gateway for incoming traffic) |

Reference articles, patterns and docs:

| # | Source | URL |
|---|---|---|
| D1 | Martin Fowler & James Lewis: Microservices | https://martinfowler.com/articles/microservices.html |
| D2 | Martin Fowler: MonolithFirst | https://martinfowler.com/bliki/MonolithFirst.html |
| D3 | microservices.io: API Gateway / Backends for Frontends | https://microservices.io/patterns/apigateway.html |
| D4 | microservices.io: Client-side service discovery | https://microservices.io/patterns/client-side-discovery.html |
| D5 | microservices.io: Server-side service discovery | https://microservices.io/patterns/server-side-discovery.html |
| D6 | microservices.io: Service registry | https://microservices.io/patterns/service-registry.html |
| D7 | microservices.io: Database per service | https://microservices.io/patterns/data/database-per-service.html |
| D8 | microservices.io: Decompose by business capability | https://microservices.io/patterns/decomposition/decompose-by-business-capability.html |
| D9 | Kubernetes: Service | https://kubernetes.io/docs/concepts/services-networking/service/ |
| D10 | Kubernetes: DNS for Services and Pods | https://kubernetes.io/docs/concepts/services-networking/dns-pod-service/ |
| D11 | Amazon API Gateway: What is API Gateway | https://docs.aws.amazon.com/apigateway/latest/developerguide/welcome.html |
| D12 | Kong Gateway overview | https://developer.konghq.com/gateway/ |

## 2. Ranked questions

| Rank | Question | R3 count | Fresh check | Tag |
|---|---|---|---|---|
| 1 | Monolith vs microservices; benefits and drawbacks; when to use | #14: 10 of 24 (S4,5,7,8,12,16,17,18,19,22) | Q1 (Q2–Q4), Q2 (Q24, Q32, Q50), Q3 | must |
| 2 | What is an API gateway, why use it? | #20: 7 (S1,2,12,17,18,19,22) | Q1 (Q6), Q2 (Q61) | imp |
| 3 | API gateway vs load balancer vs reverse proxy | #21: 7 (S1,4,7,12,17,18,19) | Q2 (Q20, Q61), D12 | imp |
| 4 | Service discovery; client-side vs server-side | #23: 6 (S4,12,16,17,19,22) | Q1 (Q8, Q11) | imp |
| 5 | How do services communicate (sync vs async)? | #30: 5 (S1,5,8,12,22) | Q1 (Q5, Q7) | imp (lesson 22 owns async) |
| 6 | Data consistency across services / saga / 2PC | #38: 4 (S8,16,18,22) | Q1 (Q21), Q2 (Q65) | aware (one line) |
| 7 | How do you decompose a monolith / size a service? | inside #14 | Q1 (Q30, Q32), Q3 | imp |
| 8 | Circuit breaker | #18: 8 | Q1 (Q14), Q2 (Q62) | lesson 25 (one line) |

## 3. Facts (each with its source)

Monolith and microservices
1. Monolith: "a monolithic application built as a single unit"; "Change cycles are tied together"; "Scaling requires scaling of the entire application rather than parts of it that require greater resource" (D1).
2. Microservices: "an approach to developing a single application as a suite of small services"; services are used as components because "services are independently deployable"; "organized around business capability"; "Microservices prefer letting each service manage its own database"; "Remote calls are more expensive than in-process calls"; applications must "tolerate the failure of services" (D1).
3. Business capability = "something that a business does in order to generate value"; online store examples: product catalog, inventory, order, delivery management; benefits: stable architecture, cross-functional autonomous teams, cohesive and loosely coupled services (D8). Size a service by one business capability and one owning team (Q1 Q30).
4. Database per service: keep each service's data "private to that service and accessible only via its API"; drawbacks: transactions spanning services "not straightforward", joining data across databases "challenging"; fixes: saga, API composition, CQRS views (D7).
5. Consistency across services: eventual consistency with sagas or the outbox pattern; 2PC is complex and scales poorly (Q1 Q21). A saga is a sequence of local transactions, each with a compensating action (Q2 Q65).

When to choose
6. "you shouldn't start a new project with microservices"; "Almost all the successful microservice stories have started with a monolith that got too big and was broken up"; the "microservice premium" (cost of managing a suite of services) slows a team; even experienced architects "have great difficulty getting boundaries right at the beginning"; design the monolith "paying attention to modularity" (D2).
7. Break up a monolith only for real pain points, gradually (Q1 Q32); find logical boundaries, separate the data, extract service by service (Q3).

API gateway
8. "Implement an API gateway that is the single entry point for all clients"; requests are routed to a service or fanned out to several; it may verify authorization; Backends for Frontends = one gateway per kind of client; drawbacks: another component to develop, deploy and manage, and an extra network hop (D3).
9. "An API gateway is a reverse proxy that lets you manage, configure, and route requests to your APIs"; plugins for authentication and rate limiting; load balancing across upstream services with health checks (D12).
10. Amazon API Gateway handles "traffic management, authorization and access control, monitoring, and API version management" and acts as a "front door" for backend services (D11).
11. Gateway features listed in interview answers: routing, authentication, rate limiting, load balancing, response aggregation; examples Kong, Apigee, AWS API Gateway, nginx (Q2 Q61, Q1 Q6).

Service discovery
12. Instances are "a dynamically changing set of ephemeral service instances"; containers get dynamic IPs; autoscaling changes the count (D4). Kubernetes: "Pods are ephemeral"; the set of Pods can be different a moment later (D9).
13. Service registry: "a database of services, their instances and their locations"; instances register on startup and deregister on shutdown; the registry may call a health check API; Eureka, Zookeeper, Consul, etcd; Kubernetes and AWS ELB have an implicit registry (D6).
14. Client-side discovery: the client queries the registry and load-balances itself (Netflix Eureka + Ribbon); fewer hops, but couples the client to the registry and needs logic per language (D4). Server-side discovery: the client calls a router/load balancer at a well-known location that queries the registry; AWS ELB; Kubernetes runs a proxy on each host; simpler clients, more hops (D5).
15. Kubernetes Service: "a method for exposing a network application that is running as one or more Pods"; Services get DNS names `my-svc.my-namespace.svc.cluster-domain.example`; "You can contact Services with consistent DNS names instead of IP addresses"; queries without a namespace stay in the Pod's namespace (D9, D10).

## 4. Practical notes (real projects)

- Start: one FastAPI/Django app with clear modules (users, menu, orders, payments), each owning its tables; extract the module with the real pain (orders at dinner time) first.
- Inside Kubernetes the order service calls `http://payments:8000/charge`; no IPs in config.
- Gateway at the edge (Kong, nginx, AWS API Gateway): routes `/orders` and `/users`, checks the JWT, rate limits; services behind it trust its identity header on the private network.
- Sync call when the answer is needed now (check payment), event when not (OrderPlaced → email), lesson 22.

## 5. Skip / one line

- Circuit breaker, timeouts, retries: lesson 25 (one line).
- Saga choreography vs orchestration, 2PC, CQRS, event sourcing: one line (saga) or skip.
- Service mesh, sidecars, Istio, BFF details, gRPC internals, serverless: skip (BFF at most in an answer).
- Rate-limit algorithms: lesson 26.
