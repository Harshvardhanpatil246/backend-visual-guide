# Lesson 38 `kafka-basics`: Kafka: Topics, Partitions, Offsets and Consumer Groups (research note)

Base: R4 (`notes/research/R4-data-eng.md`) lesson L7 and rows #1 (what is Kafka, why, use cases: 7 of 8 Kafka-pool lists: 17, 18, 19, 20, 1, 11, 12; the most-asked DE question), #26 (parts: broker, producer, consumer, topic: 4 of 8), #27 (replication, leader/follower, ISR: 4 of 8), #35 (partitions, key → partition: 3 of 8), #36 (consumer groups, more consumers than partitions: 3 of 8), #37 (offsets: 3 of 8), #38 (delivery semantics: 3 of 8), #39 (Kafka vs RabbitMQ: 3 of 8), #40 (retention, compaction: 3 of 8), #41 (ZooKeeper vs KRaft: 3 of 8), #57 (ordering: 2 of 8), #58 (consumer lag, acks: 2 of 8). R4 key facts 3 and 4.
Links: lesson 22 (queues, work queue vs pub/sub), lesson 23 (at-least-once, idempotent consumers, DLQ, ordering by key), lesson 40 (CDC into Kafka, exactly-once results), lesson 37/36 (Spark), lesson 35 (Avro for Kafka messages).
Fresh sources opened on 2026-12-30. Docs version shown: Apache Kafka 4.4.

## 1. Sources opened (fresh)

Interview lists:

