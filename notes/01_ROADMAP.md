# Backend Visual Guide: roadmap

Built from 5 research reports (Dec 2026) in `notes/research/`: 107 interview-question lists, roadmaps and company pages were opened and every question was counted by how many lists ask it. Lessons follow that ranking. Topics that are rarely asked got one line or were skipped (see each report's "Skip" section). Topics owned by the CN, OS and DBMS courses are linked, not re-taught.

| Report | Domain | Sources counted |
|---|---|---|
| R1 | Backend & API fundamentals | 18 question lists |
| R2 | Auth, security, reliability, operations | 23 question lists |
| R3 | Scalability & system design (fresher level) | 24 lists and roadmaps |
| R4 | Data engineering | 27 lists, tool lists and roadmaps |
| R5 | AI engineering | 15 lists and repos |

## Lessons

Status on 2026-12-30: 51 live, 0 built and waiting for review, 0 not started.

| # | Lesson | Priority | Research | Notes | Status |
|---|---|---|---|---|---|
| **1** | **Backend & API Foundations** | | | | |
| 01 | What a Backend Is: the Life of a Request | must | R1 L1 | example lesson | ✅ Live (22 questions) |
| 02 | HTTP Methods, Safe and Idempotent | must | R1 L2 | owns idempotency keys | ✅ Live (21 questions) |
| 03 | Status Codes and Error Responses | must | R1 L3 | | ✅ Live (22 questions) |
| 04 | JSON, Content Types and Input Validation | imp | R1 L4 | | ✅ Live (20 questions) |
| 05 | What Makes an API RESTful | must | R1 L5 | owns statelessness | ✅ Live (19 questions) |
| 06 | Designing REST Endpoints and Versioning | must | R1 L6 | | ✅ Live (24 questions) |
| 07 | Pagination, Filtering and Sorting | must | R1 L7 | | ✅ Live (21 questions) |
| 08 | REST vs GraphQL vs gRPC vs SOAP | must | R1 L8 | | ✅ Live (22 questions) |
| 09 | Real-Time Updates: Polling, SSE, WebSockets and Webhooks | must | R1 L9 | 202 + job status moved to 22 | ✅ Live (22 questions) |
| **2** | **Authentication & Security** | | | | |
| 10 | Authentication vs Authorization | must | R2 L1 | hashing, RBAC, MFA one line | ✅ Live (21 questions) |
| 11 | Staying Logged In: Sessions vs Tokens | must | R2 L2 | | ✅ Live (18 questions) |
| 12 | JWT, Access Tokens and Refresh Tokens | imp | R2 L3 | JWT is signed, not encrypted | ✅ Live (20 questions) |
| 13 | OAuth 2.0, OpenID Connect and SSO | imp | R2 L4 | | ✅ Live (21 questions) |
| 14 | Injection Attacks: SQL Injection and XSS | must | R2 L5 | | ✅ Live (19 questions) |
| 15 | CSRF and CORS | imp | R2 L6 | | ✅ Live (23 questions) |
| **3** | **Scaling the Backend** | | | | |
| 16 | Scaling Out: Stateless Servers and Load Balancers | must | R3 L1 | | ✅ Live (22 questions) |
| 17 | Caching: Serve Hot Reads from Memory | must | R3 L2 | | ✅ Live (19 questions) |
| 18 | Stale Caches: Write Strategies, Eviction and Invalidation | must | R3 L3 | | ✅ Live (18 questions) |
| 19 | Connection Pools and the N+1 Query Problem | imp | R3 L4 | | ✅ Live (18 questions) |
| 20 | Scaling the Database: Replicas and Sharding | must | R3 L5 | CAP links to DBMS | ✅ Live (19 questions) |
| 21 | Optimistic vs Pessimistic Locking | imp | R3 L6 | | ✅ Live (19 questions) |
| **4** | **Async & Distributed Systems** | | | | |
| 22 | Message Queues and Background Workers | must | R3 L7 + R1 L9 (202) | | ✅ Live (22 questions) |
| 23 | At-Least-Once Delivery, Idempotent Consumers and DLQs | imp | R3 L8 | | ✅ Live (22 questions) |
| 24 | Monolith vs Microservices, API Gateway and Service Discovery | must | R3 L9 + L10 | | ✅ Live (23 questions) |
| 25 | When Calls Fail: Timeouts, Retries and Circuit Breakers | must | R2 L8 | | ✅ Live (23 questions) |
| 26 | Rate Limiting (and Designing a Rate Limiter) | must | R2 L7 + R3 L12 | | ✅ Live (22 questions) |
| 27 | Design Walk-Through: a URL Shortener | must | R3 L11 | | ✅ Live (19 questions) |
| **5** | **Production Readiness** | | | | |
| 28 | Observability: Logs, Metrics, Traces and Health Checks | must | R2 L9 | | ✅ Live (24 questions) |
| 29 | Testing Backends: Unit, Integration and End-to-End | must | R2 L10 | | ✅ Live (22 questions) |
| 30 | Config, Secrets and Docker Containers | must | R2 L11 (part 1) | | ✅ Live (24 questions) |
| 31 | CI/CD and Safe Deployments | must | R2 L11 (part 2) | K8s one step | ✅ Live (23 questions) |
| **6** | **Data Engineering** | | | | |
| 32 | Data Pipelines: ETL vs ELT, Batch vs Stream | must | R4 L1 | | ✅ Live (23 questions) |
| 33 | Data Warehouse vs Data Lake vs Lakehouse | must | R4 L2 | | ✅ Live (20 questions) |
| 34 | Facts, Dimensions, Star Schema and SCD | must | R4 L3 | | ✅ Live (20 questions) |
| 35 | Row vs Columnar Formats and Partitioning | imp | R4 L4 | | ✅ Live (18 questions) |
| 36 | How Spark Runs a Job | must | R4 L5 | Hadoop one step | ✅ Live (19 questions) |
| 37 | Spark Shuffle and Data Skew | must | R4 L6 | | ✅ Live (24 questions) |
| 38 | Kafka: Topics, Partitions, Offsets and Consumer Groups | must | R4 L7 | | ✅ Live (25 questions) |
| 39 | Orchestration with Airflow: DAGs, Retries and Backfills | must | R4 L8 | | ✅ Live (25 questions) |
| 40 | Incremental Loads, CDC and Idempotent Re-Runs | must | R4 L9 | | ✅ Live (24 questions) |
| 41 | Data Quality Checks and Schema Evolution | must | R4 L10 | | ✅ Live (22 questions) |
| 42 | Design Walk-Through: a Data Pipeline | must | R4 L11 | | ✅ Live (21 questions) |
| **7** | **AI Engineering** | | | | |
| 43 | What an LLM Does: Tokens, Context Window, Temperature | must | R5 L1 | | ✅ Live (22 questions) |
| 44 | Calling an LLM API from Your Backend | must | R5 L2 | | ✅ Live (21 questions) |
| 45 | Prompts and Structured Output | must | R5 L3 | | ✅ Live (20 questions) |
| 46 | Embeddings and Vector Search | must | R5 L4 | | ✅ Live (19 questions) |
| 47 | RAG End to End | must | R5 L5 | | ✅ Live (18 questions) |
| 48 | Hallucinations and Evaluating LLM Apps | must | R5 L6 | | ✅ Live (20 questions) |
| 49 | Tool Calling, Agents and MCP | must | R5 L7 | | ✅ Live (23 questions) |
| 50 | Guardrails and Prompt Injection | must | R5 L8 | | ✅ Live (21 questions) |
| 51 | Prompting vs RAG vs Fine-Tuning, and Serving Models | must | R5 L9 | | ✅ Live (21 questions) |
