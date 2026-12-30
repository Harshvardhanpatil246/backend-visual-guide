# Lesson 42 `design-a-data-pipeline`: Design Walk-Through: a Data Pipeline (research note)

Base: R4 (`notes/research/R4-data-eng.md`) lesson L11 and rows #25 (design a data pipeline: batch, real-time, app X: 5 of 12 lists: 3, 5, 6, 10, 12) and #13 (data modeling; design a warehouse schema for app X: 7 of 12: 1, 2, 3, 4, 6, 8, 12). The capstone reuses lessons 32–41; nothing new is taught, every part links its lesson.
Fresh sources opened on 2026-12-30.

## 1. Sources opened (fresh)

Interview lists:

| # | Source | URL | What it gave |
|---|---|---|---|
| Q1 | Udacity: Data engineer interview questions (R4 #5) | https://www.udacity.com/blog/data-engineer-interview-questions/ | Four design prompts: batch pipeline for transaction data; near-real-time analytics pipeline; reporting pipeline with late-arriving data; scalable ingestion with monitoring and recovery. General 8-step framework: clarify sources and consumers → latency and SLA → ingestion pattern (batch, micro-batch, streaming) → storage (lake, warehouse, lakehouse/medallion) → transformation (SQL, Spark, dbt) → orchestration and monitoring → quality, security, recovery → state trade-offs (batch vs streaming, warehouse vs lakehouse, cost vs freshness, simplicity vs flexibility) |
| Q2 | Exponent / aced.io: candidate-reported DE questions (R4 #6) | https://www.aced.io/blog/top-data-engineering-interview-questions | "Design Netflix's clickstream data pipeline"; "Design a document processing pipeline" (Databricks); scheduling dependencies between two nightly jobs; a nightly task failing 10% of runs (retries, idempotency, DLQ, alerting); warehouse schema designs (fitness app, ride-sharing, Instagram, Amazon): grain, star schema, SCD2. Framework: clarify volume, velocity and consumer; sources; batch or streaming; transforms; serving; monitoring |
| Q3 | GUVI: DE interview questions (R4 #10) | https://www.guvi.in/blog/data-engineering-interview-questions-and-answers/ | Q21 real-time analytics pipeline for ride-sharing (Kafka → Flink → Redis + Delta on S3 → Presto/Druid → dashboards; Prometheus/Grafana for lag and throughput); Q26 pipeline dropping 10% of records (reconcile row counts per stage, check DLQ, consumer lag); Q27 audit trail with CDC → Kafka → Delta time travel; Q28 Spark job 2 h → 6 h (volume, skew, small files); Q29 15 sources with different schemas (registry, raw zone, canonical schema in dbt/Spark, drift alerts) |
| Q4 | Hirist: DE questions (R4 #12) | https://www.hirist.com/blog/top-25-data-engineer-interview-questions-and-answers/ | Q11 design a scalable pipeline (modular ingestion, processing, storage; Kafka and Spark; monitoring, retries, alerts); Q10 batch vs real-time; Q24 Lambda architecture; real-time pipeline with Kafka or Pub/Sub + Dataflow (no answer given) |
| Q5 | DataCamp: Top DE questions (R4 #1) | https://www.datacamp.com/blog/top-21-data-engineering-interview-questions-and-answers | Q26 walk through an end-to-end project (business problem, ingestion, processing, storage, analytics, deployment, challenges, impact; Airflow, Spark batch, Kafka streaming, BigQuery); Q7 star / snowflake / galaxy schemas; Q9 orchestration |

Reference architectures and docs:

| # | Source | URL |
|---|---|---|
| D1 | Databricks: Medallion architecture | https://docs.databricks.com/aws/en/lakehouse/medallion |
| D2 | AWS: Clickstream Analytics on AWS, architecture overview | https://docs.aws.amazon.com/solutions/latest/clickstream-analytics-on-aws/architecture-overview.html |
| D3 | Apache Spark: Structured Streaming overview | https://spark.apache.org/docs/latest/streaming/index.html |

Facts re-used from earlier research notes (lessons 33, 35, 38, 39, 40, 41) are cited there.

## 2. Ranked questions

| Rank | Question | Base count (R4) | Fresh check | Tag |
|---|---|---|---|---|
| 1 | Design a data pipeline for X (batch / real-time) | #25: 5 of 12 | 4 of 5 (Q1 ×4 prompts, Q2, Q3 Q21, Q4 Q11) | must |
| 2 | Design a warehouse schema / data model for app X | #13: 7 of 12 | 2 of 5 (Q2 ×6, Q5 Q7) | must (lesson 34 teaches it) |
| 3 | Design a clickstream pipeline | inside #25 | Q2 (Netflix) ; D2 | must (the lesson's example) |
| 4 | Near-real-time analytics pipeline | inside #25 | Q1, Q3 Q21, Q4 | imp |
| 5 | Walk through an end-to-end project you built | not ranked | Q5 Q26 | imp |
| 6 | Debug: records missing / job slowed / nightly task flaky | not ranked | Q2, Q3 Q26/Q28 | imp (scenarios) |
| 7 | Many sources with different schemas | inside #17 | Q3 Q29 | aware |

## 3. Facts (each with its source)

Answer structure
1. Clarify sources, consumers, latency/SLA first; then ingestion pattern, storage, transformation, orchestration and monitoring, quality/security/recovery, and state trade-offs (Q1). Exponent's framework: clarify volume, velocity, consumer → sources → batch or streaming → transforms → serving → monitoring (Q2).
2. Trade-offs to name: batch vs streaming, warehouse vs lakehouse, cost vs freshness, simplicity vs flexibility (Q1). Batch is cheaper and simpler but staler (Q1).

Reference architecture
3. AWS clickstream guidance: four modules: ingestion (load-balanced ingestion servers write to a buffer: MSK, Kinesis Data Streams or S3; buffered events sink to S3 in batches), data processing (a scheduled Spark job on EMR Serverless transforms and enriches events from S3 to S3), data modeling (load into Redshift, or Glue tables queried by Athena), reporting (QuickSight dashboards) (D2).
4. Medallion: bronze holds raw, unvalidated data appended incrementally and keeps history for reprocessing and audits; silver is validated, cleaned and enriched (dedupe, schema enforcement, joins); gold is aggregated, dimensional data for BI and ML; Databricks "does not recommend writing to silver tables directly from ingestion" (D1).
5. Real-time leg: Kafka → stream processor → fast store + lake; monitor lag and throughput (Q3 Q21). Structured Streaming is "a scalable and fault-tolerant stream processing engine built on the Spark SQL engine"; by default micro-batches with "end-to-end latencies as low as 100 milliseconds" and exactly-once guarantees "through checkpointing and Write-Ahead Logs" (D3).
6. Lambda architecture: batch layer for accuracy plus a speed layer for low latency (Q4 Q24; lesson 32).

Pieces (from earlier lessons): Kafka topics, partitions, consumer groups and replay (lesson 38); CDC with Debezium (lesson 40); Parquet/Delta, date partitions (lessons 33, 35); Spark, shuffle, skew (lessons 36, 37); star schema, SCD2 (lesson 34); Airflow DAG, data interval, retries, backfill (lesson 39); MERGE / partition overwrite (lesson 40); quality checks, quarantine, schema registry (lesson 41).

Debugging scenarios
7. Missing records: reconcile row counts at each stage, check DLQs and consumer lag, look for filters that silently drop rows (Q3 Q26). Slow job: check input volume growth, skew in the Spark UI, small files (compact), cluster resources (Q3 Q28). Flaky nightly task: retries, idempotency, DLQ, alerting (Q2).

## 4. Worked example (numbers computed with Node; inputs are assumptions stated on screen)
- Assume 2 million daily users × 50 events each = 100,000,000 events/day.
- At about 1 KB per event: 100 GB/day of raw JSON; about 36.5 TB/year before compression.
- Average rate: 100,000,000 / 86,400 ≈ 1,157 events/second (peaks are higher).
- Orders: assume 1 lakh (100,000) orders/day ≈ 1.16 orders/second: small; CDC or an hourly extract is enough.
- Consumers: a daily revenue and funnel dashboard by 8 AM (batch), a live orders-per-minute view (stream), ML features (gold).

## 5. Skip, or one line only
- Cloud product specifics (Kinesis vs MSK, EMR vs Databricks, Redshift vs BigQuery): one name map line at most (lesson 33).
- Flink, Druid, Redis serving details: names only.
- Cost estimates in currency, cluster sizing, Kafka partition maths: skip; volume estimates only.
- Security (IAM, encryption, PII masking): one line (lesson 41).
- Kappa architecture, data mesh: skip.
