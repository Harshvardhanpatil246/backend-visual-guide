# Lesson 40 `incremental-loads-idempotency`: Incremental Loads, CDC and Idempotent Re-Runs (research note)

Base: R4 (`notes/research/R4-data-eng.md`) lesson L9 and rows #3 (detect and remove duplicates: 9 of 12 lists: 1, 2, 3, 4, 5, 6, 7, 11, 12; the SQL half goes to DBMS), #24 (incremental load vs full refresh; CDC: 5 of 12: 3, 5, 7, 9, 12 + 15, 16), #38 (at-most / at-least / exactly-once: 3 of 8 Kafka lists: 17, 18, 19), #49 (idempotent pipelines, dedup inside the pipeline: 4 of 12: 3, 5, 7, 12), #54 (late-arriving data: 2 of 12: 5, 11), #5 (backfills are safe only with idempotent tasks). R4 key fact 5 (idempotent producer; exactly-once into external sinks is hard).
Links: lesson 23 (at-least-once, idempotent consumers), lesson 38 (Kafka offsets, replay), lesson 39 (retries, catchup, backfill), lesson 35 (date partitions), lesson 33 (lakehouse MERGE), DBMS course (ROW_NUMBER dedup, WAL, transactions, MERGE).
Fresh sources opened on 2026-12-30.

## 1. Sources opened (fresh)

Interview lists:

