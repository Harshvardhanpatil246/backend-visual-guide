# R4: Data engineering fundamentals (fresher / junior DE)

## 1. Sources opened

**General data-engineer question lists (pool G, N = 12)**
1. DataCamp: Top 39 Data Engineer Interview Questions. https://www.datacamp.com/blog/top-21-data-engineering-interview-questions-and-answers. Q-list, 39 questions.
2. Simplilearn: Data Engineer Interview Q&A. https://www.simplilearn.com/data-engineer-interview-questions-and-answers-article. Q-list, 82 questions (about 40 are on Hadoop, HDFS and Hive, so it is an older-style list).
3. Turing: Data engineer interview questions. https://turing.com/interview-questions/data-engineer. Q-list, 110 questions (50 basic, 20 intermediate, 40 advanced).
4. Indeed India: 52 Data Engineering Interview Questions. https://in.indeed.com/career-advice/interviewing/data-engineer-interview-questions. Q-list, 52 questions.
5. Udacity: Data engineer interview questions (updated Sep 2026). https://www.udacity.com/blog/data-engineer-interview-questions/. Q-list, 49 questions. The most modern list.
6. Exponent (now aced.io): Top data engineering interview questions. https://www.aced.io/blog/top-data-engineering-interview-questions. Q-list, 35 unique questions, as reported by candidates.
7. Virginia Tech career blog: Top 35 DE questions deep dive. https://career.vt.edu/blog/2025/01/10/top-35-data-engineering-interview-questions-deep-dive/. Q-list, 28 questions. The BU copy is identical and was not counted twice.
8. Coursera: Data engineer interview questions. https://www.coursera.org/articles/data-engineer-interview-questions. Q-list, 27 questions.
9. DataCamp: Top ETL interview questions. https://www.datacamp.com/blog/top-etl-interview-questions-and-answers. Q-list, 17 questions.
10. GUVI: Data engineering interview questions. https://www.guvi.in/blog/data-engineering-interview-questions-and-answers/. Q-list, 30 questions in fresher, intermediate, advanced and scenario sections.
11. Analytics Vidhya: 30+ Data Engineer interview questions. https://www.analyticsvidhya.com/?p=250850. Q-list, 30 questions.
12. Hirist: Top 25 Data Engineer interview questions. https://www.hirist.com/blog/top-25-data-engineer-interview-questions-and-answers/. Q-list, 30 questions in freshers, experienced, Python and SQL sections.

**Tool lists**
13. DataCamp: Top Spark interview questions. https://www.datacamp.com/blog/top-spark-interview-questions. 20 questions.
14. Turing: Spark interview questions. https://turing.com/interview-questions/spark. 109 questions.
15. DataCamp: PySpark interview questions. https://www.datacamp.com/blog/pyspark-interview-questions. 36 questions.
16. Intellipaat: PySpark interview questions. https://intellipaat.com/blog/interview-question/pyspark-interview-questions. 48 questions.
17. DataCamp: Kafka interview questions. https://www.datacamp.com/blog/kafka-interview-questions. 20 questions.
18. dev.to (H. Chawla): Kafka interview questions for data engineers. https://dev.to/hiteshchawla/kafka-interview-questions-for-data-engineer-8oh. 33 questions.
19. Internshala: Top 45 Kafka interview questions. https://internshala.com/blog/kafka-interview-questions-and-answers/. 45 questions.
20. upGrad: Kafka interview questions for freshers. https://www.upgrad.com/blog/kafka-interview-questions-and-answers. 20 questions.
21. DataCamp: Top Airflow interview questions. https://www.datacamp.com/blog/top-airflow-interview-questions. 21 questions.
22. ProjectPro: 50 Airflow interview questions. https://www.projectpro.io/article/airflow-interview-questions-and-answers/685. 50 questions.
23. dev.to (G. Potureddi): Airflow interview questions. https://dev.to/gowthampotureddi/apache-airflow-interview-questions-dags-operators-sensors-xcoms-schedulers-401f. 19 questions (about 13 distinct).
24. dev.to (G. Potureddi): SCD for DE interviews. https://dev.to/gowthampotureddi/slowly-changing-dimensions-scd-for-data-engineering-interviews-type-1-2-3-6-with-sql-dbt-b91. 8 questions. Used only to check how SCD is asked.

