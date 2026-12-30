/* Lesson 6: Designing REST Endpoints and Versioning (research: notes/research/R1-web-api.md L6 + notes/research/lessons/06-rest-api-design.md) */
(() => {
  // --- two clients (a new app and an old app still on phones), the backend, the data ---
  const BASE = {
    cpad: { type: 'pad', pos: [-295, 60], size: [120, 120, 12], label: 'Clients' },
    bpad: { type: 'pad', pos: [10, 40], size: [160, 130, 12], label: 'Backend' },
    dpad: { type: 'pad', pos: [290, 60], size: [120, 120, 12], label: 'Data' },
    laptop: { type: 'laptop', on: 'cpad', pos: [-325, 30], label: 'New app', top: 'App' },
    phone: { type: 'phone', on: 'cpad', pos: [-245, 76], label: 'Old app' },
    api: { type: 'server', on: 'bpad', pos: [20, 16], label: 'API server' },
    db: { type: 'db', on: 'dpad', pos: [298, 42], label: 'Database' },
  };
  const LINKS = { l1: { from: 'laptop', to: 'api' }, l0: { from: 'phone', to: 'api' }, l2: { from: 'api', to: 'db' } };
  // --- version routers (steps 4, 7, 8) ---
  const ROUTERS = {
    v1: { type: 'box', on: 'bpad', pos: [-5, -12], size: [50, 50, 38], color: 'slate', icon: 'layers', label: '/v1 router' },
    v2: { type: 'box', on: 'bpad', pos: [90, 50], size: [50, 50, 38], color: 'accent', icon: 'layers', label: '/v2 router' },
  };
  const R_LINKS = { p1: { from: 'phone', to: 'v1' }, p2: { from: 'laptop', to: 'v2' }, q1: { from: 'v1', to: 'db' }, q2: { from: 'v2', to: 'db' } };
  const SPEC = { spec: { type: 'stack', pos: [178, 125], n: 3, size: [62, 46], color: 'yellow', label: 'openapi.json', sub: 'auto-generated' } };

  BK.lesson({
    id: 'rest-api-design',
    summary: 'Design endpoints anyone can guess: plural nouns, path for which item, query for filters, a version for breaking changes, and an OpenAPI contract.',
    minutes: 9,
    pronounce: { FastAPI: 'Fast A P I', OpenAPI: 'Open A P I', APIRouter: 'A P I Router', v1: 'v one', v2: 'v two', Azure: 'Azure' },
    goals: [
      { text: 'Name URLs: plural nouns, the method as the verb, one level of nesting', step: 1 },
      { text: 'Path parameters vs query parameters', step: 2 },
      { text: 'Breaking changes and the ways to version', step: 3 },
      { text: 'Run v1 and v2 side by side, then retire v1', step: 4 },
      { text: 'Document the API with OpenAPI (and Swagger vs OpenAPI)', step: 5 },
      { text: 'Answer "design the API for X"', step: 6 },
    ],
    steps: [
      {
        short: 'Naming URLs', kind: 'concept', title: 'Name resources with nouns, not verbs',
        body: [
          'A good API is predictable. Every URL names a **resource** with a **plural noun**: `/orders`, `/restaurants`. The HTTP method is the verb, so `GET /orders`, not `/getOrders`.',
          'Use lowercase with hyphens, like `/menu-items`. Nest one level when a child truly belongs to a parent: `/users/7/orders`. Deeper chains get hard to use, so filter instead. For an action that is not plain CRUD, a verb at the end is fine: Stripe cancels a payment with `POST …/cancel`.',
        ],
        blocks: [{ type: 'table', head: ['Avoid', 'Use'], caption: 'A URI names a resource; a URL is a URI that also says where to find it.', rows: [
          ['`/getOrders`', '`GET /orders`'],
          ['`/createOrder`', '`POST /orders`'],
          ['`/deleteOrder?id=7`', '`DELETE /orders/7`'],
          ['`/Menu_Items`', '`/menu-items`']] }],
        scene: { ents: { ...BASE,
            bad: { type: 'card', pos: [-165, -90], title: 'Verbs in the URL', icon: 'x', color: 'red', lines: ['/getOrders', '/createOrder', '/deleteOrder?id=7', '/getUserOrders?user=7'] },
            good: { type: 'card', pos: [160, -95], title: 'Nouns + methods', icon: 'check', color: 'green', lines: ['GET    /orders', 'POST   /orders', 'DELETE /orders/7', 'GET    /users/7/orders'] } },
          links: LINKS,
          flows: [
            { path: ['laptop', 'api', 'db'], kind: 'req', label: 'GET /orders', back: { kind: 'res', label: '200 list' }, every: 8 },
            { path: ['phone', 'api', 'db'], kind: 'req', label: 'GET /users/7/orders', back: { kind: 'res', label: '200 list' }, delay: 4, every: 8 }] },
      },
      {
        short: 'Path vs query', kind: 'compare', title: 'Path parameters vs query parameters',
        body: [
          'A **path parameter** says *which* resource: `/users/7/orders` means user 7\'s orders. Change it and you point at a different thing.',
          'A **query parameter** says *how* to filter, sort or page the result: `?status=paid&limit=5`. It is optional and has a default. In FastAPI, any function argument that is not in the path becomes a query parameter.',
        ],
        blocks: [{ type: 'code', lang: 'python', caption: '`GET /users/7/orders?status=paid` gives user_id=7, status="paid", limit=20.', lines: [
          '@app.get("/users/{user_id}/orders")',
          'async def user_orders(',
          '    user_id: int,      # path',
          '    status: str = "",  # query',
          '    limit: int = 20,   # query',
          '): ...'] }],
        scene: { ents: { bad: null, good: null,
            url: { type: 'card', pos: [-150, -88], title: 'Anatomy of a URL', icon: 'search', color: 'blue', lines: ['GET /users/7/orders?status=paid', '    └──── path ───┘ └─ query ─┘', '    which resource  how to filter'] },
            rows: { type: 'card', pos: [280, -60], title: 'Filtered rows', icon: 'filter', color: 'teal', lines: ['#501 paid   ₹450', '#507 paid   ₹120', '#509 failed (skip)'] } },
          flows: [{ path: ['laptop', 'api', 'db'], kind: 'req', label: 'user 7 · paid', back: { kind: 'res', label: '2 orders' }, every: 7 }] },
      },
      {
        short: 'Breaking changes', kind: 'concept', title: 'Breaking changes need a new version',
        body: [
          'Old app versions stay on phones for months. Rename `total` to `amount` and every old app that reads `total` breaks. Removing or renaming a field, changing its type, or adding a required field is a **breaking change**. Adding an endpoint or an optional field is safe.',
          'For a breaking change, publish a new **version**. **URL versioning**, `/v1/orders`, is the most common and the easiest to test. Some APIs use a header, like Stripe\'s `Stripe-Version`, or a query parameter, like Azure\'s `api-version`.',
        ],
        blocks: [{ type: 'compare', left: { title: 'Safe: same version', items: ['Add an endpoint', 'Add an optional field', 'Add a response field'] }, right: { title: 'Breaking: new version', items: ['Remove or rename a field', 'Change a field\'s type', 'Make a field required'] } }],
        scene: { ents: { url: null, rows: null, phone: { state: 'bad' },
            diff: { type: 'card', pos: [-150, -88], title: 'Renamed in place', icon: 'warn', color: 'red', lines: ['- "total": 450', '+ "amount": 450', 'old app reads total: crash'] },
            ver: { type: 'card', pos: [190, -95], title: 'Where the version goes', icon: 'tag', color: 'purple', lines: ['path    /v1/orders', 'header  Stripe-Version: …', 'query   ?api-version=…'] } },
          flows: [
            { path: ['phone', 'api', 'db'], kind: 'req', label: 'GET /orders/501', back: { kind: 'fail', label: '"amount" ?!' }, every: 8 },
            { path: ['laptop', 'api', 'db'], kind: 'req', label: 'GET /orders/501', back: { kind: 'ok', label: '"amount": 450' }, delay: 4, every: 8 }] },
      },
      {
        short: 'v1 and v2', kind: 'how', title: 'Deprecate, do not break: v1 and v2 side by side',
        body: [
          'Ship v2 next to v1. New apps call v2; old apps keep calling v1 until they update. In FastAPI each version is an **APIRouter** with its own prefix.',
          'Mark old routes `deprecated=True` so the docs show it, and send **Deprecation** and **Sunset** headers to say when v1 will stop. Watch your logs: when almost nobody calls v1, announce the date and remove it.',
        ],
        blocks: [
          { type: 'code', lang: 'python', lines: [
            'v1 = APIRouter(prefix="/v1")',
            'v2 = APIRouter(prefix="/v2")',
            '@v1.get("/orders/{id}",',
            '        deprecated=True)',
            'async def order_v1(id: int): ...',
            'app.include_router(v1)',
            'app.include_router(v2)'] },
          { type: 'code', lang: 'http', caption: 'Deprecated on 31 Dec 2026; v1 stops on 30 Jun 2027.', lines: [
            'Deprecation: @1798761599',
            'Sunset: Wed, 30 Jun 2027 23:59:59 GMT'] },
        ],
        scene: { ents: { diff: null, ver: null, api: null, ...ROUTERS, v1: { ...ROUTERS.v1, badge: 'deprecated' },
            t1: { type: 'tag', of: 'v1', text: 'Sunset: 30 Jun 2027', tone: 'bad', dx: -110, dy: 10 } },
          links: R_LINKS,
          flows: [
            { path: ['phone', 'v1', 'db'], kind: 'req', label: 'GET /v1/orders/501', back: { kind: 'res', label: '"total": 450' }, every: 8 },
            { path: ['laptop', 'v2', 'db'], kind: 'req', label: 'GET /v2/orders/501', back: { kind: 'ok', label: '"amount": 450' }, delay: 4, every: 8 }] },
      },
      {
        short: 'OpenAPI docs', kind: 'how', title: 'Document it with OpenAPI',
        body: [
          '**OpenAPI** is a standard file, in JSON or YAML, that describes every endpoint: its parameters, request and response bodies, status codes and auth. It is the API\'s contract.',
          '**Swagger** is the set of tools around it: Swagger UI turns the file into interactive docs, and Codegen builds client code. FastAPI writes the file for you at `/openapi.json` and serves Swagger UI at `/docs`.',
        ],
        blocks: [{ type: 'callout', tone: 'real', text: 'Teams share the spec: the frontend reads `/docs` and generates its client from it. Review spec changes like code, so a breaking change is caught before it ships.' }],
        scene: { ents: { v1: null, v2: null, t1: null, api: { ...BASE.api, state: 'hl' }, ...SPEC,
            yaml: { type: 'card', pos: [-150, -62], title: 'openapi.json (shown as YAML)', icon: 'file', color: 'yellow', lines: ['openapi: 3.1.0', 'paths:', '  /v2/orders/{id}:', '    get:', '      responses:', '        "200": { Order }'] } },
          links: { ...LINKS, sp: { from: 'api', to: 'spec', dashed: true } },
          flows: [
            { path: ['api', 'spec'], kind: 'event', label: 'generate', every: 8 },
            { path: ['laptop', 'api'], kind: 'req', label: 'GET /docs', back: { kind: 'res', label: 'Swagger UI' }, delay: 2.5, every: 8 }] },
      },
      {
        short: 'Design walk-through', kind: 'example', title: 'Design walk-through: a food-delivery API',
        body: [
          'Interviewers often say "design the API for X". Use the same five moves every time.',
          'List the **nouns**: restaurants, menu items, orders, users. Map each action to a **method**. Build URLs from **plural nouns**, nesting one level. Put IDs in the **path** and filters in the **query**. Then add a **version** prefix, the right status codes, and an OpenAPI doc.',
        ],
        blocks: [{ type: 'code', lang: 'http', lines: [
          'GET   /v1/restaurants?city=pune',
          'GET   /v1/restaurants/12/menu-items',
          'POST  /v1/orders',
          'GET   /v1/orders/501',
          'PATCH /v1/orders/501',
          'POST  /v1/orders/501/cancel',
          'GET   /v1/users/7/orders?status=paid'] }],
        scene: { reset: true, ents: { ...BASE, api: null,
            usr: { type: 'box', on: 'bpad', pos: [0, -4], size: [40, 40, 30], color: 'blue', icon: 'user', label: '/users' },
            ord: { type: 'box', on: 'bpad', pos: [46, 23], size: [40, 40, 30], color: 'accent', icon: 'box', label: '/orders' },
            rest: { type: 'box', on: 'bpad', pos: [92, 50], size: [40, 40, 30], color: 'green', icon: 'list', label: '/restaurants' },
            moves: { type: 'card', pos: [-150, -88], title: 'The five moves', icon: 'list', color: 'purple', lines: ['1 nouns    → resources', '2 actions  → methods', '3 URLs     → plural, 1 level', '4 path = ID, query = filter', '5 version + codes + docs'] } },
          links: { w1: { from: 'laptop', to: 'rest' }, w2: { from: 'phone', to: 'ord' }, w3: { from: 'laptop', to: 'usr' } },
          flows: [
            { path: ['laptop', 'rest'], kind: 'req', label: 'GET ?city=pune', back: { kind: 'res', label: 'restaurants' }, every: 9 },
            { path: ['phone', 'ord'], kind: 'req', label: 'POST /v1/orders', back: { kind: 'ok', label: '201' }, delay: 3, every: 9 },
            { path: ['laptop', 'usr'], kind: 'req', label: 'GET …/7/orders', back: { kind: 'res', label: 'orders' }, delay: 6, every: 9 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['Versioning and documentation are on more than half of the interview lists. Show that you design for clients you cannot update.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'Good REST API design models the domain as resources with predictable URLs, uses path parameters for identity and query parameters for filtering, versions breaking changes, and documents the contract with OpenAPI.' },
          { type: 'say', title: '30-second answer', text: 'I start from the nouns: orders, users, restaurants. Each gets a plural, lowercase URL and the method is the verb: POST /v1/orders creates, GET /v1/orders/501 reads. I nest one level, like /users/7/orders, and use query parameters to filter, sort and page. Adding optional fields is safe; renaming or removing one is breaking, so it goes into /v2 while /v1 keeps running, deprecated with Deprecation and Sunset headers until clients move. FastAPI generates the OpenAPI spec and Swagger docs.' },
          { type: 'qa', items: [
            { q: 'How do you version a REST API?', a: 'Usually in the URL path (/v1), sometimes a header or query parameter; bump only for breaking changes.' },
            { q: 'Path vs query parameter?', a: 'Path identifies the resource (/orders/501). Query filters, sorts or pages it (?status=paid).' },
            { q: 'Swagger vs OpenAPI?', a: 'OpenAPI is the specification; Swagger is the tooling around it (Swagger UI, Editor, Codegen).' }] },
        ],
        scene: { reset: true, ents: { ...BASE, api: null, ...ROUTERS, v1: { ...ROUTERS.v1, badge: 'deprecated' }, ...SPEC },
          links: { ...R_LINKS, sp: { from: 'v2', to: 'spec', dashed: true } },
          flows: [
            { path: ['phone', 'v1', 'db'], kind: 'req', label: '/v1 (old app)', back: { kind: 'res', label: '200' }, every: 8 },
            { path: ['laptop', 'v2', 'db'], kind: 'req', label: '/v2 (new app)', back: { kind: 'ok', label: '200' }, delay: 3, every: 8 },
            { path: ['v2', 'spec'], kind: 'event', label: 'OpenAPI', delay: 5.5, every: 8 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['Design for the client you cannot update: predictable names, safe changes, and a written contract.'],
        blocks: [{ type: 'checklist', items: [
          'Plural nouns in URLs, the method is the verb; nest one level; lowercase with hyphens.',
          'Path parameter = which resource; query parameter = filter, sort, page.',
          'Adding is safe; removing, renaming or retyping a field is breaking and needs a new version (/v1 → /v2).',
          'Run versions side by side; deprecate with deprecated=True, Deprecation and Sunset headers; retire when traffic is gone.',
          'OpenAPI is the contract, Swagger the tools; FastAPI serves /openapi.json and /docs.'] }],
        scene: { ents: { v1: { badge: 'retiring' }, v2: { state: 'good' }, spec: { state: 'good' } },
          links: { p3: { from: 'phone', to: 'v2' } },
          flows: [
            { path: ['laptop', 'v2', 'db'], kind: 'req', label: '/v2/orders', back: { kind: 'ok', label: '200' }, every: 6 },
            { path: ['phone', 'v2', 'db'], kind: 'req', label: 'updated app', back: { kind: 'ok', label: '200' }, delay: 3, every: 6 }] },
      },
    ],
  });
})();
