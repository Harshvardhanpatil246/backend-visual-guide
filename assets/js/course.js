/*
 * Course outline (from the research in notes/01_ROADMAP.md).
 * ready: true once lessons/NN-<id>/ is built and tested · q: number of questions in its bank · keys: extra search words.
 * priority: must | imp | aware. Only the lead edits this file.
 */
const COURSE = {
  intro: 'Learn the backend concepts that interviews for **backend, data and AI engineering** roles actually ask, one idea at a time. Every lesson is a step-by-step isometric animation with voice narration, the answer to say in the interview, and a question bank ranked by how often each question appears on real interview lists.',
  tracks: ['Backend engineering', 'Data engineering', 'AI engineering', 'Fresher SWE interviews'],
  modules: [
    { id: 'api-foundations', title: 'Backend & API Foundations', icon: 'server', blurb: 'What a backend does with a request, and how to design APIs that clients love.', lessons: [
      { n: 1, id: 'backend-request-lifecycle', title: 'What a Backend Is: the Life of a Request', priority: 'must', ready: true, q: 22, keys: 'frontend backend client server middleware router handler mvc layered architecture endpoint api' },
      { n: 2, id: 'http-methods-idempotency', title: 'HTTP Methods, Safe and Idempotent', priority: 'must', ready: true, q: 21, keys: 'get post put patch delete crud idempotency key retry' },
      { n: 3, id: 'status-codes-errors', title: 'Status Codes and Error Responses', priority: 'must', ready: true, q: 22, keys: '200 201 204 400 401 403 404 409 422 429 500 503 problem details error handling' },
      { n: 4, id: 'json-validation', title: 'JSON, Content Types and Input Validation', priority: 'imp', ready: true, q: 20, keys: 'serialization content-type accept pydantic schema validation file upload multipart' },
      { n: 5, id: 'rest-principles', title: 'What Makes an API RESTful', priority: 'must', ready: true, q: 19, keys: 'rest constraints stateless resources uniform interface hateoas rest vs http' },
      { n: 6, id: 'rest-api-design', title: 'Designing REST Endpoints and Versioning', priority: 'must', ready: true, q: 24, keys: 'naming nouns path query params versioning openapi swagger documentation breaking change' },
      { n: 7, id: 'pagination-filtering', title: 'Pagination, Filtering and Sorting', priority: 'must', ready: true, q: 21, keys: 'offset limit cursor keyset page size sort filter' },
      { n: 8, id: 'api-styles', title: 'REST vs GraphQL vs gRPC vs SOAP', priority: 'must', ready: true, q: 22, keys: 'graphql grpc protobuf soap xml over fetching under fetching' },
      { n: 9, id: 'realtime-webhooks', title: 'Real-Time Updates: Polling, SSE, WebSockets and Webhooks', priority: 'must', ready: true, q: 22, keys: 'long polling server sent events websocket webhook push streaming' },
    ]},
    { id: 'auth-security', title: 'Authentication & Security', icon: 'shield', blurb: 'Who is calling, what they may do, and the attacks every backend must stop.', lessons: [
      { n: 10, id: 'authn-vs-authz', title: 'Authentication vs Authorization', priority: 'must', ready: true, q: 21, keys: 'authn authz password hashing bcrypt salt rbac roles permissions mfa' },
      { n: 11, id: 'sessions-vs-tokens', title: 'Staying Logged In: Sessions vs Tokens', priority: 'must', ready: true, q: 18, keys: 'session cookie token stateless stateful bearer' },
      { n: 12, id: 'jwt-access-refresh', title: 'JWT, Access Tokens and Refresh Tokens', priority: 'imp', ready: true, q: 20, keys: 'json web token header payload signature expiry refresh revoke' },
      { n: 13, id: 'oauth-oidc-sso', title: 'OAuth 2.0, OpenID Connect and SSO', priority: 'imp', ready: true, q: 21, keys: 'oauth2 authorization code pkce openid connect single sign on google login' },
      { n: 14, id: 'injection-sqli-xss', title: 'Injection Attacks: SQL Injection and XSS', priority: 'must', ready: true, q: 19, keys: 'sql injection prepared statement parameterized xss cross site scripting owasp' },
      { n: 15, id: 'csrf-and-cors', title: 'CSRF and CORS', priority: 'imp', ready: true, q: 23, keys: 'cross site request forgery samesite cors preflight options origin' },
    ]},
    { id: 'scaling', title: 'Scaling the Backend', icon: 'layers', blurb: 'Serve more users: scale out, cache hot data and keep the database healthy.', lessons: [
      { n: 16, id: 'scale-out-load-balancing', title: 'Scaling Out: Stateless Servers and Load Balancers', priority: 'must', ready: true, q: 22, keys: 'horizontal vertical scaling load balancer round robin least connections health check sticky session' },
      { n: 17, id: 'caching-cache-aside', title: 'Caching: Serve Hot Reads from Memory', priority: 'must', ready: true, q: 19, keys: 'redis cache aside lazy loading hit miss ttl' },
      { n: 18, id: 'cache-writes-invalidation', title: 'Stale Caches: Write Strategies, Eviction and Invalidation', priority: 'must', ready: true, q: 18, keys: 'write through write back write around lru lfu eviction invalidation stampede' },
      { n: 19, id: 'db-connections-n-plus-1', title: 'Connection Pools and the N+1 Query Problem', priority: 'imp', ready: true, q: 18, keys: 'connection pool orm n+1 eager loading lazy loading' },
      { n: 20, id: 'scaling-the-database', title: 'Scaling the Database: Replicas and Sharding', priority: 'must', ready: true, q: 19, keys: 'read replica replication lag sharding partitioning consistent hashing' },
      { n: 21, id: 'concurrency-locking', title: 'Two Requests, One Row: Optimistic vs Pessimistic Locking', priority: 'imp', ready: true, q: 19, keys: 'race condition lost update version column select for update distributed lock' },
    ]},
    { id: 'distributed', title: 'Async & Distributed Systems', icon: 'pipe', blurb: 'Move slow work off the request path and keep many services working when parts fail.', lessons: [
      { n: 22, id: 'queues-background-workers', title: 'Message Queues and Background Workers', priority: 'must', ready: true, q: 22, keys: 'queue pub sub kafka rabbitmq worker 202 accepted job status async' },
      { n: 23, id: 'reliable-message-processing', title: 'At-Least-Once Delivery, Idempotent Consumers and DLQs', priority: 'imp', ready: true, q: 22, keys: 'delivery guarantees exactly once at most once dead letter queue duplicate' },
      { n: 24, id: 'monolith-vs-microservices', title: 'Monolith vs Microservices, API Gateway and Service Discovery', priority: 'must', ready: true, q: 23, keys: 'microservices monolith api gateway service discovery' },
      { n: 25, id: 'timeouts-retries-circuit-breaker', title: 'When Calls Fail: Timeouts, Retries and Circuit Breakers', priority: 'must', ready: true, q: 23, keys: 'timeout retry exponential backoff jitter circuit breaker graceful degradation' },
      { n: 26, id: 'rate-limiting', title: 'Rate Limiting (and Designing a Rate Limiter)', priority: 'must', ready: true, q: 22, keys: 'token bucket leaky bucket fixed window sliding window 429 throttling' },
      { n: 27, id: 'design-url-shortener', title: 'Design Walk-Through: a URL Shortener', priority: 'must', ready: true, q: 19, keys: 'system design tinyurl base62 hash redirect 301 302 estimation' },
    ]},
    { id: 'production', title: 'Production Readiness', icon: 'terminal', blurb: 'See what your service is doing, test it, and ship it safely.', lessons: [
      { n: 28, id: 'observability', title: 'Observability: Logs, Metrics, Traces and Health Checks', priority: 'must', ready: true, q: 24, keys: 'logging monitoring metrics tracing correlation id health check alert sli slo' },
      { n: 29, id: 'testing-backends', title: 'Testing Backends: Unit, Integration and End-to-End', priority: 'must', ready: true, q: 22, keys: 'unit test integration test e2e mock test pyramid' },
      { n: 30, id: 'config-and-containers', title: 'Config, Secrets and Docker Containers', priority: 'must', ready: true, q: 24, keys: 'environment variables twelve factor secrets docker image container dockerfile' },
      { n: 31, id: 'cicd-deployments', title: 'CI/CD and Safe Deployments', priority: 'must', ready: true, q: 23, keys: 'continuous integration delivery deployment pipeline blue green canary rollback kubernetes' },
    ]},
    { id: 'data-eng', title: 'Data Engineering', icon: 'db', blurb: 'Move, store and process data at scale: pipelines, warehouses, Spark, Kafka and orchestration.', lessons: [
      { n: 32, id: 'data-pipeline-basics', title: 'Data Pipelines: ETL vs ELT, Batch vs Stream', priority: 'must', ready: true, q: 23, keys: 'etl elt extract transform load batch streaming pipeline' },
      { n: 33, id: 'warehouse-lake-lakehouse', title: 'Data Warehouse vs Data Lake vs Lakehouse', priority: 'must', ready: true, q: 20, keys: 'warehouse lake lakehouse delta iceberg snowflake bigquery s3 medallion' },
      { n: 34, id: 'facts-dimensions-scd', title: 'Facts, Dimensions, Star Schema and SCD', priority: 'must', ready: true, q: 20, keys: 'fact table dimension table star schema snowflake schema slowly changing dimension scd type 2' },
      { n: 35, id: 'file-formats-partitioning', title: 'Row vs Columnar Formats and Partitioning', priority: 'imp', ready: true, q: 18, keys: 'parquet avro orc csv json columnar partition pruning bucketing' },
      { n: 36, id: 'spark-how-it-runs', title: 'How Spark Runs a Job', priority: 'must', ready: true, q: 19, keys: 'spark driver executor partition lazy evaluation transformation action dag rdd dataframe hadoop mapreduce' },
      { n: 37, id: 'spark-shuffle-skew', title: 'Spark Shuffle and Data Skew', priority: 'must', ready: true, q: 24, keys: 'narrow wide transformation shuffle skew salting broadcast join repartition coalesce' },
      { n: 38, id: 'kafka-basics', title: 'Kafka: Topics, Partitions, Offsets and Consumer Groups', priority: 'must', ready: true, q: 25, keys: 'kafka topic partition offset consumer group retention replay broker producer' },
      { n: 39, id: 'airflow-orchestration', title: 'Orchestration with Airflow: DAGs, Retries and Backfills', priority: 'must', ready: true, q: 25, keys: 'airflow dag task operator schedule catchup backfill retry orchestration' },
      { n: 40, id: 'incremental-loads-idempotency', title: 'Incremental Loads, CDC and Idempotent Re-Runs', priority: 'must', ready: true, q: 24, keys: 'incremental load full load cdc change data capture watermark upsert merge exactly once duplicates' },
      { n: 41, id: 'data-quality-schema-evolution', title: 'Data Quality Checks and Schema Evolution', priority: 'must', ready: true, q: 22, keys: 'data quality null checks duplicates validation schema change evolution contract' },
      { n: 42, id: 'design-a-data-pipeline', title: 'Design Walk-Through: a Data Pipeline', priority: 'must', ready: true, q: 21, keys: 'system design data pipeline capstone' },
    ]},
    { id: 'ai-eng', title: 'AI Engineering', icon: 'sparkle', blurb: 'Build reliable features on top of LLMs: APIs, prompts, embeddings, RAG, evaluation and agents.', lessons: [
      { n: 43, id: 'llm-basics', title: 'What an LLM Does: Tokens, Context Window, Temperature', priority: 'must', ready: true, q: 22, keys: 'llm token context window temperature top p next token transformer attention' },
      { n: 44, id: 'llm-api-backend', title: 'Calling an LLM API from Your Backend', priority: 'must', ready: true, q: 21, keys: 'llm api streaming rate limit retry cost latency caching tokens' },
      { n: 45, id: 'prompting-structured-output', title: 'Prompts and Structured Output', priority: 'must', ready: true, q: 20, keys: 'prompt engineering system prompt few shot chain of thought json schema structured output' },
      { n: 46, id: 'embeddings-vector-search', title: 'Embeddings and Vector Search', priority: 'must', ready: true, q: 19, keys: 'embedding vector database cosine similarity ann hnsw semantic search' },
      { n: 47, id: 'rag-pipeline', title: 'RAG End to End', priority: 'must', ready: true, q: 18, keys: 'retrieval augmented generation chunking retrieval rerank citations' },
      { n: 48, id: 'hallucination-evaluation', title: 'Hallucinations and Evaluating LLM Apps', priority: 'must', ready: true, q: 20, keys: 'hallucination evaluation eval set llm as judge faithfulness recall' },
      { n: 49, id: 'tool-calling-agents', title: 'Tool Calling, Agents and MCP', priority: 'must', ready: true, q: 23, keys: 'function calling tool use agent loop mcp model context protocol' },
      { n: 50, id: 'guardrails-prompt-injection', title: 'Guardrails and Prompt Injection', priority: 'must', ready: true, q: 21, keys: 'guardrails prompt injection jailbreak pii moderation least privilege' },
      { n: 51, id: 'rag-finetuning-serving', title: 'Prompting vs RAG vs Fine-Tuning, and Serving Models', priority: 'must', ready: true, q: 21, keys: 'fine tuning lora rag vs fine tuning model serving inference gpu batch online' },
    ]},
  ],
};
