/* Lesson 26: Rate Limiting (and Designing a Rate Limiter) (research: notes/research/lessons/26-rate-limiting.md; R2 L7 + R3 L12) */
(() => {
  // clients (one of them a noisy script) -> rate limiter -> API
  const BASE = {
    c1: { type: 'laptop', pos: [-330, -70], label: 'Asha' },
    c2: { type: 'phone', pos: [-290, 30], label: 'App' },
    bot: { type: 'box', pos: [-320, 120], size: [46, 46, 28], color: 'red', icon: 'terminal', label: 'Script' },
    lim: { type: 'box', pos: [-120, 25], size: [62, 62, 34], color: 'purple', icon: 'filter', label: 'Rate limiter', sub: 'gateway or middleware' },
    api: { type: 'server', pos: [90, 25], size: [60, 60], units: 3, label: 'API' },
  };
  const LINKS = { l1: { from: 'c1', to: 'lim' }, l2: { from: 'c2', to: 'lim' }, l3: { from: 'bot', to: 'lim' }, a: { from: 'lim', to: 'api' } };
  const NORMAL = [
    { path: ['c1', 'lim', 'api'], kind: 'req', label: 'GET /menu', back: { kind: 'res' }, every: 6 },
    { path: ['c2', 'lim', 'api'], kind: 'req', label: 'GET /cart', back: { kind: 'res' }, delay: 2.5, every: 6 },
  ];

  BK.lesson({
    id: 'rate-limiting',
    summary: 'Cap how many requests each client may send, answer 429 with Retry-After, and choose an algorithm: fixed or sliding window, token bucket or leaky bucket, shared across servers in Redis.',
    minutes: 9,
    pronounce: { Redis: 'reddis', NGINX: 'engine x', Lua: 'loo-ah', INCR: 'increment', Cloudflare: 'cloud flare' },
    goals: [
      { text: 'Why rate limit, and what the key is', step: 1 },
      { text: '429, Retry-After, and where the limiter lives', step: 2 },
      { text: 'Fixed window vs sliding window', step: 3 },
      { text: 'Token bucket vs leaky bucket', step: 5 },
      { text: 'A distributed limiter with Redis', step: 6 },
    ],
    steps: [
      {
        short: 'Why limit', kind: 'why', title: 'Why limit how fast a client can call',
        body: [
          'One script hammers your login endpoint a thousand times a minute to guess passwords. Another customer\'s bug sends the same request in a loop. Both slow the API for everyone else, and every extra call can cost money, especially calls that reach an LLM.',
          'A **rate limiter** counts requests per **key** over time and rejects the extras. The key is usually the user or API key, or the IP address for anonymous traffic. Each key gets a limit, such as 100 requests per minute.',
        ],
        blocks: [{ type: 'callout', tone: 'insight', text: 'Rate limiting protects the service and keeps it fair: no single client can use up the capacity everyone shares.' }],
        scene: { ents: { ...BASE, lim: { ...BASE.lim, state: 'hl' }, bot: { ...BASE.bot, state: 'bad' },
            t1: { type: 'tag', of: 'bot', text: 'hammering /login', tone: 'bad', dx: 120, dy: 45 },
            t2: { type: 'tag', of: 'lim', text: 'count per user, API key or IP', tone: 'info', dx: 40, dy: -40 } },
          links: LINKS,
          flows: [...NORMAL,
            { path: ['bot', 'lim', 'api'], kind: 'req', count: 2, gap: 0.3, labels: ['POST /login'], delay: 0.6, every: 6 },
            { path: ['bot', 'lim'], kind: 'fail', count: 5, gap: 0.25, labels: ['429'], drop: true, delay: 1.6, every: 6 }] },
      },
      {
        short: '429 + Retry-After', kind: 'how', title: 'Say no clearly: 429, Retry-After, and where it runs',
        body: [
          'Over the limit, answer **429 Too Many Requests** and add **Retry-After**: how many seconds to wait. Many APIs also send headers such as X-RateLimit-Remaining, so clients can slow down before they hit the wall.',
          'Check the limit as early as possible: in the API gateway (lesson 24) or in middleware, before any real work is done. Paid tiers usually get bigger limits on the same key.',
        ],
        blocks: [{ type: 'code', lang: 'http', caption: 'The `X-RateLimit-*` names are conventions; standard `RateLimit` headers are still an IETF draft.', lines: [
          'HTTP/1.1 429 Too Many Requests',
          'Retry-After: 30',
          'X-RateLimit-Limit: 100',
          'X-RateLimit-Remaining: 0'] }],
        scene: { ents: { t1: null, t2: null, lim: { state: 'hl' },
            resp: { type: 'card', pos: [280, -95], title: 'HTTP 429', icon: 'clock', color: 'red', lines: ['Too Many Requests', 'Retry-After: 30', 'X-RateLimit-Remaining: 0'] } },
          flows: [...NORMAL,
            { path: ['bot', 'lim'], kind: 'req', label: 'POST /login', back: { kind: 'fail', label: '429 + Retry-After' }, delay: 1, every: 6 }] },
      },
      {
        short: 'Fixed vs sliding', kind: 'compare', title: 'Fixed window vs sliding window',
        body: [
          'A **fixed window** keeps one counter per key per minute and resets it when the next minute starts. It is simple and cheap, but a client can send the full limit at 10:00:59 and again at 10:01:00: double the limit in two seconds.',
          'A **sliding window** counts the last 60 seconds from now. Storing every timestamp is exact but costs memory. The common shortcut weights the previous minute\'s count by how much of it still overlaps, then adds the current count: two numbers per key, and Cloudflare found it very accurate.',
        ],
        blocks: [{ type: 'formula', text: 'estimate = previous × overlap + current', note: '42 × 0.75 + 18 = 49.5, just under a limit of 50 per minute' }],
        scene: { ents: { resp: null,
            win: { type: 'card', pos: [275, -95], title: 'Fixed window: 10 / min', icon: 'clock', color: 'red', lines: ['10:00:59  10 requests  ok', '10:01:00  10 requests  ok', '= 20 in 2 seconds'] },
            m1: { type: 'meter', pos: [100, 140], w: 150, value: 0.84, color: 'slate', top: 'previous minute: 42' },
            m2: { type: 'meter', pos: [100, 190], w: 150, value: 0.36, color: 'blue', top: 'current minute: 18' } },
          flows: [{ path: ['bot', 'lim', 'api'], kind: 'req', count: 5, gap: 0.2, labels: ['10:00:59'], every: 6 },
            { path: ['bot', 'lim', 'api'], kind: 'event', count: 5, gap: 0.2, labels: ['10:01:00'], delay: 1.6, every: 6 }] },
      },
      {
        short: 'Token bucket', kind: 'how', title: 'Token bucket: allow short bursts',
        body: [
          'Picture a bucket that holds up to 10 tokens and refills at one token per second. Each request takes a token; an empty bucket means 429.',
          'A quiet client saves up tokens, so it can send a short **burst** of up to 10 at once, but over time it averages one per second. That suits real users, which is why it is so common: Stripe uses it, and the Claude API limits with a token bucket that refills continuously instead of resetting each minute.',
        ],
        blocks: [{ type: 'steps', items: ['Capacity b = the biggest burst allowed', 'Refill rate r = the long-run average', 'Each request takes one token; none left = 429'] }],
        scene: { ents: { win: null, m1: null, m2: null,
            bucket: { type: 'meter', pos: [-120, -110], w: 150, value: 0.4, color: 'yellow', top: 'bucket: 4 of 10 tokens' },
            tap: { type: 'box', pos: [60, -150], size: [44, 44, 26], color: 'yellow', icon: 'clock', label: 'refill 1 token/s' } },
          flows: [{ path: ['tap', 'bucket'], kind: 'token', label: '+1 token', every: 2 },
            { path: ['c1', 'lim', 'api'], kind: 'req', label: '−1 token', back: { kind: 'res' }, delay: 0.4, every: 6 },
            { path: ['bot', 'lim', 'api'], kind: 'req', count: 4, gap: 0.3, labels: ['burst ok'], delay: 1.4, every: 6 },
            { path: ['bot', 'lim'], kind: 'fail', count: 2, gap: 0.3, labels: ['429'], drop: true, delay: 3, every: 6 }] },
      },
      {
        short: 'Leaky bucket', kind: 'compare', title: 'Leaky bucket: a steady outflow',
        body: [
          'A **leaky bucket** puts requests in a small queue that drains at a fixed rate, like water through a hole. Bursts wait in the queue; when it is full, new requests are rejected.',
          'The output is perfectly smooth, which protects a fragile backend, but waiting adds delay. NGINX\'s request limiter works this way, with a burst size for the queue. In short: a token bucket lets bursts through, a leaky bucket smooths them out.',
        ],
        blocks: [{ type: 'table', head: ['Algorithm', 'Good at', 'Weak at'], rows: [
          ['Fixed window', 'simple, cheap', '2× burst at edges'],
          ['Sliding window', 'accurate', 'log costs memory'],
          ['Token bucket', 'bursts + average', 'two values to tune'],
          ['Leaky bucket', 'smooth output', 'adds delay']] }],
        scene: { ents: { bucket: null, tap: null, api: { pos: [205, 25] },
            leak: { type: 'queue', pos: [50, 40], items: ['req', 'req', 'req', 'req'], slots: 4, label: 'Leaky bucket', sub: 'drains at a fixed rate', state: 'hl' } },
          links: { a: null, k1: { from: 'lim', to: 'leak' }, k2: { from: 'leak', to: 'api' } },
          flows: [{ path: ['bot', 'lim', 'leak'], kind: 'req', count: 5, gap: 0.2, every: 7 },
            { path: ['leak', 'api'], kind: 'req', count: 4, gap: 1.2, labels: ['steady'], delay: 1.4, every: 7 },
            { path: ['bot', 'lim'], kind: 'fail', label: 'full: 429', drop: true, delay: 2.4, every: 7 }] },
      },
      {
        short: 'With many servers', kind: 'how', title: 'Design: one limit across many servers',
        body: [
          'With several API servers, a counter in each server\'s memory lets a user through once per server. So all servers share one **counter in Redis**, keyed by user and minute: INCR adds one, EXPIRE cleans up. Send both together, in a transaction or a Lua script.',
          'Decide what happens if Redis is down: most APIs **fail open** and let traffic through. Clients that get 429 should wait for Retry-After and back off (lesson 25).',
        ],
        blocks: [
          { type: 'code', lang: 'python', lines: [
            'key = f"rl:{user_id}:{minute}"',
            'pipe = redis.pipeline()',
            'pipe.incr(key)',
            'pipe.expire(key, 60)',
            'count, _ = pipe.execute()',
            'if count > LIMIT:',
            '    raise TooManyRequests(30)'] },
          { type: 'callout', tone: 'real', text: 'LLM APIs rate-limit you too: on 429, wait for retry-after and queue your calls (lesson 22).' },
        ],
        scene: { reset: true, ents: {
            c1: BASE.c1,
            s1: { type: 'server', pos: [-90, -100], size: [54, 54], units: 2, label: 'Server 1' },
            s2: { type: 'server', pos: [-90, 20], size: [54, 54], units: 2, label: 'Server 2' },
            s3: { type: 'server', pos: [-90, 140], size: [54, 54], units: 2, label: 'Server 3' },
            redis: { type: 'cache', pos: [150, 20], label: 'Redis', sub: 'shared counters', state: 'hl' },
            cnt: { type: 'card', pos: [295, -90], title: 'rl:asha:10:05', icon: 'hash', color: 'yellow', lines: ['11  (limit 10)'] } },
          links: { f1: { from: 'c1', to: 's1' }, f2: { from: 'c1', to: 's2' }, f3: { from: 'c1', to: 's3' }, r1: { from: 's1', to: 'redis' }, r2: { from: 's2', to: 'redis' }, r3: { from: 's3', to: 'redis' } },
          flows: [{ path: ['c1', 's1', 'redis'], kind: 'token', label: 'INCR', back: { kind: 'ok', label: '9' }, every: 8 },
            { path: ['c1', 's2', 'redis'], kind: 'token', label: 'INCR', back: { kind: 'ok', label: '10' }, delay: 2.4, every: 8 },
            { path: ['c1', 's3', 'redis'], kind: 'token', label: 'INCR', back: { kind: 'fail', label: '11 → 429' }, delay: 4.8, every: 8 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['"Design a rate limiter" is one of the most common fresher design questions. Cover the key, the algorithm, where it runs, the shared store, and the response.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'Rate limiting caps how many requests a client, identified by a key such as user, API key or IP, may make in a time window, and rejects the extras with 429 Too Many Requests.' },
          { type: 'say', title: '30-second answer', text: 'I put the limiter in the API gateway or middleware, keyed by user or API key, or IP for anonymous traffic. I usually pick a token bucket: it allows short bursts but keeps the average rate. A fixed window is simplest but lets double the limit through at window edges; a sliding window counter fixes that cheaply. With many servers the counters live in Redis, updated atomically with INCR and EXPIRE or a Lua script, and I fail open if Redis is down. Over the limit I return 429 with Retry-After.' },
          { type: 'qa', items: [
            { q: 'Token bucket vs leaky bucket?', a: 'Token bucket allows bursts up to its size; leaky bucket queues and sends at a steady rate.' },
            { q: 'Problem with a fixed window?', a: 'A full quota just before and just after a reset lets 2× the limit through.' },
            { q: 'Many servers?', a: 'Keep counters in Redis, updated atomically, so every server sees the same count.' }] },
        ],
        scene: { ents: { cnt: { lines: ['10  (limit 10)'] } },
          flows: [{ path: ['c1', 's1', 'redis'], kind: 'token', label: 'INCR', back: { kind: 'ok' }, every: 6 },
            { path: ['c1', 's2', 'redis'], kind: 'token', label: 'INCR', back: { kind: 'ok' }, delay: 2, every: 6 },
            { path: ['c1', 's3', 'redis'], kind: 'token', label: 'INCR', back: { kind: 'fail', label: '429' }, delay: 4, every: 6 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['Count per key, say no early and clearly, and keep the count in one shared place.'],
        blocks: [{ type: 'checklist', items: [
          'Limit per key (user, API key or IP) to stop abuse and keep the API fair.',
          'Over the limit: 429 Too Many Requests with Retry-After, checked in the gateway or middleware.',
          'Fixed window is simple but bursts 2× at edges; sliding window smooths that.',
          'Token bucket allows bursts with a steady average; leaky bucket smooths output.',
          'Many servers share counters in Redis, updated atomically; fail open if Redis is down.'] }],
        scene: { ents: { redis: { state: 'good' } },
          flows: [{ path: ['c1', 's1', 'redis'], kind: 'token', back: { kind: 'ok' }, every: 5 },
            { path: ['c1', 's2', 'redis'], kind: 'token', back: { kind: 'ok' }, delay: 1.7, every: 5 },
            { path: ['c1', 's3', 'redis'], kind: 'token', back: { kind: 'ok' }, delay: 3.4, every: 5 }] },
      },
    ],
  });
})();
