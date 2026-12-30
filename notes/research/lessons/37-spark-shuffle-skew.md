# Lesson 37 `spark-shuffle-skew`: Spark Shuffle and Data Skew (research note)

Base: R4 (`notes/research/R4-data-eng.md`) lesson L6 and rows #8 (narrow vs wide; shuffle: 6 of 10 Spark lists: 13, 14, 15, 16, 5, 6), #9 (data skew, salting, broadcast: 6 of 10: 13, 14, 16, 5, 7, 12), #10 (partitions; repartition vs coalesce: 6 of 10: 13, 14, 15, 16, 5, 7), #11 (broadcast join and join strategies: 6 of 10: 13, 14, 15, 16, 7, 11), #34 (optimize a slow Spark job: 4 of 10: 14, 15, 10, 11), #46 (cache vs persist: 3 of 10: 13, 14, 15). R4 key fact 2 (shuffle cost; repartition always shuffles; reduceByKey better than groupByKey).
Links: lesson 36 (driver, executors, partitions, stages, lineage); lesson 35 (partitioning files, small files); CN course (bandwidth); OS course (memory, spill).
Fresh sources opened on 2026-12-30. Docs version shown: Spark 4.3.0.

## 1. Sources opened (fresh)

Interview lists:

| # | Source | URL | What it gave |
|---|---|---|---|
| Q1 | DataCamp: Top Spark interview questions (R4 #13) | https://www.datacamp.com/blog/top-spark-interview-questions | 20 questions. Q8 handle skewed data (salting = "adding a random key"); Q9 narrow vs wide ("each input partition contributes to exactly one output partition"; wide "require data shuffling across the network"); Q13 broadcast variables (broadcasting the smaller DataFrame reduces data shuffled); Q14 optimize with partitioning and coalescing (repartition = full shuffle, coalesce reduces "without performing a full shuffle"); Q7 persist and storage levels (cache = persist with default level). No AQE. |
| Q2 | DataCamp: PySpark interview questions (R4 #15) | https://www.datacamp.com/blog/pyspark-interview-questions | 36 questions. Q21 narrow vs wide (groupBy, join, sortBy are wide); Q29 optimize shuffle operations (repartition before joins, coalesce when reducing, broadcast small tables); Q30 optimize a slow job (DataFrames, broadcast, cache reused data, tune partitions, file formats); Q10 broadcast variables; Q5 cache/persist; Q24 skew named as a challenge only. No salting, no AQE. |
| Q3 | Intellipaat: PySpark interview questions (R4 #16) | https://intellipaat.com/blog/interview-question/pyspark-interview-questions | 48 questions. Q25 narrow vs wide (map, filter, union vs groupBy, join, sortBy); Q19 and Q43 skew (salting, broadcast, skew hint, repartition); Q6 and Q39 repartition vs coalesce (repartition "complete shuffle", coalesce "without a shuffle", use before writing to avoid small files); Q27 broadcast join (memory-intensive if too big); Q4 slow job (Spark UI to find skew and shuffles; "filter early, cache smartly, avoid UDFs, and tune partitions"). |
| Q4 | Turing: Spark interview questions (R4 #14) | https://turing.com/interview-questions/spark | 109 questions. Basic 17, 18 shuffle (network and disk I/O); 33 narrow vs wide; 32, 45 skew (broadcast joins, replication, custom partitioning); 42 cache vs persist; Intermediate 9 skew (salting, repartitioning, skew join handling); 13 query optimization incl. AQE; Advanced 10 tuning (coalesce/repartition, shuffle partition settings, broadcast variables). |

Docs and practical guides:

| # | Source | URL |
|---|---|---|
| D1 | Spark RDD programming guide: Shuffle operations, transformations table, persistence | https://spark.apache.org/docs/latest/rdd-programming-guide.html |
| D2 | Spark SQL performance tuning (join hints, AQE, broadcast threshold, shuffle partitions) | https://spark.apache.org/docs/latest/sql-performance-tuning.html |
| D3 | PySpark API: DataFrame.coalesce | https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.coalesce.html |
| D4 | PySpark API: DataFrame.repartition | https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.repartition.html |
| D5 | PySpark API: functions.broadcast | https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.functions.broadcast.html |
| D6 | Spark tuning guide (parallelism, reduce-task memory, broadcasting) | https://spark.apache.org/docs/latest/tuning.html |
| D7 | Databricks: Adaptive query execution (behaviour, defaults, FAQ) | https://docs.databricks.com/aws/en/optimizations/aqe |
| D8 | Spark web UI (stage page task metrics, Exchange nodes) | https://spark.apache.org/docs/latest/web-ui.html |
| D9 | PySpark API: DataFrame.cache and DataFrame.persist | https://spark.apache.org/docs/latest/api/python/reference/pyspark.sql/api/pyspark.sql.DataFrame.cache.html , .../pyspark.sql.DataFrame.persist.html |
| P1 | AWS EMR best practices: data skew | https://aws.github.io/aws-emr-best-practices/docs/bestpractices/Applications/Spark/data_skew |
| P2 | UK ONS Spark guide: salted joins | https://best-practice-and-impact.github.io/ons-spark/spark-concepts/salted-joins.html |

## 2. Ranked questions

| Rank | Question | Base count (R4) | Fresh check (Q1–Q4) | Tag |
|---|---|---|---|---|
| 1 | Narrow vs wide transformations | #8: 6 of 10 | 4 of 4 (Q1 9, Q2 21, Q3 25, Q4 B33) | must |
| 2 | Repartition vs coalesce | #10: 6 of 10 | 4 of 4 (Q1 14, Q2 9/29, Q3 6/39, Q4 A10) | must |
| 3 | Broadcast join / when to use it | #11: 6 of 10 | 4 of 4 (Q1 13, Q2 29/30, Q3 27, Q4 I4) | must |
| 4 | Data skew: what, how to fix (salting, broadcast) | #9: 6 of 10 | 3 of 4 full (Q1 8, Q3 19/43, Q4 B32/I9/A19) + Q2 mention | must |
| 5 | What is a shuffle, why costly, how to reduce it | inside #8 | 3 of 4 (Q2 29, Q3 4/22, Q4 B17/B18) | must |
| 6 | Optimize a slow Spark job | #34: 4 of 10 | 4 of 4 (Q1 14, Q2 30, Q3 4, Q4 I22/A10) | imp |
| 7 | cache vs persist | #46: 3 of 10 | 3 of 4 (Q1 7, Q2 5, Q4 B42) | imp (1 line) |
| 8 | Broadcast variables | inside #11 | 3 of 4 (Q1 13, Q2 10, Q4 I4/A17) | imp (1 line) |
| 9 | Join strategies (sort-merge vs broadcast hash) | inside #11 | D2 hints; Q4 I13 | imp (1 line) |
| 10 | reduceByKey vs groupByKey | R4 key fact 2 (D1) | 0 of 4 fresh lists (both only named as wide in Q1, Q4) | aware (1 line) |
| 11 | Adaptive Query Execution | none in R4 | 1 of 4 (Q4 I13) | aware (1 line + bank) |

## 3. Facts (each with its source)

Shuffle
1. "The shuffle is Spark's mechanism for re-distributing data so that it's grouped differently across partitions. This typically involves copying data across executors and machines" (D1).
2. "The Shuffle is an expensive operation since it involves disk I/O, data serialization, and network I/O"; map tasks write results "sorted based on the target partition and written to a single file"; "On the reduce side, tasks read the relevant sorted blocks" (D1). When data does not fit in memory Spark spills to disk (D1).
3. Operations that can cause a shuffle: repartition operations (`repartition`, `coalesce`), 'ByKey operations except counting (`groupByKey`, `reduceByKey`), joins (`cogroup`, `join`) (D1). DataFrame wide examples: `groupBy`, `join`, `sortBy`/`orderBy`, `distinct` (Q2, Q3).
4. Narrow: "each input partition contributes to at most one output partition" (Q2, Q3); examples `map`, `filter`, `union` (Q3, Q4). Wide: shuffles data across the network (Q1). A shuffle is a stage boundary (lesson 36; R4).
5. `spark.sql.shuffle.partitions` default **200**: "the number of partitions to use when shuffling data for joins or aggregations" (D2).
6. groupByKey: "If you are grouping in order to perform an aggregation ... using reduceByKey or aggregateByKey will yield much better performance" (D1). reduceByKey/aggregateByKey build their tables on the map side (D1). (DataFrame groupBy().agg() plans a partial aggregation before the exchange: standard Spark SQL behaviour, visible as `partial_sum` in explain.)

Repartition and coalesce
7. RDD `repartition`: "Reshuffle the data ... to create either more or fewer partitions and balance it across them. This always shuffles all data over the network." `coalesce`: "Decrease the number of partitions ... Useful for running operations more efficiently after filtering down a large dataset" (D1).
8. DataFrame `repartition`: "partitioned by the given partitioning expressions. The resulting DataFrame is hash partitioned"; `numPartitions` optional when columns are given; "If not specified, the default number of partitions is used" (D4).
9. DataFrame `coalesce`: "results in a narrow dependency, e.g. if you go from 1000 partitions to 100 partitions, there will not be a shuffle, instead each of the 100 new partitions will claim 10 of the current partitions. If a larger number of partitions is requested, it will stay at the current number"; a drastic coalesce to 1 means "your computation taking place on fewer nodes than you like (e.g. one node ...)"; "To avoid this, you can call repartition(). This will add a shuffle step" (D3).
10. Use coalesce before writing to avoid many small files; repartition to raise parallelism or balance before joins (Q3).
11. "we recommend 2-3 tasks per CPU core"; an OOM in a reduce task of groupByKey is fixed by increasing parallelism "so that each task's input set is smaller" (D6).

Joins and broadcast
12. `spark.sql.autoBroadcastJoinThreshold` default **10485760 (10 MB)**: "the maximum size in bytes for a table that will be broadcast to all worker nodes when performing a join"; -1 disables (D2).
13. Join hints `BROADCAST`, `MERGE`, `SHUFFLE_HASH`, `SHUFFLE_REPLICATE_NL`; with `BROADCAST` the hinted table is prioritized "even if the size ... is above" the threshold; no guarantee for every join type (D2).
14. `functions.broadcast(df)`: "Marks a DataFrame as small enough for use in broadcast joins" (D5).
15. Broadcasting the smaller DataFrame "removes the need for a shuffle of the larger DF" and "should also be more efficient than salting" (P2). Broadcast join is memory-intensive if the broadcast side is too large (Q3).
16. Broadcast variables: read-only values cached on every node, sent once instead of with every task (Q1, Q2, Q4). Tasks larger than about 20 KiB are worth optimizing, e.g. with broadcast (D6).

Skew
17. Skew: some partitions have significantly more data than others (Q1, Q3). Symptoms: slowness, OOM, disks filling; "a single task is processing 25 times more data than other tasks" seen in the Spark UI (P1).
18. Spark UI stage page shows summary metrics for all tasks: duration, shuffle read size/records, spill (memory, disk), also aggregated by executor (D8).
19. Salted join: add `floor(rand() * salt_count)` to the key of the skewed side; cross join the smaller side with `spark.range(salt_count)` so every salt has a copy; join on the salted key; result is correct if salting matches on both sides; the smaller side grows by the salt count (P2).
20. Salted aggregation: add a random salt, aggregate by (salt, key), then aggregate again by key; downside: many tiny tasks for non-skewed keys (P1). Isolated salting for a single hot value, e.g. NULL keys ("If 80% or more data has a single value") (P1).
21. AQE "is enabled by default since Apache Spark 3.2.0"; features: coalescing post-shuffle partitions (target `advisoryPartitionSizeInBytes` 64 MB), converting sort-merge join to broadcast join at runtime, skew join optimization that "dynamically handles skew in sort-merge join by splitting (and replicating if needed) skewed partitions" (D2).
22. Skewed partition = larger than `skewedPartitionFactor` (5.0) × median partition size **and** larger than `skewedPartitionThresholdInBytes` (256 MB) (D2, D7).
23. AQE handles skew only in shuffle-based joins (sort-merge, shuffle hash), not in broadcast joins; not for either side of a FULL OUTER join (D7).

Cache and persist
24. RDD `cache()` = `persist()` with the default level `MEMORY_ONLY` (D1). DataFrame `cache()` persists with **MEMORY_AND_DISK_DESER** (default changed in 3.0); `persist(level)` sets a chosen level (D9). Many lists say "cache = memory only": true for RDDs, not for DataFrames.

## 4. Practical notes (how real pipelines do it)
- First look at the Spark UI: the stage with the biggest shuffle read and the slowest task vs the median (D8, P1, Q3).
- Check for null or default keys first (guest checkouts with no customer_id); filter or handle them separately (P1 isolated salting).
- Small dimension table → broadcast join (automatic under 10 MB, or `broadcast()` hint) (D2, D5, P2).
- Two big tables with a hot key → AQE skew join (default on) first; salt manually when it is not enough or for skewed aggregations (D2, P1, P2).
- Write output with `coalesce` to avoid many tiny files; AQE also coalesces small post-shuffle partitions (Q3, D2).
- Cache only DataFrames reused by several actions (Q2, Q3).

## 5. Skip, or one line only
- Shuffle internals (sort-based shuffle manager, spill files, `spark.local.dir`, compression configs): skip.
- Custom partitioners, bucketing for joins: bucketing is in lesson 35; custom partitioners skip.
- Storage-level list (MEMORY_ONLY_SER, OFF_HEAP, replicated levels): skip; one line on defaults.
- Kryo serialization, executor sizing, dynamic allocation, GC tuning: skip (experienced-level).
- Join hints other than BROADCAST, shuffle hash join details, SHUFFLE_REPLICATE_NL: skip.
- Window-query hashing trick (P1): skip.
- Databricks-only defaults (30 MB adaptive broadcast threshold): do not teach.
