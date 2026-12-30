# Lesson 22 `queues-background-workers`: Message Queues and Background Workers (research note)

Base: R3 (`notes/research/R3-scale-design.md`) lesson L7 and rows #3 (message queues, 15 of 24 lists), #17 (background jobs, 8), #30 (sync vs async, 5), #24 (event-driven, 6), #37 (Kafka vs RabbitMQ, 4), #41 (queue vs pub/sub, 3); R1 (`notes/research/R1-web-api.md`) row #14 (long-running operations / sync vs async APIs, 8 of 18) and the "202 Accepted + job id + status URL" part of R1 L9 (lesson 09 links here).
Scope: delivery guarantees, duplicates, retries and dead-letter queues belong to lesson 23 (one line here). Kafka internals belong to lesson 38 (one line here).
Fresh sources opened on 2026-12-30.

## 1. Sources opened (fresh)

Interview lists:

| # | Source | URL | What it gave |
|---|---|---|---|
| Q1 | roadmap.sh backend questions (R1 S1 / R3 S7) | https://roadmap.sh/questions/backend | "Can you explain the use and benefits of a message queue in a distributed system?"; "What methods can you use for managing background tasks?" (task queues + workers, job frameworks, cron, in-process threads); "Explain how you would deal with long-running processes in web requests" (queue the work, acknowledge at once, worker picks it up, client waits for a completion event) |
| Q2 | DataCamp system design (R3 S2) | https://www.datacamp.com/blog/system-design-interview-questions | Design a notification service (producers enqueue, a worker per channel calls the provider; a slow provider does not block the app); distributed job scheduler (jobs pushed onto a queue, worker pools pull them); video transcoding by a worker fleet pulling jobs from a queue; real-time UI updates via pub/sub |
| Q3 | Final Round AI backend (R1 S15 / R3 S16) | https://www.finalroundai.com/blog/backend-developer-interview-questions | Q21 "Describe your experience with message queues and event-driven architecture" (RabbitMQ, Kafka); Q48 "How do you handle background job processing and task queues?" (Celery with Redis as broker, priorities, retries with backoff, dead letter queues, monitor backlog) |
| Q4 | Unstop backend (R1 S10 / R3 S18) | https://unstop.com/blog/backend-interview-questions | Q25 sync vs async; Q35 "What is an event-driven architecture?" (producers emit events, a broker such as Kafka or RabbitMQ distributes them, consumers react); Q47 "What are background jobs, and why are they needed?" (emails, reports; keeps the app responsive); Q64 how Kafka works |
| Q5 | Internshala system design (R3 S5) | https://internshala.com/blog/system-design-interview-questions-and-answers/ | Q15 "Explain the role of a message queue in a system" (async, less coupling, scalability, reliability); Q38 sync vs async communication; Q41 dead letter queue (lesson 23) |
| Q6 | system-design-primer, Asynchronism (R3 S4) | https://github.com/donnemartin/system-design-primer | message queues vs task queues, back pressure (503 when full), when async is the wrong choice |

Official docs:

| # | Source | URL |
|---|---|---|
| D1 | MDN: 202 Accepted | https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/202 |
| D2 | RabbitMQ: AMQP 0-9-1 model explained | https://www.rabbitmq.com/tutorials/amqp-concepts |
| D3 | RabbitMQ tutorial 2: Work queues (Python) | https://www.rabbitmq.com/tutorials/tutorial-two-python |
| D4 | RabbitMQ tutorial 3: Publish/Subscribe (Python) | https://www.rabbitmq.com/tutorials/tutorial-three-python |
| D5 | AWS SQS: visibility timeout | https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html |
| D6 | Apache Kafka: Introduction | https://kafka.apache.org/intro |
| D7 | Celery: Introduction | https://docs.celeryq.dev/en/stable/getting-started/introduction.html |
| D8 | Celery: First steps | https://docs.celeryq.dev/en/stable/getting-started/first-steps-with-celery.html |
| D9 | Celery: Calling tasks | https://docs.celeryq.dev/en/stable/userguide/calling.html |
| D10 | Celery: Tasks (built-in states, acks_late) | https://docs.celeryq.dev/en/stable/userguide/tasks.html |
| D11 | Celery: celery.result (AsyncResult) | https://docs.celeryq.dev/en/stable/reference/celery.result.html |
| D12 | RQ documentation | https://python-rq.org/docs/ |
| D13 | FastAPI: Background Tasks | https://fastapi.tiangolo.com/tutorial/background-tasks/ |

## 2. Ranked questions

| Rank | Question | Base count | Fresh check | Tag |
|---|---|---|---|---|
| 1 | What is a message queue? Why/when use one (Kafka, RabbitMQ)? | R3 #3: 15 of 24 (S1,3,4,5,7,9,12,14,15,16,17,18,19,20,23) | Q1, Q2, Q3, Q5, Q6 | must |
| 2 | How do you handle a long-running process in a web request (sync vs async API)? | R1 #14: 8 of 18 (S1,3,7,8,9,14,16,18) | Q1; D1 | must |
| 3 | Background jobs / task queues: what, why, how | R3 #17: 8 of 24 (S2,3,4,7,15,16,18,19) | Q1, Q3, Q4 | imp |
| 4 | Event-driven architecture | R3 #24: 6 of 24 (S12,13,16,17,18,22) | Q3, Q4 | imp |
| 5 | Sync vs async communication | R3 #30: 5 of 24 (S1,5,8,12,22) | Q4, Q5 | imp |
| 6 | Kafka vs RabbitMQ | R3 #37: 4 of 24 (S1,12,15,23) | Q3 (experience with both); D2, D6 | aware |
| 7 | Queue vs pub/sub | R3 #41: 3 of 24 (S8,14,17) | D3, D4 | aware |
| 8 | What does 202 Accepted mean? | inside R1 #14 (DataCamp REST S3: 202 + polling a status URL) | D1 | core |