**Roadmaps and scope**
25. roadmap.sh data engineer. The page did not render its nodes, so the node list was read from the GitHub repo path `roadmaps/data-engineer/content` (https://api.github.com/repos/kamranahmedse/developer-roadmap/contents/roadmaps/data-engineer/content). Roadmap, about 200 nodes. Relevant nodes: data-pipelines, batch, streaming, etl-vs-reverse-etl, oltp-vs-olap, data-warehouse, data-lake, data-mart, databricks-delta-lake, star-vs-snowflake-schema, slowly-changing-dimension, idempotency, messages-vs-streams, apache-kafka, apache-spark, apache-airflow, hdfs, mapreduce, data-quality, data-lineage. It has **no CDC or Parquet node**.
26. DataTalks.Club data engineer roadmap. https://datatalks.club/wiki/data-engineer-roadmap. Roadmap, 9 stages: pipelines, then orchestration (retries, backfills), streaming (optional), warehouses and lakehouses with Parquet, then facts and dimensions with quality checks.
27. OBenner/data-engineering-interview-questions on GitHub (about 1.3k stars). https://github.com/OBenner/data-engineering-interview-questions. Topic index only, with no counts. Its theory section lists CDC, data modeling, data quality, DWH architectures and data formats (Avro, Parquet, Delta, Iceberg, Hudi).

**Docs (used for the key facts only):** Spark RDD programming guide and cluster overview, kafka.apache.org/intro, the Kafka 4.0 announcement, Confluent consumer docs and delivery-semantics docs, the Airflow DAG-run docs, the Parquet overview, and Kimball Group SCD Type 2.

**Could not open:**
- InterviewBit DE, Spark and Kafka lists (403).
- Naukri Code360 (403).
- foundit (403).
- Careers360 (403).
- Medium Deloitte post (403).
- Codecademy (503).
- InterviewQuery ETL (429).
- Simplilearn Spark and Kafka (page body cut off).
- hackmd mirror (empty).
- Educative (only 4 of its 13 questions rendered, so it was excluded).
- GeeksforGeeks: no DE page came up in 3 searches, so none was opened.
- Deloitte Glassdoor snippets (SCD Type 2, partition pruning, "medallion architecture") were seen in search results only and are **not counted**.

## 2. Ranked questions

**How the counts work:**
- General concept questions are counted over pool G (N = 12).
- Tool questions are counted over that tool's pool. The pool is the tool's lists plus the general lists that ask about that tool:
  - Spark pool = 13–16 plus 5, 6, 7, 10, 11, 12 (N = 10).
  - Kafka pool = 17–20 plus 1, 7, 11, 12 (N = 8).
  - Airflow pool = 21–23 plus 1, 5, 10, 11 (N = 7).
- Tags: must ≥ 40%, imp 20–40%, aware < 20%.

| # | Question (normalized) | Count | Sources | Tag |
|---|---|---|---|---|
| 1 | What is Kafka, why use it, use cases | 7/8 | 17,18,19,20,1,11,12 | must |
| 2 | What is ETL or a data pipeline; explain the ETL process | 9/12 | 1,2,3,4,5,8,9,10,11 | must |
| 3 | Detect and remove duplicate records (SQL or pipeline) | 9/12 | 1,2,3,4,5,6,7,11,12 | must (the SQL half goes to DBMS) |
| 4 | What is orchestration or Airflow; why not cron | 5/7 | 21,22,1,10,11 | must |
| 5 | Catchup and backfill (re-run past days) | 5/7 | 21,22,23,5,11 (+7) | must |
| 6 | Star vs snowflake schema | 8/12 | 1,2,3,4,5,8,11,12 | must |
| 7 | How do you ensure or validate data quality | 8/12 | 1,2,3,5,9,10,11,12 | must |
| 8 | Narrow vs wide transformations; what is a shuffle | 6/10 | 13,14,15,16,5,6 | must |
| 9 | Data skew: what it is, how to fix it (salting, broadcast) | 6/10 (G 5/12) | 13,14,16,5,7,12 (+3,9) | must |
| 10 | Partitions in Spark; repartition vs coalesce | 6/10 | 13,14,15,16,5,7 | must |
| 11 | Broadcast join and join strategies | 6/10 | 13,14,15,16,7,11 | must |
| 12 | What is a data warehouse; how it differs from an operational DB | 7/12 | 1,2,3,4,8,9,10 | must |
| 13 | What is data modeling; design a warehouse schema for app X | 7/12 | 1,2,3,4,6,8,12 | must |
| 14 | What is a DAG, and why must it be acyclic | 4/7 | 21,22,23,5 | must |
| 15 | Handle pipeline failures, retries, reliability | 4/7 (G 4/12) | 21,23,5,11 (+6,10) | must |
| 16 | OLTP vs OLAP | 6/12 | 1,3,4,6,10,11 | must (definition is in DBMS) |
| 17 | Schema evolution and schema drift in pipelines | 6/12 | 3,5,7,10,11,12 (+14,17,19) | must |
| 18 | What is Spark, its architecture, why it is popular | 6/12 | 5,6,7,10,11,12 | must |
| 19 | Hadoop parts (HDFS, MapReduce, YARN); Hadoop vs Spark | 6/12 | 1,2,4,6,8,12 (+14) | must, but only as 1 step |
| 20 | Transformations vs actions; lazy evaluation | 5/10 | 13,14,15,16,5 | must |
| 21 | Driver, executors, cluster manager | 5/10 | 13,14,15,16,5 | must |
| 22 | RDD vs DataFrame vs Dataset | 5/10 | 13,14,15,16,5 | must (1 step) |
| 23 | Structured vs semi-structured vs unstructured data | 5/12 | 2,3,4,8,12 | must (1 step) |
| 24 | Incremental load vs full refresh; CDC | 5/12 | 3,5,7,9,12 (+15,16) | must |
| 25 | Design a data pipeline (batch, real-time, app X) | 5/12 | 3,5,6,10,12 | must |
| 26 | Kafka parts (broker, producer, consumer, topic) | 4/8 | 17,18,19,20 | must |
| 27 | Kafka replication: leader and follower, ISR | 4/8 | 17,18,19,20 | must (1 step) |
| 28 | Operator vs task vs sensor | 3/7 | 21,22,23 | must |
| 29 | Airflow architecture (scheduler, executor, metadata DB) | 3/7 | 21,22,23 | must (1 step) |
| 30 | XCom: passing data between tasks | 3/7 | 21,22,23 | must (1 step) |
| 31 | Batch vs stream processing | 4/12 | 3,10,11,12 | imp |
| 32 | Data lake vs warehouse; lakehouse, Delta, medallion | 4/12 | 5,6,10,11 | imp |
| 33 | Data partitioning: what and why (static vs dynamic, bucketing) | 4/12 | 3,7,10,11 | imp |
| 34 | Optimize a slow Spark job | 4/10 | 14,15,10,11 | imp |
| 35 | Kafka partitions: what, why, how a key picks one | 3/8 | 17,18,19 | imp |
| 36 | Consumer groups; more consumers than partitions | 3/8 | 18,19,20 | imp |
| 37 | Offsets and how Kafka tracks them | 3/8 | 18,19,20 | imp |
| 38 | At-most-once vs at-least-once vs exactly-once | 3/8 | 17,18,19 | imp |
| 39 | Kafka vs RabbitMQ or a traditional queue | 3/8 | 17,18,20 | imp |
| 40 | Retention and log compaction | 3/8 | 17,18,19 | imp (1 step) |
| 41 | ZooKeeper vs KRaft | 3/8 | 17,19,20 | imp (1 line) |
| 42 | File formats: Parquet vs CSV or Avro; columnar storage | 3/12 | 3,5,6 (+13,14,16) | imp |
| 43 | ETL vs ELT | 3/12 | 5,9,11 | imp |
| 44 | The 4 Vs of big data | 3/12 | 2,8,12 | imp (1 line) |
| 45 | Data lineage | 3/12 | 3,5,10 (+22) | imp (1 line) |
| 46 | cache vs persist | 3/10 | 13,14,15 | imp (1 step) |
| 47 | Fault tolerance through lineage; Spark DAG, stages, tasks | 3/10 | 14,15,16 | imp (1 step) |
| 48 | Catalyst optimizer | 3/10 | 14,15,16 | imp (1 line) |
| 49 | Making a pipeline idempotent; dedup inside the pipeline | 4/12 | 3,5,7,12 (+21,18,19) | imp, folded into a must lesson |
| 50 | Data interval: when a scheduled run executes | 2/7 | 21,22 | imp |
| 51 | SCD types (Type 1 vs 2) | 2/12 | 5,11 (+24, roadmap node) | aware, gets 2 steps |
| 52 | Surrogate key | 2/12 | 3,5 | aware |
| 53 | Lambda architecture | 2/12 | 3,12 | aware |
| 54 | Late-arriving data | 2/12 | 5,11 | aware |
| 55 | Fact vs dimension tables, grain (asked explicitly) | 1/12 | 5 | aware (implied by #6) |
| 56 | Medallion architecture | 1/12 | 6 | aware |
| 57 | Message ordering in Kafka | 2/8 | 17,18 | aware |
| 58 | Consumer lag; acks | 2/8 | 18,19 | aware |

**Pointers to DBMS (counted, not taught here):**
- Ranking and window functions (RANK, DENSE_RANK, ROW_NUMBER, LAG/LEAD, running total, top-N per group): 5/12 (1, 5, 6, 7, 12), and also in all 3 PySpark/Spark lists.
- Second-highest salary: 4/12 (5, 10, 11, 12).
- SQL query optimization: 4/12 (1, 3, 5, 12).
- CTEs: 2/12.
- Normalization and denormalization: 3/12.
- CAP theorem: 3/12.

## 3. Proposed lessons (foundations first)

There are 10 core lessons and 1 capstone. To get down to 9:
- Merge L3 into the DBMS star-schema lesson as add-on steps.
- Merge L5 and L6 into one Spark lesson.

### L1 `data-pipeline-basics`: Data pipelines, ETL vs ELT, batch vs stream (must)
- **Concept:** A pipeline moves data from sources to an analytics store. The two big choices are *where* you transform (ETL or ELT) and *how often* you move data (batch or stream).
- **Questions:** #2, #23, #31, #43, #44, #53.
- **Steps:**
  1. Why a pipeline: the app DB serves users, and analytics needs its own copy.
  2. Sources and data types: DB, API, files and events; structured, semi-structured (JSON) or unstructured.
  3. Extract: pull all rows or only new ones (L9).
  4. Transform: clean, dedupe, join, aggregate.
  5. Load: write to the warehouse or lake.
  6. ETL vs ELT: transform on a worker before loading, or inside the warehouse with SQL after loading (cheap cloud compute; dbt in one line).
  7. Batch vs stream: nightly chunks (high throughput, hours of latency) vs per-event (seconds), for example a daily sales report vs a fraud alert. Lambda in one line.
  8. Interview frame: source → ingest → store → transform → serve, plus orchestrate and monitor. The 4 Vs in one line.
- **Scene:** On the left, an app server with Postgres (OLTP), an API and a CSV file. In the middle, an ETL worker. On the right, the warehouse, then a dashboard. Rows flow as cubes. An ETL/ELT toggle moves the transform gear from the worker into the warehouse. A batch/stream toggle switches between a bundle every tick and a steady stream of dots.
- **Links:** DBMS (OLTP vs OLAP, warehousing); CN (APIs/REST as sources).

### L2 `warehouse-lake-lakehouse`: Warehouse vs data lake vs lakehouse (must)
- **Concept:** A warehouse holds clean tables for SQL. A lake holds raw files of any type cheaply. A lakehouse adds table features (ACID, schema) on top of lake files.
- **Questions:** #12, #16 (pipeline view), #32, #56.
- **Steps:**
  1. Operational DB vs warehouse (a recap with a link).
  2. Warehouse: schema-on-write, columnar, SQL (Snowflake, BigQuery, Redshift).
  3. Lake: object storage (S3, ADLS, GCS), any format, schema-on-read, cheap.
  4. The swamp problem: no schema, ACID or quality.
  5. Lakehouse: Delta, Iceberg or Hudi on top of Parquet, giving ACID, schema enforcement and time travel.
  6. Medallion: bronze (raw) → silver (clean) → gold (business).
  7. Data mart in one line, plus a one-line map of cloud names (Glue/ADF = managed ETL, EMR/Databricks = managed Spark).
  8. Decision table: data type, users, cost, latency.
- **Scene:** Three buildings. The warehouse has neat shelves. The lake is a pool of mixed file icons. The lakehouse is a pool with a table lid and a transaction-log strip. Sources flow to bronze, silver and gold, then fork to BI and to ML.
- **Links:** DBMS (warehousing, ACID).

### L3 `facts-dimensions-scd`: Facts, dimensions and slowly changing dimensions (must; merge candidate with DBMS)
- **Concept:** Split analytics data into facts (events with numbers) and dimensions (descriptions). Keep the history of a dimension with SCD Type 2.
- **Questions:** #6, #13, #51, #52, #55.
- **Steps:**
  1. Fact table: one row per event, with measures and foreign keys.
  2. Dimension tables: who, what, where, when.
  3. Grain: decide "one row = one what?" first.
  4. Star vs snowflake: denormalized dimensions mean fewer joins; normalized dimensions mean less duplication.
  5. Surrogate key: the warehouse's own integer key.
  6. SCD Type 1: overwrite, so no history.
  7. SCD Type 2: a new row with a new key, effective and expiry dates and a current flag. Old facts keep pointing at the old row.
  8. Type 3 in one line, then a worked "design a ride-sharing warehouse" answer.
- **Scene:** An orders fact table in the center with 4 dimension boxes around it (star). A toggle splits product → category (snowflake). The SCD animation: a customer moves from Pune to Mumbai. Under Type 1 the cell is overwritten. Under Type 2 the old row greys out (is_current = false, end date set) and a new row slides in.
- **Links:** DBMS star schema, normalization, keys. If the DBMS lesson already covers steps 1, 2 and 4, add only steps 3 and 5–8 there.

### L4 `file-formats-partitioning`: Row vs columnar formats and partitioning (imp)
- **Concept:** Analytics reads a few columns from many rows. Columnar files (Parquet) plus folder partitioning let the engine skip most of the data.
- **Questions:** #42, #33.
- **Steps:**
  1. Row formats (CSV, JSON, Avro): the whole record is stored together, which is good for writes and streams.
  2. Columnar formats (Parquet, ORC): each column is stored together, so a query reads only the columns it needs.
  3. Compression and embedded schema (CSV has neither).
  4. Avro vs Parquet: Avro for ingestion, Kafka and schema evolution; Parquet for analytics.
  5. Partitioning: `/sales/date=2026-12-29/`, so a filter on date reads one folder (partition pruning).
  6. Picking a partition column: one that queries filter on and that has modest cardinality. Too fine gives you many small files.
  7. Bucketing in one line (hash into N files to speed up joins).
  8. Recap table of CSV, JSON, Avro, Parquet and ORC.
- **Scene:** A table splits into row blocks or into column stripes. The query `SELECT amount WHERE date = today` lights only the amount stripe inside the one matching date folder; the other folders grey out as "skipped".
- **Links:** DBMS indexing (the same "skip data" idea) and DBMS partitioning/sharding.

### L5 `spark-how-it-runs`: How Spark runs a job: driver, executors, partitions, lazy evaluation (must)
- **Concept:** Spark splits data into partitions that executors process in parallel. The driver only builds a plan until an action makes it run.
- **Questions:** #18, #19, #20, #21, #22, #47, #48.
- **Steps:**
  1. Why distributed: the data is bigger than one machine.
  2. Before Spark: HDFS, MapReduce (writes to disk between steps) and YARN. Spark keeps data in memory.
  3. The driver, the cluster manager (YARN, Kubernetes) and the executors.
  4. Partitions: one task per partition, so partitions set the parallelism.
  5. Transformations (filter, select) vs actions (count, collect, write).
  6. Lazy plan → DAG → job → stages → tasks. Catalyst in one line.
  7. Fault tolerance: a lost partition is recomputed from its lineage.
  8. RDD vs DataFrame: use DataFrames, which have named columns and the optimizer.
- **Scene:** A driver box at the top holds a plan scroll, next to a cluster-manager box and 3 executor boxes holding partition cubes. Each transformation adds a line to the scroll while nothing moves. Pressing "action" sends tasks flying to the executors. When one executor dies, its partition is rebuilt on another.
- **Links:** OS processes and threads (executors are processes running tasks); OS memory (spill, OOM).

### L6 `spark-shuffle-skew`: The shuffle and data skew (must)
- **Concept:** groupBy and join must move rows with the same key to one partition over the network (the shuffle). If one key holds most of the rows, a single task does most of the work (skew).
- **Questions:** #8, #9, #10, #11, #34, #46.
- **Steps:**
  1. Narrow: filter and select, no network.
  2. Wide: groupBy, join, distinct; this is a stage boundary.
  3. The shuffle is costly (disk, serialization, network).
  4. Skew: a hot key gives one huge partition, one slow task and possibly OOM.
  5. Fixes: broadcast the small table, salt the hot key; AQE in one line.
  6. reduceByKey over groupByKey: aggregate before the shuffle.
  7. repartition (full shuffle) vs coalesce (only reduces the partition count).
  8. cache/persist for reused data, plus a slow-job checklist (Spark UI: the longest task, shuffle size, partition count).
- **Scene:** Two rows of executors, stage 1 and stage 2. Narrow cubes drop straight down; in a wide step, key-colored cubes cross between executors. Under skew one executor's bucket overflows in red while the others idle. Broadcast beams a small table to every executor while the big data stays put.
- **Links:** CN bandwidth and latency (why the network is the cost); OS memory.

### L7 `kafka-basics`: Kafka topics, partitions, offsets, consumer groups (must)
- **Concept:** Kafka is a durable, replicated, append-only log. Producers append to the partitions of a topic. Each consumer group reads at its own offset. Events stay for the retention period, so they can be replayed.
- **Questions:** #1, #26, #27, #35, #36, #37, #39, #40, #41, #57.
- **Steps:**
  1. Why a log: decouple producers from consumers, absorb spikes, serve many readers. Link the backend queue lesson if one exists.
  2. Topic → partitions on brokers; the same key always lands in the same partition.
  3. Offsets and commits; a restarted consumer resumes from its commit.
  4. Ordering holds only within a partition.
  5. Consumer groups: one consumer per partition within a group; extra consumers sit idle; each group gets every event.
  6. Replication: leader and followers, failover. ISR and acks in one line.
  7. Retention and replay: events are not deleted on read, and resetting an offset reprocesses them. Compaction in one line.
  8. Kafka vs RabbitMQ (log, pull and replay vs delete-on-ack). KRaft replaced ZooKeeper. Kafka → Spark Structured Streaming or Flink → lake.
- **Scene:** Producer app servers on the left. A 3-broker cluster shows a topic as 3 lanes of numbered cells. On the right, group A has 2 consumers and group B has 1, with offset pointers sliding along the lanes. A 3rd consumer in group A sits grey (idle). When a broker dies, a follower lane lights up as the new leader.
- **Links:** OS IPC and the producer-consumer idea; DBMS replication; the backend course's queue lesson.

### L8 `airflow-orchestration`: Orchestration with Airflow: DAGs, schedules, retries, backfills (must)
- **Concept:** An orchestrator runs tasks in dependency order on a schedule, retries failures and re-runs past time windows. Airflow writes this as a Python DAG.
- **Questions:** #4, #5, #14, #15, #28, #29, #30, #50.
- **Steps:**
  1. Why not cron: cron has no dependencies, retries, history or backfill.
  2. DAG: tasks and arrows, no cycles.
  3. Operator vs task vs sensor.
  4. Scheduler, executor and workers, metadata DB, UI. Executor types in one line.
  5. Schedule and data interval: a run starts after its interval ends, which makes each run a natural incremental load.
  6. Retries, task states, alerts; "clear" to re-run.
  7. Catchup and backfill. They are safe only if tasks are idempotent (L9).
  8. XCom carries only small values; the data itself goes through storage.
- **Scene:** A scheduler box with a clock and a 4-task DAG (extract → transform → load → check). Workers pick up tasks and the metadata DB records their state. Along the bottom runs a timeline of daily interval blocks. A task turns red, retries, then turns green. A backfill re-runs 3 past blocks.
- **Links:** OS scheduling (as an analogy only); DBMS (the metadata DB).

### L9 `incremental-loads-idempotency`: Incremental loads, CDC and idempotent re-runs (must)
- **Concept:** Load only what changed, and write it so that running the same load twice gives the same result. That is how pipelines get exactly-once *results* on top of at-least-once delivery.
- **Questions:** #3 (pipeline half), #24, #38, #49, #5 (safety), #54.
- **Steps:**
  1. Full vs incremental load.
  2. Watermark column (`updated_at > last_run`); it misses hard deletes.
  3. CDC: read the DB's change log (binlog or WAL) with Debezium → Kafka. It captures inserts, updates and deletes.
  4. Why duplicates happen: retries, re-runs, backfills.
  5. At-most-once, at-least-once and exactly-once.
  6. Idempotent writes: overwrite the interval's partition, MERGE/upsert on a key, dedup on an event id.
  7. At-least-once delivery + an idempotent sink = effectively once. Kafka's idempotent producer and transactions in one line.
  8. A safe backfill: each run overwrites its own partition.
- **Scene:** The source DB writes a changelog tape. Debezium reads it into Kafka, then a loader writes to a warehouse table. A retry sends the same batch twice. With a naive INSERT, the rows double in red and the total doubles. With MERGE or overwrite, the rows stay the same in green.
- **Links:** DBMS (WAL/transactions, MERGE, ROW_NUMBER dedup); L7; L8.

### L10 `data-quality-schema-evolution`: Data quality checks and schema evolution (must)
- **Concept:** Never trust incoming data. Check it at every layer, and plan for its schema changing without breaking readers.
- **Questions:** #7, #17, #45, plus missing data and nulls (1, 3, 7, 9, and 14, 15, 16).
- **Steps:**
  1. What goes wrong: nulls, duplicates, wrong types, out-of-range values, late or missing loads.
  2. Core checks: not-null, unique, accepted range, referential, row count vs yesterday, freshness.
  3. Where to check: bronze, silver, gold; fail or only warn.
  4. Bad rows go to a quarantine or dead-letter table, plus an alert.
  5. Schema change: a column added, renamed or dropped, or a type changed.
  6. Safe vs breaking: adding a nullable column is safe; rename, drop and type changes break readers. Backward vs forward compatibility in one line.
  7. Avro + schema registry, Delta/Parquet schema evolution, data contracts. Tools in one line (dbt tests, Great Expectations).
  8. Lineage: trace a bad number back to its source.
- **Scene:** A conveyor runs source → bronze → silver → gold with shield gates between layers. Red cubes are diverted into a quarantine bin. A new column cube rides through safely; a renamed one stops the gate and rings the alert bell.
- **Links:** DBMS constraints (NOT NULL, UNIQUE, FK); L2; L4; L7.

### L11 `design-a-data-pipeline`: Capstone: answering "design a data pipeline" (must)
- **Concept:** A repeatable 7-part answer that reuses L1–L10.
- **Questions:** #25 and #13.
- **Steps:**
  1. Clarify: sources, volume, freshness (batch or stream).
  2. Ingest: API pull or CDC → Kafka.
  3. Store: a lake in medallion layers, as Parquet partitioned by date.
  4. Transform: Spark or ELT SQL.
  5. Model: star schema with SCD2.
  6. Orchestrate: an Airflow DAG with idempotent tasks.
  7. Quality and monitoring, then serve to BI or ML. Close on trade-offs (cost vs freshness).
- **Scene:** The full isometric map from L1, with each box lighting up as its step is spoken.
- **Links:** The backend system-design lesson, if one exists. Drop this lesson if the course has a global capstone that already includes the data path.

## 4. Skip, or one line only
- **Hadoop internals** (NameNode, block scanner, rack awareness, safe mode, reducer phases, Hive SerDe, ports): about 40 questions in source 2 only. Modern lists (5, 6) ask only "Hadoop vs Spark". Give it 1 step in L5.
- **Hive** (managed vs external tables, metastore): 11 and 2 only. Skip.
- **Cloud services** (ADF Copy Activity vs Data Flow, Glue, EMR, Unity Catalog, Snowflake vs BigQuery): these are about tools, not concepts. A one-line name map in L2.
- **Governance, GDPR, PII masking, RBAC, catalogs:** they appear mostly in advanced or manager sections (3, 5, 10, 1). One line in L10.
- **Airflow extras** (TaskFlow API, dynamic DAGs and task mapping, trigger rules, branching, Jinja and macros, SLAs, Celery vs Kubernetes executors): aware level and too deep for a fresher.
- **Kafka internals** (ISR expansion, zero-copy, rebalancing, under-replicated partitions, Streams state stores): appear only in experienced sections.
- **Spark internals** (Tungsten, accumulators, storage-level list, checkpointing, GraphX, MLlib, SparkR, Thrift server, dynamic allocation): rarely asked of freshers.
- **Data mesh, data fabric, data hub, reverse ETL:** they are roadmap.sh nodes, but appear in 0/12 question lists.
- **Lambda/Kappa, late-arriving data, watermarks:** 2/12 each. One line in L1 or L7.
- **SCD Types 0, 4 and 6; Data Vault; Inmon vs Kimball:** not in the general lists. Type 3 gets one line.
- **Tool zoo** (Flink, Beam, NiFi, Luigi, Prefect, Dagster, Kestra): names only.
- **SQL coding** (window functions, second-highest salary, SQL dedup, CTEs, optimization) → DBMS course.
- **Python trivia** (*args, list vs tuple, pandas, scraping), DSA coding, and ML items in source 3 and source 4 (logistic regression, A/B testing, collaborative filtering) → out of scope.
- **CAP, ACID/BASE, normalization, indexing, sharding, replication** → DBMS.

## 5. Key facts with sources
1. **Spark is lazy.** "All transformations in Spark are lazy… only computed when an action requires a result to be returned to the driver program." A job "gets spawned in response to a Spark action"; a task is "a unit of work that will be sent to one executor". Sources: the Spark RDD guide and the cluster-overview glossary.
2. **The shuffle is costly.** It involves "disk I/O, data serialization, and network I/O". It is caused by repartition/coalesce, the *ByKey operations and joins. `repartition` "always shuffles all data over the network". For aggregations, `reduceByKey`/`aggregateByKey` "will yield much better performance" than `groupByKey`. Source: the Spark RDD guide.
3. **Kafka order and retention.** Order is guaranteed only within a partition. "Events are not deleted after consumption", and retention is set per topic. Source: kafka.apache.org/intro. With more consumers than partitions, "extra consumers can sit idle"; auto-commit gives "at-least-once" delivery. Source: Confluent consumer docs.
4. **No ZooKeeper in Kafka 4.0.** It is "the first major release to operate entirely without Apache ZooKeeper", with KRaft as the default. Source: the Kafka 4.0.0 release announcement (2025-03-18). Many question lists (17, 20) still present ZooKeeper as required; teach it as "how Kafka used to work".
5. **Exactly-once.** The idempotent producer "guarantees that resending a message will not result in duplicate entries in the log". Transactions add atomic writes across partitions. Coordinating with external sinks is "challenging". So exactly-once into a warehouse needs an idempotent sink. Source: Confluent delivery-semantics docs.
6. **Airflow timing and catchup.** A DAG run "is usually scheduled *after* its associated data interval has ended". In the current stable docs, missed runs "are not backfilled" by default (catchup is off). Many older Airflow 2 question lists assume it is on, so do not teach the old default. Source: Airflow DAG-run docs (stable).
7. **SCD Type 2.** It "add[s] a new row in the dimension with the updated attribute values". At minimum it needs a row effective date, a row expiration date and a current-row indicator. Source: Kimball Group, Type 2. Parquet is an "open source, column-oriented data file format". Source: parquet.apache.org.
