/* Lesson 9: Real-Time Updates: Polling, SSE, WebSockets and Webhooks (research: notes/research/R1-web-api.md L9 + notes/research/lessons/09-realtime-webhooks.md) */
(() => {
  // --- Asha's app and a restaurant dashboard, the backend, an LLM API and a payment gateway ---
  const BASE = {
    cpad: { type: 'pad', pos: [-300, 50], size: [120, 120, 12], label: 'Clients' },
    laptop: { type: 'laptop', on: 'cpad', pos: [-330, 22], label: 'Restaurant', top: 'Orders' },
    phone: { type: 'phone', on: 'cpad', pos: [-255, 72], label: 'Asha\'s app' },
    bpad: { type: 'pad', pos: [0, 40], size: [150, 130, 12], label: 'Backend' },
    api: { type: 'server', on: 'bpad', pos: [5, 16], label: 'API server' },
  };
  const LINKS = { c1: { from: 'phone', to: 'api' }, c2: { from: 'laptop', to: 'api' } };
  const LLM = { llm: { type: 'chip', pos: [262, 100], size: [62, 62], top: 'LLM', label: 'LLM API' } };
  const PG = { pg: { type: 'cloud', pos: [258, -58], w: 112, top: 'Stripe', label: 'Payment gateway' } };
  const Q = { queue: { type: 'queue', pos: [130, 130], items: ['evt', 'evt'], slots: 3, label: 'Job queue', sub: 'lesson 22' } };
  const CARD = (title, icon, color, lines) => ({ type: 'card', pos: [-185, -95], title, icon, color, lines });

  BK.lesson({
    id: 'realtime-webhooks',
    summary: 'How a server tells a client, or another server, that something changed: short and long polling, server-sent events, WebSockets, and safe webhooks.',
    minutes: 9,
    pronounce: { EventSource: 'Event Source', EventSourceResponse: 'Event Source Response', WebSocket: 'Web Socket', WebSockets: 'Web Sockets', HMAC: 'H mac', 'SHA-256': 'shah 256', Redis: 'reddis', FastAPI: 'Fast A P I' },
    goals: [
      { text: 'Why plain HTTP cannot push', step: 1 },
      { text: 'Short polling vs long polling', step: 2 },
      { text: 'Server-sent events, and how LLM APIs stream tokens', step: 3 },
      { text: 'WebSockets and the HTTP Upgrade', step: 4 },
      { text: 'Webhooks done safely: signature, 2xx fast, dedupe', step: 5 },
      { text: 'The decision table', step: 6 },
    ],
    steps: [
      {
        short: 'The problem', kind: 'why', title: 'The server has news, but HTTP waits to be asked',
        body: [
          'Asha orders a dosa. The order goes from placed to cooking to out for delivery, and her app should show each change. But HTTP is request and response: the server can only answer, never start a conversation.',
          'So how does the app learn about a change the moment it happens? There are four answers: polling, server-sent events, WebSockets and, between servers, webhooks. Slow jobs that return 202 Accepted are lesson 22.',
        ],
        blocks: [{ type: 'layers', items: [
          { title: 'Polling', sub: 'the client keeps asking' },
          { title: 'Server-sent events', sub: 'the server streams to the client' },
          { title: 'WebSocket', sub: 'both sides talk any time' },
          { title: 'Webhook', sub: 'a server calls your server' }] }],
        scene: { ents: { ...BASE, api: { ...BASE.api, badge: 'cooking' },
            time: CARD('Order 501', 'clock', 'slate', ['10:02  placed', '10:05  cooking', '10:21  out for delivery', '10:40  delivered']),
            t1: { type: 'tag', of: 'phone', text: 'how does it find out?', tone: 'info', dx: 90, dy: -50 } },
          links: LINKS,
          flows: [
            { path: ['phone', 'api'], kind: 'req', label: 'GET /orders/501', back: { kind: 'res', label: '"placed"' }, every: 8 },
            { path: ['api', 'phone'], kind: 'fail', label: 'push? ✗', drop: true, delay: 4.5, every: 8 }] },
      },
      {
        short: 'Polling', kind: 'how', title: 'Short polling and long polling',
        body: [
          '**Short polling**: the app asks `GET /orders/501` every few seconds. It is simple and works everywhere, but most answers say "nothing new", and a change can wait a whole interval before the app sees it.',
          '**Long polling**: the server holds the request open until there is news or a timeout, then answers; the app asks again at once. Updates arrive almost instantly with far fewer empty replies. It suits rare updates.',
        ],
        blocks: [{ type: 'code', lang: 'http', lines: [
          'GET /orders/501      (every 5 s)',
          '→ 200 "cooking"     (no change)',
          '',
          'GET /orders/501/wait (held open)',
          '… 40 s later …',
          '→ 200 "out for delivery"'] }],
        scene: { ents: { time: null, t1: null,
            poll: CARD('One minute of polling', 'refresh', 'yellow', ['short: ask every 5 s', '       12 requests', '       11 say "nothing new"', 'long:  1 request, held open']) },
          flows: [
            { path: ['phone', 'api'], kind: 'req', count: 4, gap: 0.9, label: 'any news?', back: { kind: 'res', label: 'no' }, every: 10 },
            { path: ['laptop', 'api'], kind: 'req', label: 'wait for news', hold: 4, back: { kind: 'ok', label: 'out for delivery' }, delay: 1, every: 10 }] },
      },
      {
        short: 'SSE', kind: 'how', title: 'Server-sent events: one-way live updates',
        body: [
          'With **SSE**, the app opens one ordinary HTTP request and the server keeps the response open, writing events in the `text/event-stream` format. It is one-way, server to client, text only, and the browser\'s EventSource **reconnects by itself**.',
          'This is how LLM APIs stream answers: with `"stream": true`, tokens arrive as `content_block_delta` events until `message_stop`. In FastAPI, return an `EventSourceResponse`.',
        ],
        blocks: [
          { type: 'code', caption: 'An LLM stream on the wire (simplified).', lines: [
            'event: content_block_delta',
            'data: {"delta": {"text": "Your"}}',
            'event: content_block_delta',
            'data: {"delta": {"text": " dosa"}}',
            'event: message_stop'] },
        ],
        scene: { ents: { poll: null, ...LLM, phone: { state: 'hl' },
            sse: CARD('GET /orders/501/events', 'bell', 'purple', ['200 OK', 'Content-Type: text/event-stream', '', 'data: cooking', 'data: out for delivery']) },
          links: { m1: { from: 'api', to: 'llm' } },
          flows: [
            { path: ['api', 'phone'], kind: 'event', count: 3, gap: 0.9, labels: ['cooking', 'picked up', 'nearby'], every: 9 },
            { path: ['llm', 'api', 'phone'], kind: 'token', count: 4, gap: 0.45, labels: ['Your', ' dosa', ' is', ' coming'], delay: 4.5, every: 9 }] },
      },
      {
        short: 'WebSockets', kind: 'how', title: 'WebSockets: both sides talk any time',
        body: [
          'A **WebSocket** starts as an HTTP request with `Upgrade: websocket`. The server replies `101 Switching Protocols`, and the same TCP connection becomes a two-way channel: either side sends text or binary frames whenever it wants.',
          'Use it when the client also sends often: chat with the restaurant, multiplayer games, live collaborative editing. Each socket stays open on one server, so to reach users on other servers, publish through Redis pub/sub. Reconnecting is your job.',
        ],
        blocks: [{ type: 'code', lang: 'python', lines: [
          '@app.websocket("/ws/chat")',
          'async def chat(ws: WebSocket):',
          '    await ws.accept()',
          '    try:',
          '        while True:',
          '            msg = await ws.receive_text()',
          '            await room.broadcast(msg)',
          '    except WebSocketDisconnect: ...'] }],
        scene: { ents: { sse: null, llm: { state: 'dim' },
            hs: CARD('Opening handshake', 'plug', 'teal', ['GET /ws/chat HTTP/1.1', 'Upgrade: websocket', 'Connection: Upgrade', '← 101 Switching Protocols']) },
          links: { c1: { from: 'phone', to: 'api', anim: true, label: 'WebSocket' }, c2: { from: 'laptop', to: 'api', anim: true } },
          flows: [
            { path: ['phone', 'api', 'laptop'], kind: 'msg', label: 'extra chutney?', every: 8 },
            { path: ['laptop', 'api', 'phone'], kind: 'msg', label: 'sure!', delay: 2.6, every: 8 },
            { path: ['laptop', 'api', 'phone'], kind: 'msg', label: 'out in 5 min', delay: 5.2, every: 8 }] },
      },
      {
        short: 'Webhooks', kind: 'how', title: 'Webhooks: a server calls your server',
        body: [
          'A **webhook** flips the direction between servers. When Asha\'s payment succeeds, the payment gateway sends `POST /webhooks/stripe` to your URL with the event, instead of you polling it.',
          'Treat it as untrusted. **Verify the signature**: an HMAC-SHA256 of the raw body with your shared secret. **Return 2xx fast** and queue the work. **Dedupe by event ID**, because Stripe retries failed deliveries for up to three days. Never rely on event order.',
        ],
        blocks: [{ type: 'code', lang: 'python', caption: 'verify() wraps stripe.Webhook.construct_event (raw body + Stripe-Signature + secret).', lines: [
          '@app.post("/webhooks/stripe")',
          'async def hook(req: Request):',
          '    raw = await req.body()',
          '    event = verify(raw, req.headers)',
          '    if await seen(event["id"]):',
          '        return {"ok": True}',
          '    await queue.put(event)',
          '    return {"ok": True}  # 200 fast'] }],
        scene: { ents: { hs: null, llm: null, ...PG, pg: { ...PG.pg, state: 'hl' }, ...Q,
            wh: CARD('POST /webhooks/stripe', 'mail', 'green', ['Stripe-Signature: t=…,v1=5257…', '{ "id": "evt_1",', '  "type":', '  "payment_intent.succeeded" }']) },
          links: { c1: { anim: false, label: null }, c2: { anim: false }, w1: { from: 'pg', to: 'api', dashed: true }, q1: { from: 'api', to: 'queue' } },
          flows: [
            { path: ['pg', 'api'], kind: 'event', label: 'evt_1 + signature', back: { kind: 'ok', label: '200 fast' }, every: 10 },
            { path: ['api', 'queue'], kind: 'job', label: 'enqueue', delay: 1.6, every: 10 },
            { path: ['pg', 'api'], kind: 'event', label: 'evt_1 (retry)', back: { kind: 'ok', label: '200, seen' }, delay: 5, every: 10 }] },
      },
      {
        short: 'Which one?', kind: 'tradeoff', title: 'Choosing: the decision table',
        body: [
          'Ask two questions. Who needs to talk: only the server, or both sides? And is the other side a user\'s app or another server?',
          'Rare updates and the simplest code: polling. A one-way live feed, notifications or LLM tokens: SSE. Frequent messages both ways: WebSockets. Telling a partner\'s server that something happened: webhooks.',
        ],
        blocks: [{ type: 'table', head: ['Need', 'Use', 'Example'], rows: [
          ['Rare updates, simple', 'polling', 'report ready?'],
          ['Server → app, live', 'SSE', 'order tracking, LLM tokens'],
          ['Both ways, often', 'WebSocket', 'chat, games, live editing'],
          ['Server → server', 'webhook', 'payment succeeded']] }],
        scene: { ents: { wh: null, ...LLM,
            pick: CARD('Pick by direction', 'check', 'green', ['rare updates      → polling', 'server → app      → SSE', 'both ways, often  → WebSocket', 'server → server   → webhook']) },
          links: { m1: { from: 'api', to: 'llm' } },
          flows: [
            { path: ['api', 'phone'], kind: 'event', label: 'SSE', every: 9 },
            { path: ['laptop', 'api'], kind: 'msg', label: 'WebSocket', back: { kind: 'msg', label: 'WebSocket' }, delay: 2.2, every: 9 },
            { path: ['pg', 'api'], kind: 'event', label: 'webhook', back: { kind: 'ok', label: '200' }, delay: 4.5, every: 9 },
            { path: ['llm', 'api', 'phone'], kind: 'token', count: 3, gap: 0.4, label: 'token', delay: 6.5, every: 9 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['WebSockets and webhooks are each on six interview lists. Pick by direction, and for webhooks name the three safety rules.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'Polling asks repeatedly, server-sent events stream from server to client over one HTTP response, WebSockets keep a two-way connection open, and webhooks are HTTP callbacks from one server to another when an event happens.' },
          { type: 'say', title: '30-second answer', text: 'HTTP is request and response, so I pick by direction. Rare updates: long polling. One-way feeds like order tracking or LLM tokens: server-sent events, which reconnect automatically. Frequent two-way messages like chat: WebSockets, an HTTP Upgrade to a persistent connection, with Redis pub/sub across servers. Between servers: webhooks, where I verify the HMAC signature on the raw body, return 2xx fast, queue the work, and dedupe by event ID, because deliveries are retried and unordered.' },
          { type: 'qa', items: [
            { q: 'WebSockets vs SSE?', a: 'WebSockets: two-way, text or binary, manual reconnect. SSE: server to client only, text, automatic reconnect, plain HTTP.' },
            { q: 'How do you secure a webhook?', a: 'HTTPS, verify the HMAC signature on the raw body, reject old timestamps, dedupe event IDs.' },
            { q: 'What is long polling?', a: 'The server holds the request open until there is news, then the client asks again at once.' }] },
        ],
        scene: { ents: { pick: null },
          flows: [
            { path: ['api', 'phone'], kind: 'event', count: 2, gap: 0.8, label: 'SSE', every: 9 },
            { path: ['phone', 'api', 'laptop'], kind: 'msg', label: 'WebSocket', delay: 2.5, every: 9 },
            { path: ['pg', 'api'], kind: 'event', label: 'signed webhook', back: { kind: 'ok', label: '200 fast' }, delay: 5, every: 9 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['Choose by who talks to whom, and treat every incoming webhook as untrusted.'],
        blocks: [{ type: 'checklist', items: [
          'Plain HTTP cannot push: the client must ask, or keep a connection open.',
          'Short polling wastes requests; long polling holds the request until news arrives.',
          'SSE: one-way text/event-stream with auto-reconnect; how LLM APIs stream tokens.',
          'WebSocket: HTTP Upgrade → 101 → two-way frames; chat, games; pub/sub across servers.',
          'Webhooks: verify the HMAC signature, return 2xx fast, queue, dedupe by event ID, expect retries and no order.'] }],
        scene: { ents: { api: { state: 'good' }, pg: { state: 'good' } },
          flows: [
            { path: ['pg', 'api', 'queue'], kind: 'event', label: 'verified event', every: 7 },
            { path: ['api', 'phone'], kind: 'event', label: 'delivered!', delay: 3, every: 7 }] },
      },
    ],
  });
})();
