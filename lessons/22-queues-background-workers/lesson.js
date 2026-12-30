/* Lesson 22: Message Queues and Background Workers (research: notes/research/lessons/22-queues-background-workers.md; R3 L7, R1 L9) */
(() => {
  // client -> API (producer) -> queue (broker) -> workers (consumers); job status store on top
  const ARCH = {
    cpad: { type: 'pad', pos: [-320, 30], size: [100, 110, 12], label: 'Clients' },
    c1: { type: 'laptop', on: 'cpad', pos: [-328, 25], label: 'Asha' },
    api: { type: 'server', pos: [-165, 30], size: [60, 60], units: 3, label: 'API', sub: 'producer' },
    queue: { type: 'queue', pos: [10, 35], items: ['job', 'job'], slots: 5, label: 'Queue', sub: 'in a broker' },
    w1: { type: 'box', pos: [210, -100], size: [56, 56, 34], color: 'teal', icon: 'gear', label: 'Worker 1' },
  };
  const LINKS = { k: { from: 'c1', to: 'api' }, e: { from: 'api', to: 'queue' }, q1: { from: 'queue', to: 'w1' } };
  const W23 = {
    w2: { type: 'box', pos: [210, 25], size: [56, 56, 34], color: 'teal', icon: 'gear', label: 'Worker 2' },
    w3: { type: 'box', pos: [210, 150], size: [56, 56, 34], color: 'teal', icon: 'gear', label: 'Worker 3' },
  };
  const W23_LINKS = { q2: { from: 'queue', to: 'w2' }, q3: { from: 'queue', to: 'w3' } };
  const STORE = { type: 'db', pos: [-180, -135], r: 26, h: 44, label: 'Job status', sub: 'queued → running → done' };
  const STORE_LINKS = { s: { from: 'api', to: 'store' }, sw: { from: 'w1', to: 'store' } };
  const JOB_FLOWS = [
    { path: ['c1', 'api'], kind: 'req', label: 'POST /calls', back: { kind: 'ok', label: '202 + job_id' }, every: 9 },
    { path: ['api', 'queue'], kind: 'event', label: 'job 42', delay: 1, every: 9 },
    { path: ['queue', 'w1'], kind: 'job', label: 'job 42', delay: 2.2, every: 9 },
    { path: ['w1', 'store'], kind: 'ok', label: 'done', delay: 4, every: 9 },
    { path: ['c1', 'api', 'store'], kind: 'req', label: 'GET /jobs/42', back: { kind: 'ok', label: 'done' }, delay: 5.4, every: 9 },
  ];

  BK.lesson({
    id: 'queues-background-workers',
    summary: 'Move slow work out of the request: the API puts a job on a queue and answers 202 at once, and workers do the work at their own pace.',
    minutes: 9,
    pronounce: { RabbitMQ: 'rabbit M Q', SQS: 'S Q S', AWS: 'A W S', RQ: 'R Q', BullMQ: 'bull M Q', FastAPI: 'Fast A P I', BackgroundTasks: 'background tasks' },
    goals: [
      { text: 'Why slow work must leave the request', step: 1 },
      { text: 'Producer, queue, broker and worker', step: 2 },
      { text: '202 Accepted with a job id and a status URL', step: 3 },
      { text: 'What a queue buys you, and acknowledgements', step: 4 },
      { text: 'Work queue vs publish/subscribe, and the tools', step: 6 },
    ],
    steps: [
      {
        short: 'The slow request', kind: 'why', title: 'A slow job inside a request',
        body: [
          'Asha uploads a two-hour sales call to an AI app that transcribes and summarizes it. Doing that inside the request takes minutes.',
          'Her browser waits, the API keeps a worker thread busy, and a proxy or load balancer in front may give up with a timeout error. Emails, PDF invoices, video encoding and big reports have the same problem. The user does not need the result in this request; they need to know the work has started.',
        ],
        blocks: [{ type: 'callout', tone: 'insight', text: 'Rule of thumb: if the work is slow and the user does not need the result right now, take it out of the request.' }],
        scene: { ents: { cpad: ARCH.cpad, c1: ARCH.c1, api: { ...ARCH.api, state: 'busy', badge: 'busy' },
            model: { type: 'chip', pos: [40, 35], size: [72, 72], top: 'AI', label: 'Speech model', sub: 'takes minutes' },
            t1: { type: 'tag', of: 'c1', text: 'still waiting…', tone: 'bad', dy: -30 } },
          links: { k: LINKS.k, m: { from: 'api', to: 'model' } },
          flows: [{ path: ['c1', 'api', 'model'], kind: 'req', label: 'POST /calls', hold: 3.4, back: { kind: 'fail', label: '504 timeout' }, every: 9 }] },
      },
      {
        short: 'Queue and worker', kind: 'how', title: 'Producer, queue, worker',
        body: [
          'Split the work in two. The API, the **producer**, writes a small message describing the job onto a **queue** and answers at once. A separate **worker** process, the **consumer**, takes the next job and does the slow part.',
          'The queue lives in a **broker** such as RabbitMQ, Redis or Amazon SQS. The API and the worker never call each other; they only share the queue. This is **asynchronous** communication: the sender does not wait for the work.',
        ],
        blocks: [{ type: 'code', lang: 'python', caption: 'A Celery task. Workers run it: `celery -A tasks worker`.', lines: [
          '@celery_app.task',
          'def transcribe(call_id: str):',
          '    audio = load_audio(call_id)',
          '    text = speech_to_text(audio)',
          '    save_transcript(call_id, text)'] }],
        scene: { ents: { t1: null, model: null, api: { ...ARCH.api, state: 'hl' }, queue: ARCH.queue, w1: { ...ARCH.w1, sub: 'consumer', state: 'busy' } },
          links: { e: LINKS.e, q1: LINKS.q1 },
          flows: [{ path: ['c1', 'api'], kind: 'req', label: 'POST /calls', back: { kind: 'ok', label: '202' }, every: 7 },
            { path: ['api', 'queue'], kind: 'event', label: 'job 42', delay: 1, every: 7 },
            { path: ['queue', 'w1'], kind: 'job', label: 'job 42', delay: 2.6, every: 7 }] },
      },
      {
        short: '202 + status URL', kind: 'how', title: '202 Accepted, a job id and a status URL',
        body: [
          'The API answers **202 Accepted**: the request was accepted, but the work is not done yet and may still fail. HTTP cannot send the final result later, so the response carries a **job id** and a **status URL**.',
          'The client checks `GET /jobs/42` until the status is done or failed, then shows the result. Instead of polling, the server can push the news with a webhook or a WebSocket, as in lesson 9.',
        ],
        blocks: [{ type: 'code', lang: 'python', caption: '`delay()` puts the job on the broker and returns at once. Tracking states needs a result backend.', lines: [
          '@app.post("/calls", status_code=202)',
          'def upload(call: CallIn):',
          '    job = transcribe.delay(call.id)',
          '    url = f"/jobs/{job.id}"',
          '    return {"job_id": job.id,',
          '            "status_url": url}'] }],
        scene: { ents: { api: { state: null }, w1: { state: null },
            store: { ...STORE, state: 'hl' },
            resp: { type: 'card', pos: [20, -125], title: '202 Accepted', icon: 'check', color: 'green', lines: ['{ "job_id": "42",', '  "status_url": "/jobs/42" }'] } },
          links: STORE_LINKS,
          flows: JOB_FLOWS },
      },
      {
        short: 'What it buys you', kind: 'concept', title: 'What a queue buys you',
        body: [
          'Fast answers: the user never waits for the slow part. A buffer: a spike of uploads waits in the queue instead of crashing servers. Separate scaling: when the backlog grows, add workers. Safety: if a worker crashes mid-job, the job is not lost.',
          'That works because the broker removes a message only after the worker **acknowledges** it. If a worker dies without acking, the broker gives the message to another worker.',
        ],
        blocks: [{ type: 'callout', tone: 'note', text: 'Redelivery means a job can run twice. Duplicates, retries and dead-letter queues are lesson 23.' }],
        scene: { ents: { resp: null, store: { state: 'dim' }, ...W23, w1: { sub: null },
            queue: { ...ARCH.queue, items: ['job', 'job', 'job', 'job', 'job'], state: 'hl' },
            w2: { ...W23.w2, state: 'off' },
            t3: { type: 'tag', of: 'queue', text: 'holds the spike', tone: 'info', dx: 0, dy: -40 },
            t8: { type: 'tag', of: 'w2', text: 'crashed: no ack', tone: 'bad', dx: 90, dy: 30 } },
          links: W23_LINKS,
          flows: [{ path: ['c1', 'api', 'queue'], kind: 'event', count: 4, gap: 0.3, labels: ['job'], every: 6 },
            { path: ['queue', 'w1'], kind: 'job', label: 'job 7', back: { kind: 'ok', label: 'ack' }, delay: 1.2, every: 6 },
            { path: ['queue', 'w3'], kind: 'job', label: 'job 8', back: { kind: 'ok', label: 'ack' }, delay: 1.6, every: 6 },
            { path: ['queue', 'w2'], kind: 'job', label: 'job 9', back: { kind: 'fail', label: 'no ack: requeue' }, delay: 3, every: 6 }] },
      },
      {
        short: 'Queue vs pub/sub', kind: 'compare', title: 'Work queue vs publish/subscribe',
        body: [
          'In a **work queue**, each message goes to exactly **one** worker: the workers share the jobs. In **publish/subscribe**, each message goes to **every** subscriber.',
          'The order service publishes one event, `OrderPlaced`. The email, inventory and analytics services each get their own copy and react. The publisher does not know who listens, so adding a fourth service needs no change to the order code. Systems built this way are called **event-driven**.',
        ],
        blocks: [{ type: 'compare',
          left: { title: 'Work queue', items: ['One message → one worker', 'Share heavy jobs', 'Transcribe, resize, send a PDF'] },
          right: { title: 'Publish/subscribe', items: ['One event → every subscriber', 'Many services react', 'OrderPlaced → email, stock, analytics'] } }],
        scene: { reset: true, ents: {
            pub: { type: 'server', pos: [-250, 30], size: [60, 60], units: 3, label: 'Order service', sub: 'publisher' },
            ex: { type: 'box', pos: [-60, 30], size: [62, 62, 34], color: 'purple', icon: 'layers', label: 'Fanout exchange', sub: 'OrderPlaced', state: 'hl' },
            sE: { type: 'box', pos: [150, -85], size: [56, 56, 34], color: 'pink', icon: 'mail', label: 'Email' },
            sI: { type: 'box', pos: [150, 30], size: [56, 56, 34], color: 'yellow', icon: 'box', label: 'Inventory' },
            sA: { type: 'box', pos: [150, 145], size: [56, 56, 34], color: 'blue', icon: 'chart', label: 'Analytics' },
            t4: { type: 'tag', of: 'ex', text: 'every subscriber gets a copy', tone: 'accent', dy: -40 } },
          links: { p: { from: 'pub', to: 'ex' }, x1: { from: 'ex', to: 'sE' }, x2: { from: 'ex', to: 'sI' }, x3: { from: 'ex', to: 'sA' } },
          flows: [{ path: ['pub', 'ex'], kind: 'event', label: 'OrderPlaced', every: 5 },
            { path: ['ex', 'sE'], kind: 'event', label: 'copy', delay: 1.3, every: 5 },
            { path: ['ex', 'sI'], kind: 'event', label: 'copy', delay: 1.3, every: 5 },
            { path: ['ex', 'sA'], kind: 'event', label: 'copy', delay: 1.3, every: 5 }] },
      },
      {
        short: 'Tools and limits', kind: 'tradeoff', title: 'Which tool, and when not to queue',
        body: [
          'In Python, **Celery** or **RQ** run functions as background jobs, with Redis or RabbitMQ as the broker. On AWS, **SQS** is a managed queue. **Kafka** is different: it keeps events in a log you can replay (lesson 38).',
          'Do not queue cheap, instant work the user needs now. For one small email, FastAPI\'s BackgroundTasks runs it after the response, in the same process.',
        ],
        blocks: [
          { type: 'table', head: ['Tool', 'Use it for'], rows: [
            ['BackgroundTasks', 'tiny job, same process'],
            ['Celery / RQ', 'real jobs, separate workers'],
            ['Amazon SQS', 'managed queue on AWS'],
            ['Kafka', 'event log you can replay']] },
          { type: 'callout', tone: 'warning', text: '**Back pressure:** if the queue keeps growing, cap it and answer 503 (retry later).' },
        ],
        scene: { reset: true, ents: { ...ARCH, ...W23, store: STORE,
            t5: { type: 'tag', of: 'queue', text: 'Redis · RabbitMQ · SQS', tone: 'info', dx: 0, dy: -40 },
            t6: { type: 'tag', of: 'w3', text: 'Celery / RQ workers', tone: 'good', dx: -120, dy: 55 } },
          links: { ...LINKS, ...W23_LINKS, ...STORE_LINKS },
          flows: [{ path: ['c1', 'api', 'queue'], kind: 'event', label: 'job', every: 5 },
            { path: ['queue', 'w2'], kind: 'job', label: 'job', back: { kind: 'ok', label: 'ack' }, delay: 1.6, every: 5 },
            { path: ['queue', 'w3'], kind: 'job', back: { kind: 'ok' }, delay: 2.6, every: 5 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['Long-running requests and message queues are asked on more than half of the lists. Say the problem, the pattern, and what the queue buys you.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'A message queue sits between a producer and consumers. The producer puts a message on it and moves on; a worker takes it later and processes it, so slow work leaves the request path.' },
          { type: 'say', title: '30-second answer', text: 'For slow work like transcribing a call or sending emails, the API puts a job on a broker such as RabbitMQ, Redis or SQS and returns 202 Accepted with a job id and a status URL. Workers pull jobs, do the work and store the status, and the client polls or gets a webhook. The queue keeps responses fast, absorbs spikes, lets workers scale on their own, and keeps jobs safe when a worker dies, because a message is removed only after an ack. A work queue gives each job to one worker; pub/sub gives each event to every subscriber.' },
          { type: 'qa', items: [
            { q: 'How do you handle a long-running request?', a: 'Enqueue a job, return 202 with a job id and status URL, let a worker do it, and let the client poll or receive a webhook.' },
            { q: 'Queue vs pub/sub?', a: 'Queue: each message to one consumer. Pub/sub: each message to every subscriber.' },
            { q: 'Sync vs async communication?', a: 'Sync: the caller waits for the answer. Async: it sends a message and continues; the work happens later.' }] },
        ],
        scene: { ents: { t5: null, t6: null, store: { state: 'hl' } },
          flows: JOB_FLOWS },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['Answer fast, work later. The next lesson makes that work safe when messages arrive twice or keep failing.'],
        blocks: [{ type: 'checklist', items: [
          'Slow work leaves the request: the API enqueues a job and answers at once.',
          '202 Accepted plus a job id and a status URL; the client polls or gets a push.',
          'Producer, broker queue, workers: scale the workers with the backlog.',
          'A message is removed only after the worker acks it, so a crash does not lose the job.',
          'Work queue: one worker per message. Pub/sub: every subscriber gets a copy.'] }],
        scene: { ents: { w1: { state: 'hl' }, w2: { state: 'hl' }, w3: { state: 'hl' } },
          flows: [{ path: ['c1', 'api', 'queue'], kind: 'event', label: 'job', every: 6 },
            { path: ['queue', 'w1'], kind: 'job', back: { kind: 'ok', label: 'ack' }, delay: 1.5, every: 6 },
            { path: ['queue', 'w2'], kind: 'job', back: { kind: 'ok' }, delay: 2.5, every: 6 },
            { path: ['queue', 'w3'], kind: 'job', back: { kind: 'ok' }, delay: 3.5, every: 6 }] },
      },
    ],
  });
})();