| # | Source | URL | What it gave |
|---|---|---|---|
| Q1 | DataCamp: Kafka interview questions (R4 #17) | https://www.datacamp.com/blog/kafka-interview-questions | 20 questions: Q1 what is Kafka; Q3 partitions; Q4 why Kafka over others; Q6 more partitions; Q7 four components; Q8 log compaction; Q9 partitions vs replicas; Q11 message-loss prevention (acks=all, replication.factor, min.insync.replicas, commit after processing); Q12 Kafka vs RabbitMQ (log + retention + replay vs queue that deletes on consume); Q14 ZooKeeper (KRaft replaces it); Q16 leader vs follower; Q18 ordering (same key → same partition; order within a partition); Q19 ISR and AR |
| Q2 | dev.to (H. Chawla): Kafka questions for data engineers (R4 #18) | https://dev.to/hiteshchawla/kafka-interview-questions-for-data-engineer-8oh | 33 questions: Q1 what is Kafka; Q2 vs traditional queue; Q4/5 partitions; Q7 partition = hash(key) mod partitions, no key → spread; Q9 consumer group (one consumer per partition in a group); Q10 more consumers than partitions → idle; Q11/12 offsets in `__consumer_offsets`; Q13/14 delivery semantics; Q16–18, 20 replication, leader failover, ISR; Q21 acks; Q22 ordering; Q24 reprocess by resetting offsets; Q25 vs RabbitMQ; Q26/27 Kafka in ETL, with Spark/Flink; Q30 consumer lag; Q31 compaction; Q32 retention by time or size |
| Q3 | Internshala: Top 45 Kafka questions (R4 #19) | https://internshala.com/blog/kafka-interview-questions-and-answers/ | 45 questions: Q1–7 components, topic, partition, broker, producer, consumer, consumer group; Q10 offset; Q11 storage; Q12 replication; Q14 KRaft vs ZooKeeper; Q15 uses; Q18 compaction; Q20 acks; Q24 delivery semantics; Q25 consumer lag; Q31/33 broker or leader failure; Q35 rebalancing |
| Q4 | upGrad: Kafka questions for freshers (R4 #20) | https://www.upgrad.com/blog/kafka-interview-questions-and-answers | 20 questions: Q1/2 what and why; Q4 how Kafka works; Q5 four components; Q7 offset; Q8 consumer group; Q9/18 ZooKeeper; Q10 leader and follower; Q12/15 vs traditional messaging |

Docs and practical sources:

| # | Source | URL |
|---|---|---|
| D1 | Apache Kafka: Introduction | https://kafka.apache.org/intro |
| D2 | Apache Kafka 4.4: Design (consumer position, pull, delivery semantics, replication, compaction) | https://kafka.apache.org/44/design/design/ |
| D3 | Apache Kafka 4.4: consumer configs | https://kafka.apache.org/44/configuration/consumer-configs/ |
| D4 | Apache Kafka 4.4: producer configs | https://kafka.apache.org/44/configuration/producer-configs/ |
| D5 | Apache Kafka 4.4: broker configs | https://kafka.apache.org/44/configuration/broker-configs/ |
| D6 | Confluent: topic configs | https://docs.confluent.io/platform/current/installation/configuration/topic-configs.html |
| D7 | Confluent: consumer design (groups, offsets, `__consumer_offsets`) | https://docs.confluent.io/kafka/design/consumer-design.html |
| D8 | Confluent: Kafka consumer (idle consumers, rebalancing, at-least-once) | https://docs.confluent.io/platform/current/clients/consumer.html |
| D9 | Confluent: Python client (confluent-kafka) overview | https://docs.confluent.io/kafka-clients/python/current/overview.html |
| D10 | Spark: Structured Streaming + Kafka integration | https://spark.apache.org/docs/latest/streaming/structured-streaming-kafka-integration.html |
| D11 | Apache Kafka 4.0.0 release announcement (2025-03-18) | https://kafka.apache.org/blog/2025/03/18/apache-kafka-4.0.0-release-announcement/ |

## 2. Ranked questions

| Rank | Question | Base count (R4) | Fresh check (Q1–Q4) | Tag |
|---|---|---|---|---|
| 1 | What is Kafka, why use it, use cases | #1: 7 of 8 | 4 of 4 | must |
| 2 | Kafka parts: broker, topic, partition, producer, consumer | #26: 4 of 8 | 4 of 4 | must |
| 3 | Replication: leader, follower, ISR, leader failure | #27: 4 of 8 | 4 of 4 | must (1 step) |
| 4 | Offsets: what, where stored, how a consumer resumes | #37: 3 of 8 | 4 of 4 | imp |
| 5 | Consumer groups; more consumers than partitions | #36: 3 of 8 | 4 of 4 (idle case: Q2 Q10; D8) | imp |
| 6 | Partitions: why; how a key picks one | #35: 3 of 8 | 4 of 4 (key: Q2 Q7, Q3 Q5, Q1 Q18) | imp |
| 7 | Message ordering | #57: 2 of 8 | 4 of 4 (Q1 Q18, Q2 Q22, Q3 Q3/Q5, Q4 Q16) | imp |
| 8 | Kafka vs RabbitMQ / traditional queue | #39: 3 of 8 | 3 of 4 (Q1 Q12, Q2 Q2/Q25, Q4 Q12/Q15) | imp |
| 9 | ZooKeeper vs KRaft | #41: 3 of 8 | 3 of 4 (Q1 Q14, Q3 Q14, Q4 Q9/Q18) | imp (1 line) |
| 10 | Retention and log compaction | #40: 3 of 8 | 3 of 4 (Q1 Q8/Q15, Q2 Q31/Q32, Q3 Q11/Q18) | imp (1 step) |
| 11 | acks (0, 1, all) | #58: 2 of 8 | 3 of 4 (Q1 Q11, Q2 Q21, Q3 Q20) | aware (1 line) |
| 12 | Delivery semantics | #38: 3 of 8 | 2 of 4 (Q2 Q13/Q14, Q3 Q24/Q37) | link lesson 23 |
| 13 | Consumer lag | #58: 2 of 8 | 2 of 4 (Q2 Q30, Q3 Q25/Q39) | aware |
| 14 | Replay / reprocess old data | inside #1 and #40 | Q2 Q24; Q1 Q1 answer | imp (in retention step) |

## 3. Facts (each with its source)

What Kafka is
1. Three capabilities: publish and subscribe to streams of events, store them "durably and reliably for as long as you want", and process them "as they occur or retrospectively" (D1).
2. An event has "a key, value, timestamp, and optional metadata headers"; producers and consumers "are fully decoupled and agnostic of each other"; topics are "always multi-producer and multi-subscriber" (D1).
3. "events are not deleted after consumption"; retention is set "through a per-topic configuration setting" (D1).
4. Uses: real-time payments, tracking vehicles and shipments, IoT sensors, reacting to customer orders, connecting data across divisions, data platforms, event-driven architectures and microservices (D1). In ETL: a buffer and ingestion layer; Spark or Flink process the streams (Q2 Q26/Q27).

Topics, partitions, keys, ordering
5. A topic is spread over partitions ("buckets") on different brokers (D1).
6. "Events with the same event key (e.g., a customer or vehicle ID) are written to the same partition", and consumers read a partition's events "in exactly the same order as they were written" (D1). Ordering holds within a partition only (R4 key fact 3; Q1 Q18).
7. Producer: "If no partition is specified but a key is present, choose a partition based on a hash of the key"; no key → a sticky partition that changes after `batch.size` bytes (D4). Q2: hash(key) mod number of partitions. Adding partitions changes which partition a key maps to (Q1 Q6 discusses implications).

Offsets and consumer groups
8. "the position of a consumer in each partition is just a single integer, the offset of the next message to consume" — cheap acknowledgements; "A consumer can deliberately rewind back to an old offset and re-consume data" (D2). Consumers pull (D2).
9. Offsets are stored in the internal `__consumer_offsets` topic "for each consumer group, partition and consumer"; "the committed offset refers to the next offset the consumer intends to read"; after reassignment "the initial position is set to the last committed offset" (D7).
10. Consumer defaults: `enable.auto.commit` = true, `auto.commit.interval.ms` = 5000 (5 s), `auto.offset.reset` = latest (options earliest, latest, by_duration, none), `group.id` identifies the group (D3).
11. "Each partition is consumed by exactly one consumer within each consumer group at any given time" (D7). More consumers than partitions: "extra consumers can sit idle" (D8; Q2 Q10). When consumers join or leave, Kafka reassigns partitions (rebalance) (D8). Topics are multi-subscriber, so each group reads the full topic independently (D1 + D7 "within each consumer group").
12. Delivery: "Kafka guarantees at-least-once delivery by default" (D2); auto-commit "can give you at-least-once delivery" if all records from each poll are processed (D8). The Python client: "no delivery guarantee by default" unless offsets are stored after processing (D9).

Brokers and replication
13. "each partition in Kafka has a single leader and zero or more followers"; the leader tracks the in-sync replicas (ISR); a message is committed when all ISR have it (D2). "A common production setting is a replication factor of 3" (D1). Broker `default.replication.factor` default is 1 (D5).
14. Producer `acks` default "all" (leader waits for the full ISR); `acks=1` leader only; `acks=0` no wait. `enable.idempotence` default true (D4). `min.insync.replicas` default 1 (D5, D6).
15. Kafka 4.0 (2025-03-18) is "the first major release to operate entirely without Apache ZooKeeper", running in KRaft mode by default (D11). Many question lists still describe ZooKeeper: teach it as how Kafka used to work (R4 key fact 4).

Retention, compaction, replay
16. `retention.ms` default 604800000 (7 days); `retention.bytes` default -1 (no size limit); `cleanup.policy` default delete (or compact) (D6). Broker `log.retention.hours` default 168 (D5).
17. "Log compaction ensures that Kafka will always retain at least the last known value for each message key" within a partition (D2).
18. Reprocess old data by resetting the consumer group's offsets (Q2 Q24; D2 rewind).
19. Kafka vs RabbitMQ: Kafka keeps a durable log for a retention period, consumers pull and can replay; RabbitMQ is a queue with routing and acks that removes messages once consumed (Q1 Q12; Q2 Q2/Q25).

Python and Spark
20. confluent-kafka: `Producer(conf)` with `bootstrap.servers`; `produce(topic, key=..., value=..., callback=...)`; `flush()`. `Consumer(conf)` with `bootstrap.servers`, `group.id`, `auto.offset.reset`; `subscribe(topics)`; `poll(timeout=1.0)`; check `msg.error()`; `close()` (D9).
21. Spark: `spark.readStream.format("kafka").option("kafka.bootstrap.servers", ...).option("subscribe", "topic1").load()`; `startingOffsets` default latest for streaming, earliest for batch; Spark tracks offsets itself (checkpoint) and does not commit to Kafka (D10).

## 4. Practical notes
- Typical data path: app services produce events (UPI payments, orders, clickstream) → Kafka topic → several consumer groups: a fraud or alert service, a Spark/Flink job writing to the lake, a notification service. Each group reads everything at its own pace (D1, D10, Q2 Q26/Q27).
- Choose the key by what must stay in order: all events of one user or one order use that id as the key (D1, D4).
- Partitions cap the parallelism of one group: at most one active consumer per partition (D7, D8).
- Replay after a bug: fix the consumer, reset its group's offsets to an earlier point, re-read, and make writes idempotent so the re-run does not double count (D2, Q2 Q24, lesson 40).
- Watch consumer lag (latest offset − committed offset) to see if consumers keep up (Q2 Q30).

## 5. Skip, or one line only
- ZooKeeper internals, controller election, KRaft quorum details: one line only.
- ISR expansion, unclean leader election, under-replicated partitions, zero-copy, page cache: skip (experienced level).
- Kafka Streams, ksqlDB, Kafka Connect, Schema Registry: names only (Connect and Debezium in lesson 40; Avro in lesson 35).
- Idempotent producer and transactions: lesson 40 (exactly-once results).
- Rebalance protocols (KIP-848), static membership, partition assignors: skip.
- Message size limits, compression codecs, segment tuning: skip.