## 3. Facts (each with its source)

The pattern
1. Asynchronous workflows "help reduce request times for expensive operations that would otherwise be performed in-line" (Q6). Work queues: "avoid doing a resource-intensive task immediately and having to wait for it to complete"; the task is sent as a message and run later (D3).
2. Long-running work in a web request: queue it, acknowledge the client at once, let a worker do it, and notify on completion (Q1).
3. `202 Accepted`: the request "has been accepted for processing, but processing has not been completed or may not have started"; the task "may fail". It is "non-committal": "there is no way to later send an asynchronous HTTP response to indicate the outcome". MDN's example returns `{"taskId": "123", "monitorUrl": "http://example.com/tasks/123/status"}` so the client can track the task (D1). The status URL is a convention of the example, not part of the code's definition (D1).

Producer, broker, consumer, ack
4. Brokers receive messages from publishers (producers) and route them; queues store messages consumed by applications (consumers) (D2).
5. "a broker will only completely remove a message from a queue when it receives a notification for that message" (an ack); "If a consumer dies without sending an acknowledgement, the broker will redeliver it to another consumer" (D2).
6. Work queues: "By default, RabbitMQ will send each message to the next consumer, in sequence" (round robin); "If we are building up a backlog of work, we can just add more workers and that way, scale easily"; `prefetch_count=1` gives fair dispatch (D3).
7. SQS: a received message stays in the queue but becomes invisible for the visibility timeout (default 30 seconds, maximum 12 hours); if it is not deleted in time, it becomes visible again and another consumer can take it; the consumer deletes it after processing (D5).
8. SQS is at-least-once: a message can be delivered more than once (D5); the primer also says SQS "can have high latency and has the possibility of messages being delivered twice" and Redis as a simple broker "messages can be lost" (Q6). Details: lesson 23.

Queue vs pub/sub, Kafka
9. Work queue: "each task is delivered to exactly one worker". Publish/subscribe: "deliver a message to multiple consumers"; a fanout exchange "just broadcasts all the messages it receives to all the queues it knows" (D4; D2).
10. Event-driven: producers emit events, a broker distributes them, consumers react (Q4); producers and consumers are "fully decoupled and agnostic of each other" (D6).
11. Kafka: "events are not deleted after consumption"; topics are "multi-producer and multi-subscriber"; a retention period decides how long events are kept; events with the same key go to the same partition and are read in order (D6). One line only here: lesson 38 owns Kafka.

Tools (Python)
12. Celery: "Task queues are used as a mechanism to distribute work across threads or machines"; it talks to workers through a broker; RabbitMQ and Redis are feature-complete brokers, Amazon SQS is supported; "Dedicated worker processes constantly monitor task queues for new work" (D7). Start a worker with `celery -A tasks worker --loglevel=INFO` (D8).
13. Calling a task with `delay()` returns an `AsyncResult`; results are not enabled by default, a result backend must be configured to track state (D8). `delay` is a shortcut; `apply_async` takes options such as `countdown` (D9). Arguments are serialized; the default serializer is JSON (D9).
14. States: PENDING ("waiting for execution or unknown"), STARTED (not reported by default), SUCCESS, FAILURE, RETRY, REVOKED (D10). `AsyncResult(id)` exposes `.state`, `.ready()`, `.result`, `.get()` (D11). By default Celery acks a message just before running it; `acks_late` acks after the task returns (D10).
15. RQ: `q.enqueue(func, arg)` returns a `Job` (proxy to check the outcome); statuses include `queued`, `finished`, `failed`; `job_timeout`; `result_ttl` defaults to 500 seconds (D12).
16. FastAPI `BackgroundTasks` run after returning the response, in the same app, for small work such as an email; for heavy work in other processes or servers use Celery with RabbitMQ or Redis (D13).

Limits
17. Back pressure: if queues grow too large, limit the queue size; "Once the queue fills up, clients get a server busy or HTTP 503 status code to try again later" (Q6).
18. "inexpensive calculations and realtime workflows might be better suited for synchronous operations" since queues add delay and complexity (Q6).

## 4. Practical notes (real projects)

- AI call-transcription app: `POST /calls` saves the upload, enqueues `transcribe.delay(call_id)`, returns 202 with `job_id` and `status_url`; Celery workers run the speech model and LLM summary; `GET /jobs/{id}` returns the state.
- E-commerce/food delivery: order placed → publish `OrderPlaced`; email, inventory and analytics services consume their own copy.
- Status store: Celery result backend (Redis) or a `jobs` table with status `queued → running → done/failed`.
- Scale workers by queue length (backlog), separately from API servers.

## 5. Skip / one line

- Delivery semantics, duplicates, idempotent consumers, retries with backoff, DLQ: lesson 23 (one line).
- Kafka partitions, offsets, consumer groups: lesson 38 (one line).
- AMQP exchange types beyond fanout (direct, topic, headers), RabbitMQ clustering, SQS FIFO details, Celery beat/canvas/chords: skip.
- Back pressure: one line.
