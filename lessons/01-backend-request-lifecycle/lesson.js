/* Lesson 1: What a Backend Is: the Life of a Request (research: notes/research/R1-web-api.md, lesson L1) */
(() => {
  // --- the outside view: clients, the backend, the data ---
  const OUTSIDE = {
    cpad: { type: 'pad', pos: [-270, 40], size: [120, 120, 12], label: 'Clients' },
    bpad: { type: 'pad', pos: [0, 0], size: [150, 130, 12], label: 'Backend' },
    dpad: { type: 'pad', pos: [270, 40], size: [120, 120, 12], label: 'Data' },
    laptop: { type: 'laptop', on: 'cpad', pos: [-262, 2], label: 'Browser', top: 'shop.in' },
    phone: { type: 'phone', on: 'cpad', pos: [-206, 40], label: 'App' },
    api: { type: 'server', on: 'bpad', pos: [14, -16], label: 'API server', sub: 'Python · FastAPI' },
    db: { type: 'db', on: 'dpad', pos: [284, 14], label: 'PostgreSQL' },
  };
  const OUT_LINKS = { l1: { from: 'laptop', to: 'api' }, l2: { from: 'phone', to: 'api' }, l3: { from: 'api', to: 'db', label: 'SQL' } };

  // --- the inside view: one request through the layers (world coordinates: +x = down-right, -y = up-right) ---
  const Y0 = -40;
  const INSIDE = {
    client: { type: 'laptop', at: [-330, Y0], label: 'Client', top: 'POST' },
    log: { type: 'box', at: [-225, Y0], size: [26, 70, 44], color: 'teal', label: 'Logging', icon: 'file' },
    auth: { type: 'box', at: [-150, Y0], size: [26, 70, 44], color: 'yellow', label: 'Auth check', icon: 'lock' },
    router: { type: 'box', at: [-62, Y0], size: [60, 60, 32], color: 'purple', label: 'Router', icon: 'arrow' },
    handler: { type: 'box', at: [40, Y0], size: [64, 64, 40], color: 'accent', label: 'Handler', icon: 'code' },
  };
  const IN_LINKS = { i1: { from: 'client', to: 'log' }, i2: { from: 'log', to: 'auth' }, i3: { from: 'auth', to: 'router' }, i4: { from: 'router', to: 'handler' } };
  const LAYERS = {
    service: { type: 'box', at: [40, -150], size: [64, 64, 40], color: 'blue', label: 'Service', sub: 'business rules', icon: 'gear' },
    repo: { type: 'box', at: [40, -250], size: [64, 64, 40], color: 'green', label: 'Repository', sub: 'all the SQL', icon: 'db' },
    store: { type: 'db', at: [40, -355], label: 'Database' },
  };
  const LAYER_LINKS = { i5: { from: 'handler', to: 'service' }, i6: { from: 'service', to: 'repo' }, i7: { from: 'repo', to: 'store' } };
  const FULL = ['client', 'log', 'auth', 'router', 'handler', 'service', 'repo', 'store'];

  BK.lesson({
    id: 'backend-request-lifecycle',
    summary: 'The program behind every app: it receives a request, applies the rules, talks to the database and sends an answer back.',
    minutes: 8,
    pronounce: { FastAPI: 'Fast A P I', PostgreSQL: 'Postgres', Uvicorn: 'you-vee-corn', Gunicorn: 'G unicorn' },
    goals: [
      { text: 'What a backend does (and the frontend does not)', step: 1 },
      { text: 'The parts of a request and a response', step: 2 },
      { text: 'How one server serves many users at once', step: 3 },
      { text: 'Middleware, router and handler', step: 4 },
      { text: 'Service and repository layers, MVC vs layered', step: 6 },
      { text: 'The 30-second interview answer', step: 7 },
    ],
    steps: [
      {
        short: 'Two halves', kind: 'concept', title: 'Every app has two halves',
        body: [
          'The **frontend** is what you see and tap: a web page or a mobile app. The **backend** is a program running on a server that does the real work.',
          'It checks who you are, applies the business rules, reads and writes the database, and sends back an answer. The frontend never talks to the database directly.',
        ],
        blocks: [{ type: 'layers', items: [{ title: 'Frontend', sub: 'browser · mobile app' }, { title: 'Backend', sub: 'rules · security · data access', hl: true }, { title: 'Database', sub: 'orders · users · payments' }] }],
        scene: { ents: OUTSIDE, links: OUT_LINKS,
          flows: [{ path: ['laptop', 'api', 'db'], kind: 'req', label: 'GET /orders', back: { kind: 'res', label: 'rows → JSON' }, every: 5.5 },
            { path: ['phone', 'api'], kind: 'req', label: 'GET', back: { kind: 'res', label: 'JSON' }, delay: 2.4, every: 5.5 }] },
      },
      {
        short: 'Request & response', kind: 'concept', title: 'An API is a contract',
        body: [
          'The frontend and backend talk through an **API**: a fixed list of requests the backend accepts. Each one is an **endpoint**: an HTTP method plus a path, like `GET /orders/42`.',
          'Every response comes back with three parts: a **status code** (200 means OK), **headers** (like the content type) and a **body**, usually JSON.',
        ],
        blocks: [
          { type: 'table', head: ['Endpoint', 'Meaning'], rows: [['`GET /orders`', 'list my orders'], ['`GET /orders/42`', 'one order'], ['`POST /orders`', 'place a new order']] },
          { type: 'callout', tone: 'insight', text: 'Same path, different method = a different endpoint. `GET /orders` reads, `POST /orders` creates.' },
        ],
        scene: { ents: {
            req: { type: 'card', pos: [-150, -128], title: 'Request', icon: 'arrow', color: 'blue', lines: ['GET /orders/42', 'Authorization: Bearer …'] },
            res: { type: 'card', pos: [150, -128], title: 'Response', icon: 'check', color: 'green', lines: ['200 OK', 'Content-Type: application/json', '{ "id": 42, "status": "paid" }'] },
            api: { state: 'hl' } },
          flows: [{ path: ['laptop', 'api'], kind: 'req', label: 'GET /orders/42', back: { kind: 'res', label: '200 OK' }, every: 4.5 }] },
      },
      {
        short: 'Many at once', kind: 'how', title: 'One server, many users at the same time',
        body: [
          'A server program such as **Uvicorn** (for FastAPI) or **Node** (for Express) listens on a **port** and accepts every incoming request.',
          'It never serves one user and makes the rest wait. Each request goes to a worker: a thread, a process, or an **async event loop** that switches to another request while one waits for the database.',
        ],
        blocks: [{ type: 'callout', tone: 'real', text: 'Threads and processes are from the OS course. Here you only need the idea: many requests are in flight at once, so the server must not keep one user\'s data in a shared variable.' }],
        scene: { ents: { req: null, res: null, api: { state: 'busy', badge: ':8000' },
            t1: { type: 'tag', of: 'api', text: 'workers / event loop', dx: 0, dy: -46 } },
          flows: [{ path: ['laptop', 'api'], kind: 'req', count: 3, gap: 0.45, labels: ['user A', 'user B', 'user C'], back: { kind: 'res', label: 'JSON' }, every: 4.8 },
            { path: ['phone', 'api'], kind: 'req', count: 2, gap: 0.5, labels: ['user D', 'user E'], delay: 1.2, back: { kind: 'res', label: 'JSON' }, every: 4.8 },
            { path: ['api', 'db'], kind: 'sql', label: 'SELECT', delay: 0.8, every: 2.4 }] },
      },
      {
        short: 'Middleware & router', kind: 'how', title: 'Inside: middleware, then the router',
        body: [
          'Inside the app, a request first passes **middleware**: small functions that run on every request, such as logging, checking the login token, or adding CORS headers. Middleware can stop a request early.',
          'Then the **router** looks at the method and path and picks the one **handler** function written for that endpoint.',
        ],
        blocks: [{ type: 'code', lang: 'python', lines: [
          '@app.middleware("http")            # runs on every request',
          'async def log_time(request, call_next):',
          '    response = await call_next(request)',
          '    return response',
          '',
          '@app.post("/orders")               # router: method + path',
          'async def create_order(body: OrderIn):',
          '    return await order_service.place(body)'] }],
        scene: { reset: true, ents: INSIDE, links: IN_LINKS,
          flows: [{ path: ['client', 'log', 'auth', 'router', 'handler'], kind: 'req', label: 'POST /orders', every: 5, speed: 260 },
            { path: ['client', 'log', 'auth'], kind: 'fail', label: 'no token → 401', drop: true, delay: 2.6, every: 5 }] },
      },
      {
        short: 'Service & repository', kind: 'how', title: 'Handler, service, repository, database',
        body: [
          'The handler stays thin. It hands the work to a **service**, where the business rules live: is the item in stock, is the coupon valid?',
          'The service asks a **repository**, the only layer that talks to the database. The answer travels back up the same path, and the client gets `201 Created`.',
        ],
        blocks: [{ type: 'flow', items: ['Router', 'Handler', 'Service', 'Repository', 'Database'], hl: [2, 3] }],
        scene: { ents: LAYERS, links: LAYER_LINKS,
          flows: [{ path: FULL, kind: 'req', label: 'POST /orders', back: { kind: 'ok', label: '201 Created' }, every: 9, speed: 320 }] },
      },
      {
        short: 'Why layers', kind: 'compare', title: 'Why split the code into layers?',
        body: [
          'Each layer has one job. You can test the service without a real database, and you can move from MySQL to PostgreSQL by changing only the repository.',
          '**MVC** is the same idea for apps that render web pages: the Model holds data, the View draws the page, and the Controller handles the request.',
        ],
        blocks: [
          { type: 'compare', left: { title: 'MVC (server-rendered pages)', items: ['Model: data + rules', 'View: the HTML page', 'Controller: takes the request'] }, right: { title: 'Layered API (JSON)', items: ['Router + handler (controller)', 'Service: business rules', 'Repository: database access'] } },
          { type: 'callout', tone: 'tip', text: 'FastAPI\'s `Depends(get_db)` hands a layer what it needs instead of letting it build it. That is **dependency injection**, and it is why layers are easy to test.' },
        ],
        scene: { ents: { service: { state: 'hl' }, repo: { state: 'hl' },
            t2: { type: 'tag', of: 'service', text: 'test it alone', num: '1', dx: 70, dy: 150 },
            t3: { type: 'tag', of: 'repo', text: 'swap the database here', num: '2', dx: 160, dy: 125 } },
          flows: [{ path: ['handler', 'service', 'repo', 'store'], kind: 'req', label: 'call', back: { kind: 'res', label: 'data' }, every: 5 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['Interviewers ask this to see if you know where code belongs. Walk the request from the outside in, then back out.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'The backend is the server side of an application. It receives requests through an API, applies security and business rules, reads and writes data, and returns a response.' },
          { type: 'say', title: '30-second answer', text: 'A request reaches the web server, which hands it to the app. Middleware runs first for things like logging and auth. The router maps the method and path to a handler. The handler calls a service with the business rules, which uses a repository to read or write the database. The response goes back with a status code, headers and a JSON body.' },
          { type: 'qa', items: [
            { q: 'What is middleware? Give two examples.', a: 'Code that runs on every request before (and after) the handler: request logging, auth token checks, CORS headers, timing, compression.' },
            { q: 'Where does business logic go?', a: 'In the service layer: not in the handler (keep it thin) and not in the repository (only data access).' },
            { q: 'What is an endpoint?', a: 'One operation of an API: an HTTP method plus a path, such as `POST /orders`.' }] },
        ],
        scene: { ents: { t2: null, t3: null },
          flows: [{ path: FULL, kind: 'req', label: 'POST /orders', back: { kind: 'ok', label: '201 Created' }, every: 9, speed: 320 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['You followed one request all the way in and back out. Every later lesson zooms into one part of this picture.'],
        blocks: [{ type: 'checklist', items: [
          'Frontend = what users see. Backend = rules, security and data, on a server.',
          'An endpoint is a method + a path; a response is status + headers + body.',
          'Many requests are handled at once by workers or an async event loop.',
          'Middleware runs on every request; the router picks the handler.',
          'Handler → service (rules) → repository (SQL) → database, and back.'] }],
        scene: { ents: { handler: { state: 'hl' } },
          flows: [{ path: FULL, kind: 'req', label: 'request', back: { kind: 'res', label: 'response' }, every: 9, speed: 320 }] },
      },
    ],
  });
})();
