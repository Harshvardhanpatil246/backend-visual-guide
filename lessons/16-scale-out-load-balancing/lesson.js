/* Lesson 16: Scaling Out: Stateless Servers and Load Balancers (research: notes/research/R3-scale-design.md, lesson L1) */
(() => {
  // --- the scaled-out picture: clients -> load balancer -> 3 identical servers -> shared data ---
  const ARCH = {
    cpad: { type: 'pad', pos: [-315, 15], size: [110, 130, 12], label: 'Clients' },
    c1: { type: 'laptop', on: 'cpad', pos: [-330, -15], label: 'Web' },
    c2: { type: 'phone', on: 'cpad', pos: [-282, 50], label: 'App' },
    lb: { type: 'box', pos: [-150, 15], size: [62, 62, 34], color: 'purple', icon: 'arrow', label: 'Load balancer' },
    s1: { type: 'server', pos: [40, -115], size: [56, 56], units: 2, label: 'Server A' },
    s2: { type: 'server', pos: [40, 10], size: [56, 56], units: 2, label: 'Server B' },
    s3: { type: 'server', pos: [40, 135], size: [56, 56], units: 2, label: 'Server C' },
    db: { type: 'db', pos: [270, -70], r: 30, label: 'Database' },
  };
  const ARCH_LINKS = {
    k1: { from: 'c1', to: 'lb' }, k2: { from: 'c2', to: 'lb' },
    a1: { from: 'lb', to: 's1' }, a2: { from: 'lb', to: 's2' }, a3: { from: 'lb', to: 's3' },
    d1: { from: 's1', to: 'db' }, d2: { from: 's2', to: 'db' }, d3: { from: 's3', to: 'db' },
  };
  const NO_DB_LINKS = { d1: null, d2: null, d3: null };
  const REDIS_LINKS = { r1: { from: 's1', to: 'redis' }, r2: { from: 's2', to: 'redis' }, r3: { from: 's3', to: 'redis' } };
  const ROUND_ROBIN = [
    { path: ['c1', 'lb', 's1'], kind: 'req', label: 'req 1', back: { kind: 'res' }, every: 6 },
    { path: ['c2', 'lb', 's2'], kind: 'req', label: 'req 2', back: { kind: 'res' }, delay: 1.5, every: 6 },
    { path: ['c1', 'lb', 's3'], kind: 'req', label: 'req 3', back: { kind: 'res' }, delay: 3, every: 6 },
  ];

  BK.lesson({
    id: 'scale-out-load-balancing',
    summary: 'When one server is not enough: scale up or scale out, put a load balancer in front, and keep the servers stateless so any copy can answer.',
    minutes: 8,
    pronounce: { nginx: 'engine x', ELB: 'E L B', AWS: 'A W S', Redis: 'reddis', RAM: 'ram' },
    goals: [
      { text: 'Vertical vs horizontal scaling', step: 2 },
      { text: 'What a load balancer does, and its algorithms', step: 3 },
      { text: 'Why the servers must be stateless (and sticky sessions)', step: 5 },
      { text: 'Health checks, failover and auto-scaling', step: 6 },
      { text: 'The 30-second interview answer', step: 7 },
    ],
    steps: [
      {
        short: 'One server is full', kind: 'why', title: 'One server hits its limit',
        body: [
          'Picture a food delivery app at dinner time. Orders pour in, and every one of them goes to a single server with a fixed amount of CPU and memory.',
          'Once traffic goes past what it can handle, requests wait in line, responses slow down, and some time out. To grow, you have two choices: make the machine bigger, or add more machines.',
        ],
        blocks: [{ type: 'callout', tone: 'note', text: 'One server already handles many requests at once with workers or an event loop (Lesson 1, step 3). Scaling is what you do when that is no longer enough.' }],
        scene: { ents: {
            cpad: ARCH.cpad, c1: ARCH.c1, c2: ARCH.c2,
            one: { type: 'server', pos: [40, 10], size: [64, 64], units: 3, label: 'The only server', state: 'bad', badge: 'CPU 100%' },
            m1: { type: 'meter', pos: [240, -40], w: 130, value: 1, color: 'red', top: 'CPU' },
            m2: { type: 'meter', pos: [240, 40], w: 130, value: 0.92, color: 'red', top: 'Response time' },
            t1: { type: 'tag', of: 'one', text: 'requests wait in line', tone: 'bad', dy: -50 } },
          links: { k1: { from: 'c1', to: 'one' }, k2: { from: 'c2', to: 'one' } },
          flows: [{ path: ['c1', 'one'], kind: 'req', count: 4, gap: 0.3, every: 3.2 },
            { path: ['c2', 'one'], kind: 'req', count: 3, gap: 0.35, delay: 0.6, every: 3.2 },
            { path: ['c2', 'one'], kind: 'fail', label: 'timeout', drop: true, delay: 1.8, every: 3.2 }] },
      },
      {
        short: 'Up vs out', kind: 'compare', title: 'Scale up or scale out',
        body: [
          '**Scale up**, or vertical scaling, means moving to a bigger machine with more CPU and RAM. No code changes. But there is a ceiling, and it is still one machine: if it dies, the whole app is down. That makes it a **single point of failure**.',
          '**Scale out**, or horizontal scaling, means running many identical copies of the app. There is no hard ceiling, and one copy can fail while the others keep serving.',
        ],
        blocks: [{ type: 'compare',
          left: { title: 'Scale up (vertical)', items: ['A bigger CPU and more RAM', 'No code change', 'Hits a hardware ceiling', 'Still one machine: a single point of failure'] },
          right: { title: 'Scale out (horizontal)', items: ['More copies of the same app', 'No hard ceiling', 'Survives one server failing', 'Needs a load balancer and stateless servers'] } }],
        scene: { reset: true, ents: {
            upPad: { type: 'pad', pos: [-195, 30], size: [150, 150, 12], label: 'Scale up' },
            one: { type: 'server', on: 'upPad', pos: [-195, 30], size: [88, 88], units: 5, label: 'One bigger server', sub: 'more CPU and RAM' },
            t1: { type: 'tag', of: 'one', text: 'has a ceiling', tone: 'bad', dy: -30 },
            t2: { type: 'tag', of: 'one', text: 'if it dies, the app is down', tone: 'bad', dy: -66 },
            outPad: { type: 'pad', pos: [195, 30], size: [150, 150, 12], label: 'Scale out' },
            s1: { type: 'server', on: 'outPad', pos: [135, 65], size: [50, 50], units: 2 },
            s2: { type: 'server', on: 'outPad', pos: [195, 30], size: [50, 50], units: 2 },
            s3: { type: 'server', on: 'outPad', pos: [255, -5], size: [50, 50], units: 2 },
            t3: { type: 'tag', of: 's2', text: 'identical copies: add more', tone: 'good', dy: -62 } } },
      },
      {
        short: 'Load balancer', kind: 'how', title: 'A load balancer hands out the requests',
        body: [
          'Put a **load balancer** in front of the copies. Clients know only its address. It forwards each request to one server and passes the answer back, so it is a kind of **reverse proxy**, like nginx or AWS ELB.',
          'It picks a server with an **algorithm**: **round robin** takes turns, **least connections** picks the server with the fewest requests in progress, and **IP hash** keeps each client on the same server.',
        ],
        blocks: [
          { type: 'table', head: ['Algorithm', 'Good when'], rows: [
            ['Round robin', 'requests cost about the same'],
            ['Least connections', 'some requests are slow (reports, LLM calls)'],
            ['IP hash', 'a client should stay on one server']],
            caption: 'Layer 4 balancers see only IP and port (fast). Layer 7 balancers read the HTTP request, so `/api` and `/images` can go to different pools.' },
        ],
        scene: { reset: true, ents: { ...ARCH, lb: { ...ARCH.lb, state: 'hl' },
            t1: { type: 'tag', of: 'lb', text: 'one public address', tone: 'accent', dy: -40 } },
          links: ARCH_LINKS,
          flows: ROUND_ROBIN },
      },
      {
        short: 'The state trap', kind: 'problem', title: 'The state trap: a session in one server\'s memory',
        body: [
          'Lesson 5 said a REST server should be **stateless**. Here is why it matters. Say server A keeps Asha\'s login session in its own memory.',
          'Her next request goes, by round robin, to server B. B has never seen her session id, so it answers 401 and Asha is logged out. Worse, if A restarts, every session it held is gone.',
        ],
        blocks: [{ type: 'code', lang: 'python', caption: 'The mistake: `sessions` lives in one server\'s RAM, so only server A knows Asha.', lines: [
          'sessions = {}        # lives in RAM',
          '',
          '@app.post("/login")',
          'def login(form: LoginForm):',
          '    sid = new_session_id()',
          '    sessions[sid] = form.user',
          '    return {"session_id": sid}'] }],
        scene: { ents: { t1: null, c1: { label: 'Asha' }, c2: { state: 'dim' }, s3: { state: 'dim' }, db: { state: 'dim' },
            mem: { type: 'card', pos: [170, -145], title: 'In server A RAM', icon: 'lock', color: 'red', lines: ['sid=7f → Asha'] },
            s2: { state: 'bad' },
            t2: { type: 'tag', of: 's2', text: 'who is sid=7f?', tone: 'bad', dx: 95, dy: 10 } },
          links: NO_DB_LINKS,
          flows: [{ path: ['c1', 'lb', 's1'], kind: 'req', label: 'POST /login', back: { kind: 'ok', label: 'sid=7f' }, every: 8 },
            { path: ['c1', 'lb', 's2'], kind: 'req', label: 'GET /cart', back: { kind: 'fail', label: '401' }, delay: 4, every: 8 }] },
      },
      {
        short: 'Stateless servers', kind: 'how', title: 'The fix: keep the servers stateless',
        body: [
          'Keep no user data in a server\'s memory. Put sessions in a **shared store** such as Redis that every copy can read, or give the client a signed **token** that any server can check. Lessons 11 and 12 cover both.',
          'Now any server can answer any request. You can add, remove or restart copies freely, and the load balancer can use any algorithm.',
        ],
        blocks: [{ type: 'compare',
          left: { title: 'Sticky sessions (a patch)', items: ['The balancer always sends Asha to server A', 'Load gets uneven', 'Asha is still logged out if A dies'] },
          right: { title: 'Stateless servers (the fix)', items: ['Sessions in Redis, or a signed token', 'Any server can answer', 'Add or remove servers freely'] } }],
        scene: { ents: { t2: null, c2: { state: 'dim' }, db: { state: 'dim' },
            redis: { type: 'cache', pos: [240, 75], label: 'Redis', sub: 'shared sessions', state: 'hl' },
            mem: { type: 'card', pos: [240, 200], title: 'In Redis', icon: 'lock', color: 'green', lines: ['sid=7f → Asha'] },
            t3: { type: 'tag', of: 's2', text: 'nothing kept in RAM', tone: 'good', dx: 95, dy: 10 } },
          links: REDIS_LINKS,
          flows: [{ path: ['c1', 'lb', 's2', 'redis'], kind: 'req', label: 'GET /cart', back: { kind: 'ok', label: 'Asha ✓' }, every: 9 },
            { path: ['c1', 'lb', 's3', 'redis'], kind: 'req', label: 'GET /orders', back: { kind: 'ok', label: 'Asha ✓' }, delay: 4.5, every: 9 }] },
      },
      {
        short: 'Health checks', kind: 'how', title: 'Health checks: skip the dead server',
        body: [
          'The load balancer keeps checking its servers. Every few seconds it calls a **health check** endpoint such as `/health`. A server that stops answering is taken out and gets no traffic. When it answers again, it is put back.',
          'Because the servers are stateless, nobody is logged out when one dies: the others carry on. No single server is now a single point of failure. That is **high availability**.',
        ],
        blocks: [
          { type: 'callout', tone: 'tip', title: 'Auto-scaling', text: 'The cloud can add copies when CPU stays high and remove them when traffic drops. A new copy gets traffic only after it passes the health check.' },
          { type: 'callout', tone: 'warning', text: 'The load balancer itself is now one box. Run two of them, or use the cloud provider\'s managed load balancer.' },
        ],
        scene: { ents: { t3: null, mem: null, c2: { label: 'App' },
            s3: { state: 'off', badge: 'down' },
            t4: { type: 'tag', of: 's3', text: 'no traffic until healthy', tone: 'bad', dx: -125, dy: 25 } },
          flows: [{ path: ['lb', 's1'], kind: 'ok', back: { kind: 'ok' }, every: 3.6 },
            { path: ['lb', 's2'], kind: 'ok', back: { kind: 'ok' }, delay: 0.3, every: 3.6 },
            { path: ['lb', 's3'], kind: 'fail', label: 'GET /health', drop: true, delay: 0.6, every: 3.6 },
            { path: ['c1', 'lb', 's1'], kind: 'req', label: 'req', back: { kind: 'res' }, delay: 1.2, every: 5 },
            { path: ['c2', 'lb', 's2'], kind: 'req', label: 'req', back: { kind: 'res' }, delay: 2.6, every: 5 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['Interviewers want the trade-off, not only the words. Start from the problem, then scale out, then say what scaling out needs.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'Vertical scaling makes one machine bigger. Horizontal scaling adds more identical machines behind a load balancer, which spreads the requests and skips unhealthy servers.' },
          { type: 'say', title: '30-second answer', text: 'When one server is not enough, you can scale up to a bigger machine, which is simple but has a ceiling and stays a single point of failure, or scale out to many identical copies behind a load balancer. Scaling out needs stateless servers, so sessions live in Redis or in a token. The load balancer picks a server by round robin, least connections or IP hash, and health checks take dead servers out.' },
          { type: 'qa', items: [
            { q: 'Vertical vs horizontal scaling?', a: 'Vertical: a bigger machine; no code change, but a ceiling and a single point of failure. Horizontal: more machines; no hard ceiling and survives failures, but needs a load balancer and stateless servers.' },
            { q: 'What are sticky sessions? Why avoid them?', a: 'The balancer keeps sending a user to the same server. Load gets uneven and the session is lost if that server dies. Shared sessions or tokens are better.' },
            { q: 'Is the load balancer a single point of failure?', a: 'It can be. Run a pair, or use a managed cloud load balancer.' }] },
        ],
        scene: { ents: { t4: null, lb: { state: 'hl' } },
          links: { d1: ARCH_LINKS.d1, d2: ARCH_LINKS.d2, d3: ARCH_LINKS.d3 },
          flows: ROUND_ROBIN },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['You grew from one tired server to many stateless copies behind a load balancer. The next lessons take load off the database with caching.'],
        blocks: [{ type: 'checklist', items: [
          'Scale up = a bigger box (ceiling, single point of failure). Scale out = more copies.',
          'A load balancer is the one front door: round robin, least connections or IP hash.',
          'Copies must be stateless: sessions go to Redis or a token, never to one server\'s RAM.',
          'Health checks take dead servers out and put them back when healthy.',
          'Remove single points of failure, including the load balancer itself.'] }],
        scene: { ents: { s1: { state: 'hl' }, s2: { state: 'hl' }, s3: { state: 'hl' } },
          flows: [{ path: ['c1', 'lb', 's1', 'redis'], kind: 'req', label: 'req', back: { kind: 'res' }, every: 6.6 },
            { path: ['c2', 'lb', 's2', 'redis'], kind: 'req', label: 'req', back: { kind: 'res' }, delay: 2.2, every: 6.6 },
            { path: ['c1', 'lb', 's3', 'redis'], kind: 'req', label: 'req', back: { kind: 'res' }, delay: 4.4, every: 6.6 }] },
      },
    ],
  });
})();
