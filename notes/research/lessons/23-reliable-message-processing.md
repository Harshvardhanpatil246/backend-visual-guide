# Lesson 23 `reliable-message-processing`: At-Least-Once Delivery, Idempotent Consumers and DLQs (research note)

Base: R3 (`notes/research/R3-scale-design.md`) lesson L8 and rows #22 (idempotency, consumer side, 7 of 24 lists), #45 (dead-letter queue / poison messages, 2), #46 (delivery semantics / Kafka offset commit, 2), #47 (message ordering, 2). Key fact 6 of R3 (Kafka at-least-once by default, RabbitMQ redelivery, SQS "design your applications to be idempotent").
Scope: queues, producers, workers and acks are lesson 22 (link). Idempotency keys for HTTP requests are lesson 02 (link). Retry timing, backoff and jitter for calls are lesson 25 (one line). Kafka partitions and offsets in depth are lesson 38 (one line).
Fresh sources opened on 2026-12-30.

## 1. Sources opened (fresh)

Interview lists:

| # | Source | URL | What it gave |
|---|---|---|---|
| Q1 | dev.to: 20 backend interview questions (R3 S15) | https://dev.to/dexter10x/i-will-never-walk-into-a-backend-interview-without-solving-these-20-questions-4mep | Q8 idempotency for a payment retry (idempotency keys stored durably); Q18 "What happens if your Kafka consumer reads a message but fails to commit the offset?" (it gets the message again; processing must be idempotent); Q19 "How do you handle poison messages that repeatedly crash your workers?" (dead letter queues and retry limits); Q20 "How do you ensure messages are processed in the exact order they were sent?" (partitioning / routing keys send related messages to one consumer); Q17 RabbitMQ vs Kafka |
| Q2 | Internshala system design (R3 S5) | https://internshala.com/blog/system-design-interview-questions-and-answers/ | Q41 "What is a dead letter queue, and why is it important?" (holds messages that still fail after retries so they are not lost; space retries with growing delays; log and alert) |
| Q3 | DataCamp system design (R3 S2) | https://www.datacamp.com/blog/system-design-interview-questions | Q18 large-scale messaging: same key → same partition (per-key order), commit offsets after processing, at-least-once so consumers must be idempotent, retry topics then a dead-letter queue; Q5 notification service with idempotency keys against duplicate sends; Q21 orders: outbox table written in the same transaction |
| Q4 | Final Round AI backend (R3 S16) | https://www.finalroundai.com/blog/backend-developer-interview-questions | Q48 background jobs: retries with exponential backoff, failed jobs to dead letter queues, monitor backlogs |
| Q5 | DataCamp Kafka (R3 S23) | https://www.datacamp.com/blog/kafka-interview-questions | Q11 message loss prevention (disable auto commit, commit offsets after processing; acks=all; replication); Q18 ordering (same key → same partition; one thread per partition) |

Official docs and pattern write-ups:

| # | Source | URL |
|---|---|---|
| D1 | AWS SQS: at-least-once delivery | https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/standard-queues-at-least-once-delivery.html |
| D2 | AWS SQS: dead-letter queues | https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html |
| D3 | AWS SQS: exactly-once processing (FIFO) | https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/FIFO-queues-exactly-once-processing.html |
| D4 | AWS SQS: visibility timeout (opened for lesson 22) | https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html |
| D5 | RabbitMQ: consumer acknowledgements and publisher confirms | https://www.rabbitmq.com/docs/confirms |
| D6 | RabbitMQ: dead letter exchanges | https://www.rabbitmq.com/docs/dlx |
| D7 | Confluent: Kafka delivery semantics | https://docs.confluent.io/kafka/design/delivery-semantics.html |
| D8 | microservices.io: Idempotent Consumer | https://microservices.io/patterns/communication-style/idempotent-consumer.html |
| D9 | microservices.io: Transactional Outbox | https://microservices.io/patterns/data/transactional-outbox.html |
| D10 | Celery: Tasks (retries, acks_late) | https://docs.celeryq.dev/en/stable/userguide/tasks.html |
| D11 | Apache Kafka: Introduction (opened for lesson 22) | https://kafka.apache.org/intro |

## 2. Ranked questions

| Rank | Question | R3 count | Fresh check | Tag |
|---|---|---|---|---|
| 1 | How do you make a consumer idempotent / handle duplicate messages? | #22: 7 of 24 (S5,7,15,16,17,18,19) | Q1, Q3; D1, D5, D8 | imp |
| 2 | What is a dead-letter queue? How do you handle poison messages? | #45: 2 (S5,15) | Q1, Q2, Q3, Q4; D2, D6 | aware (but asked as a follow-up in every queue design) |
| 3 | At-most-once vs at-least-once vs exactly-once; what if a consumer fails to commit/ack? | #46: 2 (S15,23) | Q1, Q3, Q5; D7 | aware |
| 4 | How do you keep messages in order? | #47: 2 (S15,23) | Q1, Q3, Q5; D4, D11 | aware |
| 5 | Outbox pattern (save to DB and publish reliably) | not ranked | Q3; D9 | one line |

