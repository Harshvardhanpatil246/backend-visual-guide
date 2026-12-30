# Lesson 09 `realtime-webhooks`: Polling, SSE, WebSockets and Webhooks (research note)

Base: R1 (`notes/research/R1-web-api.md`) lesson L9 and rows #20 (WebSockets / real-time, 6 of 18 lists), #21 (webhooks, 6), #42 (streaming responses, 1 + roadmap nodes), #14 (long-running / async, 8; context only).
Scope cut by the lead: the "202 Accepted + job id + status URL + queue" pattern belongs to lesson 22 (one line here).
Fresh sources opened on 2026-12-30.

## 1. Sources opened (fresh)

Interview lists (in R1's base):

| # | Source | URL | What it gave |
|---|---|---|---|
| Q1 | roadmap.sh backend questions (S1) | https://roadmap.sh/questions/backend | "What are webhooks and how have you implemented them?" (user-defined HTTP callbacks triggered by an event; secure the endpoint); "How would you architect a backend to support real-time data synchronization across devices?" (socket-based bidirectional channels, pub/sub with Redis or Kafka); "long-running processes in web requests" (queue + worker; lesson 22) |
| Q2 | DataCamp REST (S3) | https://www.datacamp.com/blog/rest-api-interview-questions | Q39 "How do you implement webhook signature verification?" (HMAC-SHA256 of the payload with a shared secret, constant-time compare); Q44 "When should you use WebSockets versus SSE?" (bidirectional vs server-to-client; manual vs automatic reconnection; binary yes vs no; SSE for notifications, feeds, tickers; WebSockets for chat, games, collaborative editing); Q33 long-running = 202 + polling a status URL (lesson 22) |
| Q3 | Unstop backend (S10) | https://unstop.com/blog/backend-interview-questions | Q27 "What are web sockets?" (bidirectional over one persistent connection; server upgrades the HTTP connection; chat, stock prices, games); Q45 "What are webhooks, and how do they work?" (event-driven callback; HTTP POST with the data) |
| Q4 | Final Round AI backend (S15) | https://www.finalroundai.com/blog/backend-developer-interview-questions | Q47 "What are webhooks and how do you implement them securely?" (HMAC signature, HTTPS, retries with exponential backoff); Q53 "How would you implement a real-time chat system?" (WebSockets + message queues, presence, scaling with sticky sessions or broadcasting) |

Official docs and practical guides:

| # | Source | URL |
|---|---|---|
| D1 | MDN: Using server-sent events | https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events/Using_server-sent_events |
| D2 | MDN: The WebSocket API | https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API |
| D3 | RFC 6455 The WebSocket Protocol | https://www.rfc-editor.org/rfc/rfc6455.html |
| D4 | javascript.info: Long polling | https://javascript.info/long-polling |
| D5 | Stripe: Receive Stripe events in your webhook endpoint | https://docs.stripe.com/webhooks |
| D6 | GitHub: Best practices for using webhooks | https://docs.github.com/en/webhooks/using-webhooks/best-practices-for-using-webhooks |
| D7 | Claude API: Streaming messages (SSE token streaming) | https://platform.claude.com/docs/en/build-with-claude/streaming |
| D8 | FastAPI: WebSockets | https://fastapi.tiangolo.com/advanced/websockets/ |
| D9 | FastAPI: Custom response (StreamingResponse) | https://fastapi.tiangolo.com/advanced/custom-response/ |
| D10 | FastAPI: Server-Sent Events (EventSourceResponse) | https://fastapi.tiangolo.com/tutorial/server-sent-events/ |

## 2. Ranked questions

| Rank | Question | R1 count | Fresh check | Tag |
|---|---|---|---|---|
| 1 | What are WebSockets? When to use them (vs HTTP, vs SSE)? | 6 (S1,S3,S10,S11,S14,S15) | 4 (Q1,Q2,Q3,Q4) | imp |
| 2 | What are webhooks? How do you implement and secure them? | 6 (S1,S2,S3,S7,S10,S15) | 4 (Q1,Q2,Q3,Q4) | imp |
| 3 | WebSockets vs SSE | inside #1 | 1 (Q2) | imp |
| 4 | Webhook signature verification | inside #2 | 2 (Q2,Q4) | imp |
| 5 | Design a real-time chat / real-time sync across devices | inside #1 | 2 (Q1,Q4) | imp |
| 6 | Streaming responses (how LLM APIs stream tokens) | 1 (S18) + roadmap nodes | D7 | aware (AI-engineering relevant) |
| 7 | Short polling vs long polling | roadmap nodes (S19) | D4 | core |

## 3. Facts (each with its source)

Polling
1. Short polling asks at fixed intervals: updates arrive late (up to the interval) and most requests find nothing, which wastes server work (D4).
2. Long polling: the server holds the request open until a message is available; the client immediately sends a new request. Good when messages are rare; for frequent messages prefer SSE or WebSockets (D4).

Server-sent events
3. The server responds with MIME type `text/event-stream`; browsers read it with `EventSource`; "This is a one-way connection, so you can't send events from a client to a server." (D1)
4. The browser reconnects automatically; `retry:` sets the reconnection delay in ms; `id:` sets the last event ID (D1).
5. Without HTTP/2 the limit is 6 open SSE connections per browser per domain; with HTTP/2 the stream limit is negotiated (default 100) (D1).
6. LLM APIs stream with SSE: set `"stream": true`; events flow `message_start` → `content_block_start` → many `content_block_delta` (with `text_delta`) → `content_block_stop` → `message_delta` → `message_stop`, plus `ping` events (D7).
7. FastAPI: `EventSourceResponse` from `fastapi.sse` (added in FastAPI 0.135.0) streams items as `text/event-stream` (D10); `StreamingResponse` streams any generator (D9).

WebSockets
8. Two-way interactive session between browser and server; send and receive without polling (D2). The handshake is an HTTP Upgrade request (`Upgrade: websocket`, `Connection: Upgrade`, `Sec-WebSocket-Key`); the server answers `101 Switching Protocols`; afterwards data travels as frames in both directions over the same TCP connection (D3).
9. The browser `WebSocket` interface has no backpressure (D2). Reconnection is manual; WebSockets carry binary as well as text (Q2).
10. FastAPI: `@app.websocket("/ws")`, `await websocket.accept()`, `receive_text()` / `send_text()`; a closed connection raises `WebSocketDisconnect` (D8).
11. Real-time sync across devices / servers: socket channels plus pub/sub (Redis, Kafka) to fan out (Q1); chat at scale: sticky sessions or broadcasting (Q4).

Webhooks
12. A webhook is a user-defined HTTP callback: when an event happens, the provider sends an HTTP POST with the event to your registered HTTPS URL (Q1, Q3; D5).
13. Verify every delivery: Stripe signs with the `Stripe-Signature` header (timestamp `t` and `v1` = HMAC with SHA-256 over `t.` + raw body, using the endpoint secret); use the **raw** body; constant-time comparison; reject old timestamps (default tolerance 5 minutes) against replay (D5). GitHub: use a high-entropy secret to validate deliveries, use HTTPS (D6).
14. Return 2xx quickly before complex logic (D5); GitHub: respond with 2xx within 10 seconds and queue the work (D6); Stripe: process events with an asynchronous queue (D5).
15. Expect duplicates: log processed event IDs and skip repeats (D5); GitHub's `X-GitHub-Delivery` is unique per event and kept on redelivery (D6).
16. No ordering guarantee; do not use `created` to order or dedupe (D5).
17. Stripe retries live-mode deliveries for up to three days with exponential backoff (D5); GitHub: redeliver missed webhooks after downtime (D6).

## 4. Practical notes (real projects)

- Food-delivery order tracking: SSE (`/orders/{id}/events`) or a WebSocket if the app also sends (chat with the rider/restaurant).
- AI chat assistant: backend calls the LLM with `stream: true` and relays deltas to the app over SSE.
- Webhook receiver in FastAPI: read `await request.body()` (raw), verify with the provider SDK (`stripe.Webhook.construct_event`), skip seen event IDs, enqueue, return 200.
- Multiple API servers holding WebSockets: publish messages through Redis pub/sub so every server can push to its connected users.

## 5. Skip / one line

- 202 Accepted + job status + queue: lesson 22 (one line).
- WebTransport, WebSocketStream, Socket.IO internals, MQTT/CoAP IoT protocols, CRDTs/Operational Transformation: skip.
- HTTP/2 server push: skip.