| # | Source | URL | What it gave |
|---|---|---|---|
| Q1 | DataCamp: Top ETL interview questions (R4 #9) | https://www.datacamp.com/blog/top-etl-interview-questions-and-answers | Q7 "How do you handle incremental data loading?": only new or modified data since the last update; identify by timestamps or CDC markers; update existing records and insert new ones. CDC via triggers, log-based replication or CDC tools. Q11 deduplication as data cleansing |
| Q2 | Udacity: Data engineer interview questions (R4 #5) | https://www.udacity.com/blog/data-engineer-interview-questions/ | "How would you identify and remove duplicate records safely?" (ROW_NUMBER per natural key, back up first); "When would CDC be used instead of full refresh?" (large tables that change rarely; CDC adds complexity around deletes, late-arriving changes, ordering); "How would you design an idempotent pipeline?" (MERGE or INSERT OVERWRITE instead of plain INSERT, natural keys); "What is backfilling, and how should it be handled?" (date-partitioned runs, idempotent writes); design prompt "handles late-arriving data" |
| Q3 | Virginia Tech: Top 35 DE questions (R4 #7) | https://career.vt.edu/blog/2025/01/10/top-35-data-engineering-interview-questions-deep-dive/ | "implement an incremental update mechanism in a daily ETL pipeline" (keep rows with update_time > historical max); "deduplication ... for real-time streaming records" (10-minute watermark on event time, dropDuplicates on record_id); "efficient backfilling" (idempotent upserts or dedup so reruns do not duplicate) |
| Q4 | Hirist: Top DE questions (R4 #12) | https://www.hirist.com/blog/top-25-data-engineer-interview-questions-and-answers/ | Q14 "implement an incremental update in an ETL pipeline": high-water mark, MERGE INTO on a unique key, CDC logs (Debezium/Kafka) for deletes, store the new watermark only after a successful run; Q18/Q20/Q30 duplicates (window row_number, drop_duplicates, stateful dedup in streams) |
| Q5 | Turing: Data engineer questions (R4 #3) | https://turing.com/interview-questions/data-engineer | Basic Q50 data deduplication; Intermediate Q12 "Explain the Change Data Capture (CDC) concept": capture changes in the source and propagate them to keep the target in sync without a full refresh |

Docs:

| # | Source | URL |
|---|---|---|
| D1 | Debezium 3.8: Architecture | https://debezium.io/documentation/reference/stable/architecture.html |
| D2 | Debezium: Features (log-based CDC) | https://debezium.io/documentation/reference/stable/features.html |
| D3 | PostgreSQL 19: Logical decoding concepts | https://www.postgresql.org/docs/current/logicaldecoding-explanation.html |
| D4 | Delta Lake: Upsert with MERGE, dedup when writing | https://docs.delta.io/latest/delta-update.html |
| D5 | Spark configuration: `spark.sql.sources.partitionOverwriteMode` | https://spark.apache.org/docs/latest/configuration.html |
| D6 | dbt: Incremental models | https://docs.getdbt.com/docs/build/incremental-models |
| D7 | (re-used from lesson 38) Apache Kafka 4.4 design: delivery semantics | https://kafka.apache.org/44/design/design/ |

## 2. Ranked questions

| Rank | Question | Base count (R4) | Fresh check (Q1–Q5) | Tag |
|---|---|---|---|---|
| 1 | Detect and remove duplicates (pipeline side) | #3: 9 of 12 | 5 of 5 (Q1 11, Q2, Q3, Q4 18/20/30, Q5 B50) | must (SQL ROW_NUMBER → DBMS) |
| 2 | Full vs incremental load; CDC; when CDC over full refresh | #24: 5 of 12 | 5 of 5 (Q1 7, Q2, Q3, Q4 14, Q5 I12) | must |
| 3 | Implement an incremental update (watermark) | inside #24 | 3 of 5 (Q1 7, Q3, Q4 14) | must |
| 4 | Design an idempotent pipeline | #49: 4 of 12 | 3 of 5 (Q2, Q3 backfill, Q4 14) | imp |
| 5 | Backfill safely | #5 (safety) | 2 of 5 (Q2, Q3) | imp |
| 6 | At-most / at-least / exactly-once | #38: 3 of 8 | lesson 38 lists | imp (1 step, link 23/38) |
| 7 | Late-arriving data | #54: 2 of 12 | 1 of 5 (Q2 prompt; Q3 watermark) | aware (1 line) |
| 8 | Dedup in streaming | inside #3 | 2 of 5 (Q3, Q4 18) | aware |

## 3. Facts (each with its source)

Incremental loads and watermarks
1. Incremental loading processes "only new or modified data since the last update"; identify it with timestamps or CDC markers; then update existing records and insert new ones (Q1 Q7).
2. High-water mark: pull rows newer than the last-updated timestamp; store the new watermark only after a successful run (Q4 Q14). Keep rows with update time later than the historical maximum (Q3).
3. dbt incremental: first run transforms all rows, later runs only the filtered rows; example filter `where event_time >= (select coalesce(max(event_time),'1900-01-01') from {{ this }})` (uses >= to include records since the last run); `unique_key` updates existing rows instead of appending, without it "append-only behavior"; `--full-refresh` rebuilds from scratch; lookback window pattern `dateadd(day, -3, current_date)` (D6).
4. Full refresh is simpler and safer for small tables or sources without reliable CDC; CDC pays off for large tables that change rarely, but adds complexity around deletes, late-arriving changes and ordering (Q2).

CDC
5. CDC captures changes in a source and propagates them to keep the target in sync without a full refresh (Q5 I12); via triggers, log-based replication or CDC tools (Q1 Q7).
6. Debezium: source connectors usually run on Kafka Connect; the MySQL connector reads the binlog, the PostgreSQL connector reads a logical replication stream; by default each table's changes go to a Kafka topic named after the table; also Debezium Server and an embedded engine (D1, Debezium 3.8).
7. Log-based CDC "Ensures that all data changes are captured", "very low delay while avoiding increased CPU usage required for frequent polling", "Requires no changes to your data model", "Can capture deletes", "Can capture old record state" (D2).
8. PostgreSQL logical decoding: "extracting all persistent changes to a database's tables into a coherent, easy to understand format", implemented "by decoding the contents of the write-ahead log"; replication slots stream changes in commit order; after a crash a slot may resend changes, "so clients must handle repeated changes" (D3, PostgreSQL 19). For CDC with deletes Hirist suggests Debezium/Kafka tombstones (Q4 Q14).
9. A timestamp watermark cannot see hard-deleted rows (a deleted row has no `updated_at` to compare); this is why log-based CDC is used for deletes (D2 "can capture deletes"; Q4 Q14; Q2 complexity around deletes). (Reasoned from these sources.)

Duplicates and idempotency
10. Re-runs, retries and backfills re-process data; an idempotent pipeline produces the same result when re-run: use MERGE or INSERT OVERWRITE instead of plain INSERT, key on natural identifiers (Q2). Backfill: date-partitioned runs and idempotent writes (Q2, Q3).
11. Delta MERGE upserts from a source into a target; insert-only merge (`WHEN NOT MATCHED THEN INSERT *` on a unique id) avoids inserting duplicate logs; "The dataset containing the new logs needs to be deduplicated within itself"; a merge "can fail if multiple rows of the source dataset match" the same target row (D4).
12. Spark `spark.sql.sources.partitionOverwriteMode` default **STATIC**: static deletes all partitions matching the partition spec before overwriting; dynamic "only overwrite those partitions that have data written into it at runtime"; can be set per write with `option("partitionOverwriteMode", "dynamic")` (D5, since 2.3.0).
13. Dedup within a batch: ROW_NUMBER over the natural key, keep one (Q2; Q4 Q20, Q18); streaming: watermark on event time + dropDuplicates on the id (Q3); stateful dedup in Spark or Flink (Q4 Q18).

Delivery semantics
14. At-most-once: may lose, never redelivered; at-least-once: never lost, may be redelivered; exactly-once: processed once; Kafka guarantees at-least-once by default (D7).
15. The idempotent producer "guarantees that resending a message will not result in duplicate entries in the log"; transactions add atomic writes across partitions; coordinating with external sinks is challenging, so exactly-once into a warehouse needs an idempotent sink (R4 key fact 5, Confluent delivery-semantics docs).

Late data
16. Late-arriving data: include an overlap / lookback window and merge on a unique key so late rows update or insert without duplicates (D6 lookback + unique_key; Q3 watermark window; Q2 prompt).

## 4. Practical notes (UPI example)
- Hourly job: read transactions with `updated_at` in the last hour plus a small overlap, MERGE into the warehouse on `txn_id`; save the new watermark only after the MERGE commits.
- Refunds and reversals that delete or update rows: stream them with Debezium from the database log into Kafka, then MERGE (deletes as deletes).
- Re-run, retry or backfill an hour: overwrite that hour's partition (dynamic partition overwrite) or MERGE: the totals stay the same.
- Kafka consumers are at-least-once: the sink must be idempotent (MERGE on `txn_id`, or insert-only if new).

## 5. Skip, or one line only
- Debezium configuration, snapshot modes, Kafka Connect internals, schema history topics: skip.
- Trigger-based CDC details, Oracle LogMiner, SQL Server CDC tables: names only.
- Kafka transactions API, `isolation.level`: one line at most.
- Streaming watermarks and state stores in Spark/Flink: one line (aware).
- SQL dedup syntax details (ROW_NUMBER, QUALIFY): DBMS course.
- SCD Type 2 merges: lesson 34.
