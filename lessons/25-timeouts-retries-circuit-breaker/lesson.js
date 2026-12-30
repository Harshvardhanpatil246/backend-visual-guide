/* Lesson 25: When Calls Fail: Timeouts, Retries and Circuit Breakers (research: notes/research/lessons/25-timeouts-retries-circuit-breaker.md; R2 lesson L8) */
(() => {
  const BASE = {
    asha: { type: 'laptop', pos: [-300, 20], label: 'Asha', top: 'checkout' },
    orders: { type: 'box', pos: [-120, 20], size: [72, 72, 44], color: 'accent', icon: 'code', label: 'Order service' },
    pay: { type: 'server', pos: [210, 20], label: 'Payment API', sub: 'another company' },
  };
  const LINKS = { w1: { from: 'asha', to: 'orders' }, w2: { from: 'orders', to: 'pay' } };
  const BRK = { brk: { type: 'box', pos: [50, 20], size: [34, 64, 34], color: 'yellow', icon: 'bolt', label: 'Circuit breaker' } };
  const BRK_LINKS = { w2: null, b1: { from: 'orders', to: 'brk' }, b2: { from: 'brk', to: 'pay' } };

  BK.lesson({
    id: 'timeouts-retries-circuit-breaker',
    summary: 'A call to another service can hang or fail. Bound the wait, retry only what is safe, back off with jitter, and stop calling a service that is down.',
    minutes: 9,
    pronounce: { httpx: 'H T T P X', Resilience4j: 'resilience for J', tenacity: 'tenacity' },
    goals: [
      { text: 'How one slow service causes a cascading failure', step: 1 },
      { text: 'Timeouts, and how to choose one', step: 2 },
      { text: 'Which failures to retry (and idempotency)', step: 3 },
      { text: 'Exponential backoff with jitter', step: 4 },
      { text: 'Circuit breaker: closed, open, half-open', step: 5 },
      { text: 'Fallbacks and graceful degradation', step: 6 },
    ],
    steps: [
      {
        short: 'Slow dependency', kind: 'problem', title: 'One slow service can take yours down',
        body: [
          'Asha checks out. The order service calls the payment API, which has become slow and stops answering. Each waiting call holds a thread and a connection.',
          'New orders keep coming, so waiting calls pile up until the order service has no threads left. Now it fails too, even for requests that never touch payments. One slow dependency has caused a **cascading failure**.',
        ],
        blocks: [{ type: 'callout', tone: 'insight', text: 'A network call is not a function call: it can be slow, fail, or never return (lesson 24). Every pattern in this lesson starts from that.' }],
        scene: { ents: { ...BASE, pay: { ...BASE.pay, state: 'bad' },
            thr: { type: 'meter', pos: [-120, -100], value: 1, w: 130, color: 'red', top: 'threads busy: 200 / 200' },
            hang: { type: 'tag', of: 'pay', text: 'no reply', tone: 'bad', dy: -40 } },
          links: LINKS,
          flows: [{ path: ['asha', 'orders'], kind: 'req', count: 3, gap: 0.5, labels: ['order 1', 'order 2', 'order 3'], every: 7 },
            { path: ['orders', 'pay'], kind: 'req', label: 'charge', count: 3, gap: 0.5, hold: 3, delay: 0.9, every: 7 },
            { path: ['asha', 'orders'], kind: 'fail', label: 'new order', drop: true, delay: 4.6, every: 7 }] },
      },
      {
        short: 'Timeouts', kind: 'how', title: 'Timeouts: never wait forever',
        body: [
          'Give every network call a **timeout**: after it, stop waiting, free the thread, and handle the failure. Set it from the dependency\'s normal speed: a little above its p99 or p99.9 latency, so healthy calls almost never hit it.',
          'Too long, and threads still pile up. Too short, and healthy calls fail and get retried. HTTP clients let you set the connect and read timeouts separately.',
        ],
        blocks: [{ type: 'code', lang: 'python', lines: ['import httpx', 't = httpx.Timeout(2.0, connect=1.0)', 'client = httpx.Client(timeout=t)', 'try:', '    r = client.post(PAY_URL, json=b)', 'except httpx.TimeoutException:', '    ...  # reply fast, do not hang'], caption: 'httpx waits 5 s by default. Always set it yourself.' }],
        scene: { ents: { hang: null,
            thr: { value: 0.3, color: 'green', top: 'threads busy: 60 / 200' },
            to: { type: 'tag', of: 'orders', text: 'gives up after 2 s', tone: 'good', dx: 0, dy: -40 } },
          flows: [{ path: ['asha', 'orders'], kind: 'req', label: 'checkout', every: 6 },
            { path: ['orders', 'pay'], kind: 'req', label: 'charge', drop: true, hold: 0.6, delay: 0.9, every: 6 },
            { path: ['orders', 'asha'], kind: 'fail', label: 'try again', delay: 2.6, every: 6 }] },
      },
      {
        short: 'What to retry', kind: 'how', title: 'Retry only what is safe to retry',
        body: [
          'Many failures are **transient**: a dropped connection, a timeout, a 503 while a server restarts, a 429 asking you to slow down. These deserve a retry. A 400, 401, 404 or 422 will fail the same way again, so never retry them.',
          'Retry only **idempotent** calls. A timed-out payment may have gone through, so its retry must carry the same idempotency key (lesson 2). And retry at one layer only: three tries at each of five layers can mean 243 calls.',
        ],
        blocks: [{ type: 'callout', tone: 'tip', text: 'Most SDKs (cloud, LLM, payment) already retry with backoff. Do not wrap them in a second retry loop.' }],
        scene: { ents: { thr: null, to: null,
            rule: { type: 'card', pos: [225, -110], title: 'Retry it?', icon: 'refresh', color: 'blue', lines: ['timeout, connection     yes', '503, 429 (Retry-After)  yes', '400 401 403 404 422     no', 'POST with no key        no'] },
            key: { type: 'tag', of: 'pay', text: 'same key = charged once', tone: 'good', dx: 0, dy: -40 } },
          flows: [{ path: ['orders', 'pay'], kind: 'fail', label: 'try 1: timeout', drop: true, every: 7 },
            { path: ['orders', 'pay'], kind: 'req', label: 'try 2, same key', back: { kind: 'ok', label: '201 charged' }, delay: 2.4, every: 7 }] },
      },
      {
        short: 'Backoff + jitter', kind: 'how', title: 'Wait longer each time, with jitter',
        body: [
          'Retrying at once hammers a service that is already struggling. So wait longer after each failure, **exponential backoff**: 1 second, then 2, 4, 8, up to a cap, and stop after a few attempts.',
          'If a thousand clients failed together, they would also retry together. **Jitter** adds a random part to each wait, so retries spread out and the service can recover. If the server sends `Retry-After`, wait that long.',
        ],
        blocks: [{ type: 'code', lang: 'python', lines: ['from tenacity import *', '@retry(', '  retry=retry_if_exception_type(', '      httpx.TransportError),', '  wait=wait_random_exponential(', '      multiplier=0.5, max=10),', '  stop=stop_after_attempt(4))', 'def charge(order): ...'], caption: 'Random wait up to 0.5·2^n s, capped at 10 s; 4 tries.' }],
        scene: { ents: { key: null,
            rule: { title: 'Wait before try n', icon: 'clock', color: 'purple', lines: ['backoff: 1, 2, 4, 8 s … cap', 'no jitter: everyone at once', 'jitter: random(0, that wait)', '→ retries spread out'] } },
          flows: [{ path: ['orders', 'pay'], kind: 'fail', label: 'try 1', drop: true, every: 11 },
            { path: ['orders', 'pay'], kind: 'fail', label: 'try 2 (+1 s)', drop: true, delay: 2, every: 11 },
            { path: ['orders', 'pay'], kind: 'fail', label: 'try 3 (+2 s)', drop: true, delay: 4.2, every: 11 },
            { path: ['orders', 'pay'], kind: 'req', label: 'try 4 (+4 s)', back: { kind: 'ok', label: '201' }, delay: 7.4, every: 11 }] },
      },
      {
        short: 'Circuit breaker', kind: 'how', title: 'Circuit breaker: stop calling a broken service',
        body: [
          'Retries help with blips, not outages. A **circuit breaker** wraps the call. **Closed**: calls pass and failures are counted. Past a threshold it **opens**: calls fail at once, without touching the service, which gets time to recover.',
          'After a cool-down it goes **half-open** and lets a few trial calls through. If they succeed, it closes; if not, it opens again. Use a library, such as Resilience4j in Java, or a service mesh, and log every state change.',
        ],
        blocks: [{ type: 'flow', items: ['Closed', 'too many failures', 'Open (fail fast)', 'cool-down', 'Half-open (trial)'], hl: [2] }],
        scene: { ents: { ...BRK, brk: { ...BRK.brk, state: 'hl', badge: 'OPEN' }, pay: { state: 'bad' },
            rule: { title: 'Breaker states', icon: 'bolt', color: 'yellow', lines: ['CLOSED     calls pass, count', '           the failures', 'OPEN       fail fast, no call', 'HALF-OPEN  a few trial calls'] } },
          links: BRK_LINKS,
          flows: [{ path: ['asha', 'orders', 'brk'], kind: 'req', label: 'checkout', drop: true, every: 8 },
            { path: ['brk', 'orders', 'asha'], kind: 'fail', label: 'fails in 1 ms', delay: 1.6, every: 8 },
            { path: ['brk', 'pay'], kind: 'event', label: 'trial call', back: { kind: 'fail', label: 'still down' }, delay: 4.2, every: 8 }] },
      },
      {
        short: 'Fallbacks', kind: 'how', title: 'Fallbacks: degrade, do not crash',
        body: [
          'When a call fails or the breaker is open, decide what the user sees. For reads, serve cached or default data: show popular dishes when recommendations are down.',
          'For writes, accept the work and finish it later: save the order as payment pending and retry from a queue. This is **graceful degradation**: the core keeps working, and the user is told what is delayed.',
        ],
        blocks: [{ type: 'callout', tone: 'insight', title: 'Retry + breaker together', text: 'Retry through the breaker, and stop retrying as soon as it says open. A breaker cannot help if its call has a very long timeout.' }],
        scene: { ents: { rule: null, brk: { badge: 'OPEN' }, pay: { state: 'dim' },
            pend: { type: 'queue', pos: [-120, 175], items: [{ t: '450', color: 'yellow' }, { t: '120', color: 'yellow' }, ''], label: 'Payments to retry', sub: 'queue (lesson 22)' },
            fb: { type: 'card', pos: [225, -110], title: 'Fallbacks', icon: 'layers', color: 'green', lines: ['reads:  cached or default', 'writes: queue, retry later', 'always: tell the user'] } },
          links: { q1: { from: 'orders', to: 'pend', dashed: true } },
          flows: [{ path: ['asha', 'orders'], kind: 'req', label: 'checkout', every: 7 },
            { path: ['orders', 'pend'], kind: 'job', label: 'pay later', delay: 1.3, every: 7 },
            { path: ['orders', 'asha'], kind: 'ok', label: 'order placed', delay: 2.5, every: 7 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['Fault-tolerance questions want a layered answer: timeout, safe retries, a breaker, a fallback. Give them in that order.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'A timeout bounds how long you wait for another service. A retry repeats a call that failed for a temporary reason. A circuit breaker stops calling a service that keeps failing, so the failure does not cascade.' },
          { type: 'say', title: '30-second answer', text: 'Every network call gets a timeout, set a little above the dependency\'s p99 latency, so threads never get stuck. I retry only transient failures, like timeouts, 503 or 429, never 4xx, and only idempotent calls; a payment retry reuses its idempotency key. Retries use exponential backoff with jitter, a few attempts, at one layer only. If a dependency keeps failing, a circuit breaker opens and fails fast, then lets trial calls through after a cool-down. Meanwhile we degrade gracefully with cached data, a default, or a queued job.' },
          { type: 'qa', items: [
            { q: 'What are the circuit breaker states?', a: 'Closed (calls pass, failures counted), open (fail fast, no calls), half-open (a few trial calls decide whether to close or re-open).' },
            { q: 'Why add jitter to backoff?', a: 'Clients that failed together would retry together. Randomness spreads the retries so the service can recover.' },
            { q: 'Retry vs circuit breaker?', a: 'A retry expects the next try to work; a breaker stops tries that will likely fail. Use both: retries inside the breaker.' }] },
        ],
        scene: { ents: { pend: null, fb: null, brk: { state: 'good', badge: 'CLOSED' }, pay: { state: 'good' } },
          links: { q1: null },
          flows: [{ path: ['asha', 'orders', 'brk', 'pay'], kind: 'req', label: 'checkout', back: { kind: 'ok', label: '201 paid' }, every: 7 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['Assume every remote call can fail. Bound it, retry it carefully, cut it off when it keeps failing, and have a plan B.'],
        blocks: [{ type: 'checklist', items: [
          'No timeout = threads pile up = cascading failure. Set it a little above the dependency\'s p99.',
          'Retry only transient errors (timeout, 503, 429), never 4xx, and only idempotent calls (idempotency key).',
          'Exponential backoff + jitter, a few attempts, at one layer only; respect Retry-After.',
          'Circuit breaker: closed → open (fail fast) → half-open (trial) → closed.',
          'Fallbacks: cached or default data for reads, a queue for writes; tell the user.'] }],
        scene: { ents: { brk: { state: 'hl', badge: 'CLOSED' } },
          flows: [{ path: ['asha', 'orders', 'brk', 'pay'], kind: 'req', label: 'checkout', back: { kind: 'ok', label: '201 paid' }, every: 7 }] },
      },
    ],
  });
})();