## 3. Facts (each with its source)

Why duplicates happen
1. RabbitMQ: unacknowledged deliveries are requeued when the consumer's channel or connection closes; redeliveries carry `redeliver = true`; "consumers must be prepared to handle redeliveries and otherwise be implemented with idempotence in mind"; a consumer can receive a message previously delivered to another consumer (D5).
2. RabbitMQ automatic ack mode is "fire-and-forget" and "should be considered unsafe" (D5).
3. SQS standard: a copy of a message on an unavailable server may not be deleted, so "you might get that message copy again"; "Design your applications to be idempotent" (D1). If a message is not deleted before the visibility timeout ends, it becomes visible again and can be received again (D4).
4. Celery with `acks_late`: "the task may be executed multiple times should the worker crash in the middle of execution"; "Make sure your tasks are idempotent" (D10).

Delivery guarantees
5. At most once: "Messages are delivered once, and if there is a system failure, messages may be lost and are not redelivered." At least once: "delivered one or more times." Exactly once: "delivered once and only once" (D7).
6. "by default Kafka guarantees at-least-once delivery" (D7).
7. Commit the position before processing and crash → those messages are not processed (at-most-once). Process, then crash before committing → "the new process that takes over may process some messages a second time" (at-least-once) (D7).
8. Kafka's exactly-once uses an idempotent producer and transactions inside Kafka; coordinating with outside systems is "challenging" (D7). SQS FIFO avoids duplicates on retried sends within a 5-minute deduplication interval using a deduplication ID (D3). So exactly-once end to end in practice = at-least-once delivery + an idempotent consumer (D8, D1).

Idempotent consumer
9. Record the IDs of processed messages in the database, inside the same transaction as the business update; with `(subscriberId, messageID)` as primary key, "the INSERT will fail if the message has been already processed"; or store the IDs in the business entities (D8).
10. Outbox: store the outgoing message in an outbox table in the same transaction as the business change; a relay publishes it; "Messages are guaranteed to be sent if and only if the database transaction commits"; the relay "might publish a message more than once", so consumers must be idempotent (D9).

Retries, poison messages, DLQ
11. SQS DLQ: `maxReceiveCount` = number of times a consumer can receive a message before it moves to the DLQ (set via the redrive policy); set it high enough for sufficient retries; inspect messages and logs; move messages back with DLQ redrive; set the DLQ retention longer than the source queue's (D2). A CloudWatch alarm can watch the DLQ (D2).
12. RabbitMQ dead-lettering happens when a message is rejected with `requeue=false`, expires by TTL, exceeds a queue length limit, or exceeds a quorum queue's `delivery-limit`; a dead letter exchange is a normal exchange (D6).
13. Poison messages crash workers repeatedly; dead letter queues and retry limits stop the loop (Q1). DLQ holds messages that still fail after retries so they are not lost; alert on it (Q2).
14. Celery retries: `autoretry_for`, `retry_backoff` (exponential), `retry_backoff_max` (default 600 s), `retry_jitter` (default True), `max_retries` default 3 (D10).

Ordering
15. Kafka: events with the same key go to the same partition and are read in the order written (D11; Q5). One consumer thread per partition keeps the order (Q5).
16. SQS FIFO: messages with the same message group ID are processed in strict sequence (D4). AWS: do not use a DLQ with a FIFO queue if you must keep the exact order (D2).

## 4. Practical notes (real projects)

- `processed_messages(msg_id PRIMARY KEY)`: insert + business update in one transaction; a duplicate-key error means skip and ack.
- Upsert by business key: `INSERT ... ON CONFLICT (order_id) DO NOTHING / DO UPDATE`; prefer "set status = 'paid'" over "balance = balance - 500".
- External side effects (payment refund, email provider): pass the message id as the provider's idempotency key (lesson 02).
- Data pipelines: re-runs overwrite a partition or MERGE by key instead of appending.
- Alert when the DLQ is not empty; fix the bug or data; redrive.

## 5. Skip / one line

- Kafka transactions, idempotent producer config, `isolation.level`: skip (lesson 38 at most).
- Two-phase commit, sagas: lesson 24 one line.
- Backoff math and jitter: lesson 25.
- SQS FIFO throughput modes, RabbitMQ quorum queue internals: skip.
