/* Lesson 5: What Makes an API RESTful (research: notes/research/R1-web-api.md, lesson L5) */
(() => {
  // --- steps 1-4: app, backend, database ---
  const BASE = {
    cpad: { type: 'pad', pos: [-295, 60], size: [120, 120, 12], label: 'Client' },
    bpad: { type: 'pad', pos: [10, 40], size: [160, 130, 12], label: 'Backend' },
    dpad: { type: 'pad', pos: [290, 60], size: [120, 120, 12], label: 'Data' },
    laptop: { type: 'laptop', on: 'cpad', pos: [-290, 38], label: 'Food app', top: 'App' },
    api: { type: 'server', on: 'bpad', pos: [20, 16], label: 'API server' },
    db: { type: 'db', on: 'dpad', pos: [298, 42], label: 'Database' },
  };
  const LINKS = { l1: { from: 'laptop', to: 'api', label: 'HTTP' }, l2: { from: 'api', to: 'db' } };
  // --- steps 2-3: the API seen as resources ---
  const RES = {
    users: { type: 'box', on: 'bpad', pos: [0, -4], size: [40, 40, 30], color: 'blue', icon: 'user', label: '/users' },
    orders: { type: 'box', on: 'bpad', pos: [46, 23], size: [40, 40, 30], color: 'accent', icon: 'box', label: '/orders' },
    menu: { type: 'box', on: 'bpad', pos: [92, 50], size: [40, 40, 30], color: 'green', icon: 'list', label: '/menu' },
  };
  const RES_LINKS = { r1: { from: 'laptop', to: 'users' }, r2: { from: 'laptop', to: 'orders' }, r3: { from: 'laptop', to: 'menu' } };
  // --- steps 5-8: load balancer and identical stateless replicas ---
  const SCALE = {
    cpad: { type: 'pad', pos: [-300, 50], size: [120, 120, 12], label: 'Clients' },
    laptop: { type: 'laptop', on: 'cpad', pos: [-310, 30], label: 'Asha', top: 'App' },
    phone: { type: 'phone', on: 'cpad', pos: [-252, 68], label: 'Rahul' },
    lb: { type: 'box', pos: [-150, 25], size: [50, 50, 30], color: 'purple', icon: 'arrow', label: 'Load balancer' },
    a1: { type: 'server', pos: [15, -100], size: [52, 52], units: 2, label: 'API 1' },
    a2: { type: 'server', pos: [15, 15], size: [52, 52], units: 2, label: 'API 2' },
    a3: { type: 'server', pos: [15, 130], size: [52, 52], units: 2, label: 'API 3' },
    same: { type: 'note', pos: [-45, -185], size: 'small', tone: 'muted', text: 'identical copies, no memory' },
    redis: { type: 'cache', pos: [185, -50], label: 'Redis', sub: 'shared sessions' },
    db: { type: 'db', pos: [280, 75], label: 'Database' },
  };
  const SCALE_LINKS = {
    c1: { from: 'laptop', to: 'lb' }, c2: { from: 'phone', to: 'lb' },
    b1: { from: 'lb', to: 'a1' }, b2: { from: 'lb', to: 'a2' }, b3: { from: 'lb', to: 'a3' },
    d1: { from: 'a1', to: 'redis', dashed: true }, d2: { from: 'a2', to: 'db', dashed: true }, d3: { from: 'a3', to: 'db', dashed: true },
  };

  BK.lesson({
    id: 'rest-principles',
    summary: 'REST is a style for designing APIs on HTTP: resources with URLs, one uniform set of methods, and stateless requests that let any server answer.',
    minutes: 8,
    pronounce: { HATEOAS: 'hate-ee-oss', Redis: 'reddis', Fielding: 'Fielding' },
    goals: [
      { text: 'REST vs HTTP, and the REST constraints', step: 1 },
      { text: 'Resources and representations', step: 2 },
      { text: 'Uniform interface and client–server', step: 3 },
      { text: 'What stateless means', step: 4 },
      { text: 'Why stateless servers scale', step: 5 },
      { text: 'Cacheable, layered and HATEOAS', step: 6 },
    ],
    steps: [
      {
        short: 'REST vs HTTP', kind: 'concept', title: 'REST is a style, HTTP is the protocol',
        body: [
          '**HTTP** is the protocol: the rules for sending requests and responses. **REST**, short for Representational State Transfer, is a **style** for designing APIs on top of it.',
          'An API is **RESTful** when it follows the constraints in the table. Using HTTP alone is not enough: one endpoint that takes an "action" field for everything is not RESTful.',
        ],
        blocks: [{ type: 'table', head: ['Constraint', 'Meaning'], rows: [
          ['Client–server', 'separate app, server'],
          ['Stateless', 'no session on server'],
          ['Cacheable', 'replies can be reused'],
          ['Uniform interface', 'URLs + same methods'],
          ['Layered system', 'proxies can sit between'],
          ['Code on demand', 'optional: send code']] }],
        scene: { ents: { ...BASE,
            req: { type: 'card', pos: [-140, -86], title: 'An HTTP request', icon: 'arrow', color: 'blue', lines: ['GET /users/7 HTTP/1.1', 'Accept: application/json'] },
            t1: { type: 'tag', of: 'api', text: 'REST: how the API is designed', tone: 'accent', dx: 30, dy: -44 } },
          links: LINKS,
          flows: [{ path: ['laptop', 'api', 'db'], kind: 'req', label: 'GET /users/7', back: { kind: 'res', label: '200 + JSON' }, every: 6 }] },
      },
      {
        short: 'Resources', kind: 'concept', title: 'Resources and representations',
        body: [
          'In REST, everything the API exposes is a **resource**: a thing, named by a noun, with its own URL. A user is `/users/7`, an order is `/orders/501`.',
          'You never touch the resource itself. The server sends a **representation** of its current state, usually JSON, and you send representations back to change it. That is where the name Representational State Transfer comes from.',
        ],
        blocks: [{ type: 'callout', tone: 'tip', text: 'URLs are nouns, methods are verbs: `POST /orders`, not `/createOrder`. Lesson 6 covers URL design.' }],
        scene: { ents: { req: null, t1: null, api: null, ...RES, db: { state: 'dim' },
            rep: { type: 'card', pos: [-130, -86], title: 'Representation of /users/7', icon: 'code', color: 'blue', lines: ['{ "id": 7,', '  "name": "Asha",', '  "city": "Pune" }'] } },
          links: RES_LINKS,
          flows: [
            { path: ['laptop', 'users'], kind: 'req', label: 'GET /users/7', back: { kind: 'res', label: 'JSON of user 7' }, every: 9 },
            { path: ['laptop', 'orders'], kind: 'req', label: 'GET /orders/501', back: { kind: 'res', label: 'JSON of order' }, delay: 3, every: 9 },
            { path: ['laptop', 'menu'], kind: 'req', label: 'GET /menu', back: { kind: 'res', label: 'JSON list' }, delay: 6, every: 9 }] },
      },
      {
        short: 'Uniform interface', kind: 'how', title: 'One uniform interface, client and server apart',
        body: [
          '**Uniform interface**: every resource is used the same way. GET reads, POST creates, PUT and PATCH update, DELETE removes, and status codes mean the same everywhere. Learn one endpoint and you can guess the rest.',
          '**Client–server**: the app knows only URLs and JSON. The server can change its database or code freely, and the app keeps working as long as the interface stays the same.',
        ],
        blocks: [{ type: 'code', lang: 'http', lines: [
          'GET    /users/7',
          'POST   /orders',
          'PATCH  /orders/501',
          'DELETE /cart/items/8',
          'GET    /menu?veg=true'] }],
        scene: { ents: { rep: null, db: { state: 'hl' },
            t2: { type: 'tag', of: 'laptop', text: 'knows only URLs + JSON', tone: 'info', dx: 0, dy: -40 },
            t3: { type: 'tag', of: 'db', text: 'free to change', tone: 'good', dx: 0, dy: -38 } },
          links: { d1: { from: 'users', to: 'db', dashed: true }, d2: { from: 'orders', to: 'db', dashed: true }, d3: { from: 'menu', to: 'db', dashed: true } },
          flows: [
            { path: ['laptop', 'users'], kind: 'req', label: 'GET', back: { kind: 'ok', label: '200' }, every: 9 },
            { path: ['laptop', 'orders'], kind: 'req', label: 'POST', back: { kind: 'ok', label: '201' }, delay: 2.2, every: 9 },
            { path: ['laptop', 'orders'], kind: 'req', label: 'PATCH', back: { kind: 'ok', label: '200' }, delay: 4.4, every: 9 },
            { path: ['laptop', 'menu'], kind: 'req', label: 'GET', back: { kind: 'ok', label: '200' }, delay: 6.6, every: 9 }] },
      },
      {
        short: 'Stateless', kind: 'concept', title: 'Stateless: every request stands alone',
        body: [
          '**Stateless** means the server keeps no memory of the client between requests. Each request carries everything needed to handle it: who you are (a token), which resource, which page.',
          'The server does not remember "Asha logged in" or "she is on page 2". Data still lives in the database; only the conversation with one client is not kept.',
        ],
        blocks: [
          { type: 'compare', left: { title: 'Stateful (avoid)', items: ['Server remembers you', 'Same server every time', 'Restart logs you out'] }, right: { title: 'Stateless (REST)', items: ['Token in every request', 'Any server can answer', 'Restart loses nothing'] } },
          { type: 'code', lang: 'python', caption: 'FastAPI: the user comes from the token on every request, the page from the URL.', lines: [
            '@app.get("/orders")',
            'async def my_orders(page: int = 1,',
            '        user=Depends(current_user)):',
            '    return await orders.list(user.id, page)'] },
        ],
        scene: { ents: { users: null, orders: null, menu: null, t2: null, t3: null, ...BASE, api: { ...BASE.api, badge: 'no memory' },
            req: { type: 'card', pos: [-140, -86], title: 'Every request carries', icon: 'key', color: 'yellow', lines: ['GET /orders?page=2', 'Authorization: Bearer eyJhb…'] } },
          links: { l1: { from: 'laptop', to: 'api' }, l2: { from: 'api', to: 'db' } },
          flows: [{ path: ['laptop', 'api', 'db'], kind: 'auth', count: 3, gap: 0.9, labels: ['page 1 + token', 'page 2 + token', 'page 3 + token'], back: { kind: 'res', label: 'JSON' }, every: 8 }] },
      },
      {
        short: 'Why it scales', kind: 'why', title: 'Why stateless servers scale',
        body: [
          'Because no server remembers anyone, a **load balancer** can send each request to **any** copy of the server. Need more capacity? Add copies. One crashes? The others carry on, and nobody is logged out.',
          'If you really need session data, keep it in a **shared store** like Redis, not in one server\'s memory. Lesson 16 shows load balancers in depth.',
        ],
        blocks: [{ type: 'callout', tone: 'interview', text: 'Statelessness is what makes **horizontal scaling** easy: identical servers, and any one can answer any request.' }],
        scene: { reset: true, ents: { ...SCALE, a3: { ...SCALE.a3, state: 'off' },
            t4: { type: 'tag', of: 'a3', text: 'crashed: nobody logged out', tone: 'bad', dx: -120, dy: 30 } },
          links: SCALE_LINKS,
          flows: [
            { path: ['laptop', 'lb', 'a1'], kind: 'auth', label: 'Asha + token', back: { kind: 'res', label: '200' }, every: 8 },
            { path: ['phone', 'lb', 'a2'], kind: 'auth', label: 'Rahul + token', back: { kind: 'res', label: '200' }, delay: 2.6, every: 8 },
            { path: ['laptop', 'lb', 'a2'], kind: 'auth', label: 'Asha again', back: { kind: 'res', label: '200' }, delay: 5.2, every: 8 },
            { path: ['a1', 'redis'], kind: 'data', label: 'session', delay: 1, every: 8 }] },
      },
      {
        short: 'Cache, layers, HATEOAS', kind: 'how', title: 'Cacheable, layered, and HATEOAS',
        body: [
          '**Cacheable**: a response says whether it may be reused, with headers like Cache-Control, so a CDN or browser can answer repeat GETs without reaching your server.',
          '**Layered system**: the client cannot tell whether it talks to the server, a cache, or a load balancer in between.',
          '**HATEOAS** means responses include links to the next possible actions. It is part of strict REST, but rare in real APIs.',
        ],
        blocks: [{ type: 'code', lang: 'json', caption: 'A HATEOAS-style response', lines: [
          '{ "id": 501,',
          '  "status": "placed",',
          '  "links": {',
          '    "cancel": "/orders/501/cancel"',
          '} }'] }],
        scene: { ents: { t4: null,
            cdn: { type: 'cloud', pos: [-215, -80], w: 100, top: 'CDN', label: 'Cache layer' },
            hl: { type: 'card', pos: [195, -120], title: 'Response with links', icon: 'arrow', color: 'green', lines: ['"status": "placed",', '"cancel": "/orders/501/cancel"'] } },
          links: { k1: { from: 'laptop', to: 'cdn', dashed: true } },
          flows: [
            { path: ['laptop', 'cdn'], kind: 'req', label: 'GET /menu', back: { kind: 'ok', label: '200 from cache' }, every: 9 },
            { path: ['phone', 'lb', 'a2', 'db'], kind: 'req', label: 'POST /orders', back: { kind: 'ok', label: '201 + links' }, delay: 3.5, every: 9 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['"What is REST?" is the most asked API question. Give the definition, name the constraints, and spend your time on statelessness.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'REST is an architectural style for APIs over HTTP: resources are identified by URLs, handled through a uniform set of methods, and every request is stateless, carrying all the context the server needs.' },
          { type: 'say', title: '30-second answer', text: 'REST models everything as resources with URLs, like /orders/501, and uses the standard HTTP methods and status codes on all of them. Clients exchange representations, usually JSON. The key constraint is statelessness: each request carries its own token and parameters, and the server keeps no session in memory. That is why REST APIs scale horizontally: any server behind the load balancer can answer. Responses can be cached, layers like CDNs and gateways can sit in between, and strict REST adds HATEOAS links, which few real APIs use.' },
          { type: 'qa', items: [
            { q: 'REST vs HTTP?', a: 'HTTP is the protocol. REST is a design style that usually runs on HTTP; an HTTP API is not automatically RESTful.' },
            { q: 'What does stateless mean?', a: 'The server keeps no client session between requests; each request carries all it needs, such as the auth token.' },
            { q: 'What is HATEOAS?', a: 'Responses include links to the next allowed actions, so clients can navigate the API. Strict REST requires it; most real APIs skip it.' }] },
        ],
        scene: { ents: { cdn: null, hl: null, a3: { state: 'good' } },
          flows: [
            { path: ['laptop', 'lb', 'a1'], kind: 'auth', label: 'token', back: { kind: 'res', label: '200' }, every: 7 },
            { path: ['phone', 'lb', 'a2'], kind: 'auth', label: 'token', back: { kind: 'res', label: '200' }, delay: 2.3, every: 7 },
            { path: ['laptop', 'lb', 'a3'], kind: 'auth', label: 'token', back: { kind: 'res', label: '200' }, delay: 4.6, every: 7 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['Resources, one uniform interface, and stateless requests: that is the heart of REST.'],
        blocks: [{ type: 'checklist', items: [
          'HTTP is the protocol; REST is a style of designing APIs on it.',
          'Resources are nouns with URLs; clients exchange representations, usually JSON.',
          'Uniform interface: the same methods and codes on every resource; client and server change independently.',
          'Stateless: each request carries everything (like a token); no session in server memory.',
          'Stateless means any copy can answer, so it scales out. Cacheable and layered; HATEOAS is rare.'] }],
        scene: { ents: { a1: { state: 'good' }, a2: { state: 'good' }, a3: { state: 'good' } },
          flows: [
            { path: ['laptop', 'lb', 'a1'], kind: 'auth', label: 'request', back: { kind: 'res', label: 'JSON' }, every: 6 },
            { path: ['phone', 'lb', 'a3'], kind: 'auth', label: 'request', back: { kind: 'res', label: 'JSON' }, delay: 3, every: 6 }] },
      },
    ],
  });
})();
