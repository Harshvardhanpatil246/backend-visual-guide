/* Lesson 24: Monolith vs Microservices, API Gateway and Service Discovery (research: notes/research/lessons/24-monolith-vs-microservices.md; R3 L9 + L10) */
(() => {
  // the four modules of a food delivery app; packed on one pad (monolith) or spread on an arc (services)
  const MOD = (top, color) => ({ type: 'box', size: [50, 50, 30], color, top });
  const PACKED = {
    mono: { type: 'pad', pos: [100, 5], size: [170, 170, 12], label: 'Monolith' },
    mU: { ...MOD('Users', 'blue'), on: 'mono', pos: [100, -35], label: null },
    mP: { ...MOD('Payments', 'yellow'), on: 'mono', pos: [31, 5], label: null },
    mO: { ...MOD('Orders', 'accent'), on: 'mono', pos: [169, 5], label: null },
    mM: { ...MOD('Menu', 'green'), on: 'mono', pos: [100, 45], label: null },
    db: { type: 'db', pos: [330, 20], r: 30, label: 'One database' },
  };
  const SPREAD = {
    mono: null, db: null,
    mU: { on: null, pos: [60, -140], label: 'User service' },
    mO: { on: null, pos: [190, -55], label: 'Order service' },
    mP: { on: null, pos: [190, 65], label: 'Payment service' },
    mM: { on: null, pos: [60, 150], label: 'Menu service' },
    dU: { type: 'db', pos: [122, -168], r: 16, h: 28, color: 'blue' },
    dO: { type: 'db', pos: [252, -83], r: 16, h: 28, color: 'blue' },
    dP: { type: 'db', pos: [252, 37], r: 16, h: 28, color: 'blue' },
    dM: { type: 'db', pos: [0, 118], r: 16, h: 28, color: 'blue' },
  };
  const OWN_DB = { o1: { from: 'mU', to: 'dU' }, o2: { from: 'mO', to: 'dO' }, o3: { from: 'mP', to: 'dP' }, o4: { from: 'mM', to: 'dM' } };
  const GW = { type: 'box', pos: [-150, 0], size: [62, 62, 34], color: 'purple', icon: 'shield', label: 'API gateway', sub: 'auth · rate limit · routing' };
  const GW_LINKS = { k: null, g: { from: 'client', to: 'gw' }, r1: { from: 'gw', to: 'mU' }, r2: { from: 'gw', to: 'mO' }, r3: { from: 'gw', to: 'mP' }, r4: { from: 'gw', to: 'mM' } };
  const SERVICES = {
    client: { type: 'laptop', pos: [-320, 0], label: 'App' }, gw: GW,
    mU: { ...MOD('Users', 'blue'), pos: [60, -140], label: 'User service' },
    mO: { ...MOD('Orders', 'accent'), pos: [190, -55], label: 'Order service' },
    mP: { ...MOD('Payments', 'yellow'), pos: [190, 65], label: 'Payment service' },
    mM: { ...MOD('Menu', 'green'), pos: [60, 150], label: 'Menu service' },
    dU: SPREAD.dU, dO: SPREAD.dO, dP: SPREAD.dP, dM: SPREAD.dM,
  };

  BK.lesson({
    id: 'monolith-vs-microservices',
    summary: 'One app deployed as one unit, or small services that deploy and scale on their own: what each costs, plus the API gateway in front and service discovery between them.',
    minutes: 9,
    pronounce: { Kubernetes: 'kubernetes', Eureka: 'you-reeka', Kong: 'kong', nginx: 'engine x', gRPC: 'G R P C', AWS: 'A W S' },
    goals: [
      { text: 'What a monolith is, and where it hurts', step: 1 },
      { text: 'Microservices: split by business capability, a database each', step: 2 },
      { text: 'The price: network calls, split data, more operations', step: 3 },
      { text: 'API gateway and service discovery', step: 5 },
      { text: 'When to choose which (start with a modular monolith)', step: 6 },
    ],
    steps: [
      {
        short: 'The monolith', kind: 'concept', title: 'One app, one deploy: the monolith',
        body: [
          'A food delivery app starts as a **monolith**: one codebase with modules for users, menus, orders and payments, deployed as one unit and sharing one database. For a small team this is the fastest way to build: one thing to run, test and debug, and modules call each other with plain function calls.',
          'As the app and the team grow, it starts to hurt. A one-line change redeploys everything. Orders need many more servers at dinner, but you can only scale the whole app.',
        ],
        blocks: [{ type: 'callout', tone: 'note', text: 'A monolith is not a mistake. Most big systems began as one, and many companies still run one happily.' }],
        scene: { ents: { client: { type: 'laptop', pos: [-320, 0], label: 'App' }, ...PACKED,
            mO: { ...PACKED.mO, state: 'hl' },
            t1: { type: 'tag', of: 'mO', text: 'hot at dinner', tone: 'accent', dx: 40, dy: -30 },
            t2: { type: 'tag', of: 'mU', text: 'one change = redeploy all', tone: 'bad', dx: -80, dy: -40 } },
          links: { k: { from: 'client', to: 'mP' }, q: { from: 'mO', to: 'db' } },
          flows: [{ path: ['client', 'mP'], kind: 'req', label: 'POST /orders', back: { kind: 'res', label: '201' }, every: 6 },
            { path: ['mO', 'db'], kind: 'sql', label: 'INSERT', delay: 1.6, every: 6 }] },
      },
      {
        short: 'Microservices', kind: 'how', title: 'Microservices: one service per business capability',
        body: [
          '**Microservices** split the app into small services, one per business capability: users, menu, orders, payments. Each is its own program with its own **database**, owned by one team and **deployed independently**.',
          'Now the orders team ships several times a day without touching payments, and only the order service gets extra copies at dinner. Other services reach the order data only through the order service\'s API, never by reading its tables.',
        ],
        blocks: [{ type: 'compare',
          left: { title: 'You gain', items: ['Deploy one service alone', 'Scale only the hot part', 'Teams own their service end to end'] },
          right: { title: 'Rules that make it work', items: ['Split by business capability', 'A database per service', 'Talk only through APIs or events'] } }],
        scene: { ents: { t1: null, t2: null, ...SPREAD,
            mO: { ...SPREAD.mO, state: 'hl', badge: '×3 copies' } },
          links: { k: { from: 'client', to: 'mO' }, q: null, ...OWN_DB },
          flows: [{ path: ['client', 'mO'], kind: 'req', label: 'POST /orders', back: { kind: 'res', label: '201' }, every: 6 },
            { path: ['mO', 'dO'], kind: 'sql', label: 'own DB', delay: 1.8, every: 6 },
            { path: ['mU', 'dU'], kind: 'sql', delay: 2.4, every: 6 },
            { path: ['mP', 'dP'], kind: 'sql', delay: 2.8, every: 6 },
            { path: ['mM', 'dM'], kind: 'sql', delay: 3.2, every: 6 }] },
      },
      {
        short: 'The price', kind: 'tradeoff', title: 'The price: the network sits between services',
        body: [
          'A function call becomes a **network call**: slower, and it can time out or fail. If payments is slow, every order waits, and the slowness can spread from service to service. Timeouts and circuit breakers are lesson 25.',
          'Data is split too. There is no JOIN or single transaction across two services\' databases, so the system becomes **eventually consistent**. And you now run many deploys, logs and dashboards instead of one.',
        ],
        blocks: [{ type: 'callout', tone: 'note', text: 'Services call each other synchronously (REST, gRPC) when they need the answer now, or publish events (lesson 22) when they do not. A change across services is a **saga**: local steps, each with an undo step.' }],
        scene: { ents: { mP: { state: 'bad' }, mO: { badge: 'waiting…' } },
          links: { c: { from: 'mO', to: 'mP' } },
          flows: [{ path: ['client', 'mO'], kind: 'req', label: 'POST /orders', hold: 2.4, back: { kind: 'fail', label: '504' }, every: 7 },
            { path: ['mO', 'mP'], kind: 'req', label: 'POST /charge', hold: 1.6, back: { kind: 'fail', label: 'timeout' }, delay: 1.2, every: 7 }] },
      },
      {
        short: 'API gateway', kind: 'how', title: 'The API gateway: one front door',
        body: [
          'With many services, the mobile app should not know where each one lives. An **API gateway** is the single entry point. It routes each request by its path: `/orders` to the order service, `/me` to the user service.',
          'It also does the jobs every request needs, in one place: checking the login token, rate limiting, TLS and logging, and sometimes combining answers from several services. Kong, AWS API Gateway and nginx are common. Run more than one, because every request now passes through it.',
        ],
        blocks: [{ type: 'table', head: ['Component', 'What it does'], rows: [
          ['Reverse proxy', 'forwards requests to servers behind it'],
          ['Load balancer', 'spreads requests over copies of one service'],
          ['API gateway', 'front door to many services: routing, auth, limits']] }],
        scene: { ents: { gw: { ...GW, state: 'hl' } },
          links: { ...GW_LINKS, c: null },
          flows: [{ path: ['client', 'gw', 'mO'], kind: 'req', label: 'POST /orders', back: { kind: 'res' }, every: 7 },
            { path: ['client', 'gw', 'mU'], kind: 'req', label: 'GET /me', back: { kind: 'res' }, delay: 2.3, every: 7 },
            { path: ['client', 'gw'], kind: 'fail', label: 'no token: 401', drop: true, delay: 4.6, every: 7 }] },
      },
      {
        short: 'Service discovery', kind: 'how', title: 'Service discovery: finding a service that keeps moving',
        body: [
          'Service instances come and go: containers restart, scale up and down, and get new IP addresses, so a hard-coded address breaks. A **service registry** keeps the live list. Instances register when they start and leave when they stop, and health checks drop dead ones.',
          'In **client-side** discovery the caller asks the registry and picks an instance, as with Netflix Eureka. In **server-side** discovery it calls a router that does the lookup. In Kubernetes, just call the Service name, such as `payments`; the cluster routes it to a healthy pod.',
        ],
        blocks: [{ type: 'code', lang: 'python', caption: 'Kubernetes gives each Service a stable DNS name.', lines: [
          '# call the Service name, not an IP',
          'r = httpx.post(',
          '    "http://payments:8000/charge",',
          '    json={"order_id": 81})'] }],
        scene: { ents: { gw: { state: null },
            reg: { type: 'box', pos: [-170, -135], size: [58, 58, 30], color: 'slate', icon: 'list', label: 'Service registry', state: 'hl' },
            mP: { state: 'good' } },
          links: { rg: { from: 'gw', to: 'reg' }, rp: { from: 'mP', to: 'reg', dashed: true } },
          flows: [{ path: ['mP', 'reg'], kind: 'event', label: 'I am 10.0.3.7', every: 8 },
            { path: ['gw', 'reg'], kind: 'req', label: 'find payments', back: { kind: 'ok', label: '10.0.3.7' }, delay: 2.4, every: 8 },
            { path: ['gw', 'mP'], kind: 'req', label: 'POST /charge', back: { kind: 'ok' }, delay: 4.6, every: 8 }] },
      },
      {
        short: 'Which one, when', kind: 'compare', title: 'Which one, and when',
        body: [
          'Start with a monolith, but a **modular** one: clear modules that own their tables and do not reach into each other\'s code. Most successful microservice systems began as a monolith that grew too big, and boundaries are hard to get right on day one.',
          'Split out a service when there is a real reason: teams blocking each other, one part that must scale or deploy on its own, or very different needs. Without such pain, microservices cost more than they give.',
        ],
        blocks: [{ type: 'compare',
          left: { title: 'Monolith fits', items: ['Small team, new product', 'Simple to run and debug', 'One transaction, real JOINs'] },
          right: { title: 'Microservices fit', items: ['Many teams, clear domains', 'Parts with very different load', 'Independent releases are worth the cost'] } }],
        scene: { reset: true, ents: { client: SERVICES.client, ...PACKED,
            mU: { ...PACKED.mU, state: 'hl' }, mO: { ...PACKED.mO, state: 'hl' }, mP: { ...PACKED.mP, state: 'hl' }, mM: { ...PACKED.mM, state: 'hl' },
            db: { ...PACKED.db, label: 'One database', sub: 'a schema per module' },
            t5: { type: 'tag', of: 'mU', text: 'modular monolith', tone: 'good', dx: -60, dy: -40 } },
          links: { k: { from: 'client', to: 'mP' }, q: { from: 'mO', to: 'db' } },
          flows: [{ path: ['client', 'mP'], kind: 'req', label: 'POST /orders', back: { kind: 'res', label: '201' }, every: 6 },
            { path: ['mO', 'db'], kind: 'sql', label: 'orders schema', delay: 1.6, every: 6 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['Interviewers want the trade-off and a sensible default, not a love of microservices. Name the costs before the gains.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'A monolith is one application deployed as a single unit. Microservices split it into small services, one per business capability, each with its own data, deployed independently and talking over the network.' },
          { type: 'say', title: '30-second answer', text: 'I would start with a modular monolith: simpler to build, test and run. I would split into microservices when teams block each other or parts must scale or deploy separately, cutting by business capability with a database per service. The price is network calls that can fail, eventual consistency instead of joins and transactions, and more operations work. Clients come in through an API gateway for routing, auth and rate limits, and services find each other through service discovery, such as Kubernetes DNS.' },
          { type: 'qa', items: [
            { q: 'What does an API gateway do?', a: 'Single entry point: routes by path, checks auth, rate limits, logs, can combine responses.' },
            { q: 'Gateway vs load balancer?', a: 'A load balancer spreads traffic over copies of one service; a gateway is the front door to many services.' },
            { q: 'What is service discovery?', a: 'A live registry of service instances, so callers find them by name instead of a fixed IP.' }] },
        ],
        scene: { reset: true, ents: SERVICES,
          links: { ...GW_LINKS, ...OWN_DB, c: { from: 'mO', to: 'mP' } },
          flows: [{ path: ['client', 'gw', 'mO'], kind: 'req', label: 'POST /orders', back: { kind: 'res' }, every: 7 },
            { path: ['mO', 'mP'], kind: 'req', label: 'charge', back: { kind: 'ok' }, delay: 1.8, every: 7 },
            { path: ['client', 'gw', 'mM'], kind: 'req', label: 'GET /menu', back: { kind: 'res' }, delay: 3.6, every: 7 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['Microservices are a way to scale teams and parts of a system, paid for with network calls and split data. Choose them for a reason.'],
        blocks: [{ type: 'checklist', items: [
          'Monolith: one codebase, one deploy, one database. Start here, keep it modular.',
          'Microservices: one service per business capability, own database, independent deploys.',
          'The price: network calls that fail, no cross-service JOINs or transactions, more operations.',
          'API gateway: the one front door for routing, auth and rate limits.',
          'Service discovery: a registry or Kubernetes DNS finds live instances by name.'] }],
        scene: { ents: { gw: { state: 'hl' } },
          flows: [{ path: ['client', 'gw', 'mU'], kind: 'req', back: { kind: 'res' }, every: 6 },
            { path: ['client', 'gw', 'mO'], kind: 'req', back: { kind: 'res' }, delay: 1.5, every: 6 },
            { path: ['client', 'gw', 'mP'], kind: 'req', back: { kind: 'res' }, delay: 3, every: 6 },
            { path: ['client', 'gw', 'mM'], kind: 'req', back: { kind: 'res' }, delay: 4.5, every: 6 }] },
      },
    ],
  });
})();
