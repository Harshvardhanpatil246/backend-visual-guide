/* Lesson 3: Status Codes and Error Responses (research: notes/research/R1-web-api.md, lesson L3) */
(() => {
  // --- the app, the API server and the database ---
  const BASE = {
    cpad: { type: 'pad', pos: [-285, 60], size: [120, 120, 12], label: 'Client' },
    bpad: { type: 'pad', pos: [10, 40], size: [150, 130, 12], label: 'Backend' },
    dpad: { type: 'pad', pos: [285, 60], size: [120, 120, 12], label: 'Data' },
    laptop: { type: 'laptop', on: 'cpad', pos: [-280, 38], label: 'Food app', top: 'App' },
    api: { type: 'server', on: 'bpad', pos: [20, 16], label: 'API server' },
    db: { type: 'db', on: 'dpad', pos: [293, 42], label: 'Database' },
  };
  const LINKS = { l1: { from: 'laptop', to: 'api' }, l2: { from: 'api', to: 'db' } };
  const C = ['laptop', 'api'];

  BK.lesson({
    id: 'status-codes-errors',
    summary: 'The status code tells the client what happened; the error body tells it what to do. Learn the codes interviews ask and one clean error format.',
    minutes: 8,
    pronounce: { '1xx': 'one hundreds', '2xx': 'two hundreds', '3xx': 'three hundreds', '4xx': 'four hundreds', '5xx': 'five hundreds', RFC: 'R F C', Nginx: 'engine X', FastAPI: 'Fast A P I' },
    goals: [
      { text: 'The five classes of status codes', step: 1 },
      { text: 'Success: 200, 201 and 204', step: 2 },
      { text: 'Client errors: 400 vs 422, 404, 405, 409, 429', step: 3 },
      { text: '401 vs 403', step: 4 },
      { text: 'Server errors: 500, 502, 503, 504', step: 5 },
      { text: 'One error format (Problem Details), no stack traces', step: 6 },
    ],
    steps: [
      {
        short: 'Five classes', kind: 'concept', title: 'The first digit tells the story',
        body: [
          'Every response starts with a three-digit **status code**. The client reads it before anything else, so it must tell the truth about what happened.',
          'The first digit is the class. **2xx**: it worked. **3xx**: look somewhere else. **4xx**: the client sent something wrong, so sending the same request again will not help. **5xx**: the server failed, and a retry later may work.',
        ],
        blocks: [{ type: 'table', head: ['Class', 'Meaning', 'Common codes'], rows: [
          ['**2xx**', 'success', '`200` `201` `204`'],
          ['**3xx**', 'redirect', '`301` moved for good · `304` use your cached copy'],
          ['**4xx**', 'client error', '`400` `401` `403` `404` `405` `409` `422` `429`'],
          ['**5xx**', 'server error', '`500` `502` `503` `504`'],
          ['**1xx**', 'info (rare)', '`101` switching to WebSocket']] }],
        scene: { ents: { ...BASE,
            t4: { type: 'tag', of: 'laptop', text: '4xx: fix your request', tone: 'bad', dx: 0, dy: -40 },
            t5: { type: 'tag', of: 'api', text: '5xx: the server failed', tone: 'bad', dx: 0, dy: -42 } }, links: LINKS,
          flows: [
            { path: C, kind: 'req', label: 'GET /orders/501', back: { kind: 'ok', label: '200 OK' }, every: 12 },
            { path: C, kind: 'req', label: 'GET /old-menu', back: { kind: 'event', label: '301 → /menu' }, delay: 3, every: 12 },
            { path: C, kind: 'req', label: 'GET /orders/999', back: { kind: 'auth', label: '404 Not Found' }, delay: 6, every: 12 },
            { path: ['laptop', 'api', 'db'], kind: 'req', label: 'POST /orders', back: { kind: 'fail', label: '500 error' }, delay: 9, every: 12 }] },
      },
      {
        short: '200, 201, 204', kind: 'how', title: 'Success: 200, 201 and 204',
        body: [
          '**200 OK** is the normal answer to a GET, with the data in the body.',
          '**201 Created** answers a POST that made something new. It sends a **Location** header with the new item\'s URL, and usually the item itself.',
          '**204 No Content** means it worked and there is nothing to send back, like after a DELETE. Pick the exact code: clients and tests depend on it.',
        ],
        blocks: [{ type: 'code', lang: 'http', lines: [
          'POST /orders     → 201 Created',
          '   Location: /orders/501',
          'GET /orders/501  → 200 OK + JSON',
          'DELETE /cart/8   → 204 No Content'] }],
        scene: { ents: { t4: null, t5: null, db: { state: 'hl' },
            res: { type: 'card', pos: [-150, -88], title: 'Response to POST /orders', icon: 'check', color: 'green', lines: ['201 Created', 'Location: /orders/501', '{ "id": 501, "status": "placed" }'] } },
          flows: [
            { path: ['laptop', 'api', 'db'], kind: 'req', label: 'POST /orders', back: { kind: 'ok', label: '201 Created' }, every: 12 },
            { path: ['laptop', 'api', 'db'], kind: 'req', label: 'GET /orders/501', back: { kind: 'ok', label: '200 OK' }, delay: 4, every: 12 },
            { path: ['laptop', 'api', 'db'], kind: 'req', label: 'DELETE …/8', back: { kind: 'ok', label: '204' }, delay: 8, every: 12 }] },
      },
      {
        short: '4xx client errors', kind: 'how', title: 'Client errors: the 4xx codes',
        body: [
          'A 4xx code says: fix your request before sending it again.',
          '**400**: the server cannot read it, like broken JSON. **422**: it read it, but a value is wrong, like quantity minus 2.',
          '**404**: no such item. **405**: wrong method for this path. **409**: clashes with the current state, like a used email. **429**: too many requests.',
        ],
        blocks: [{ type: 'table', head: ['Code', 'Means'], rows: [
          ['`400` Bad Request', 'cannot parse it'],
          ['`422` Unprocessable', 'invalid values'],
          ['`404` Not Found', 'no such resource'],
          ['`405` Method Not Allowed', 'wrong method'],
          ['`409` Conflict', 'clashes with state'],
          ['`429` Too Many Requests', 'slow down, retry later']] }],
        scene: { ents: { res: null,
            cmp: { type: 'card', pos: [-150, -80], title: '400 vs 422', icon: 'warn', color: 'yellow', lines: ['400  { "qty": 2,     ← broken JSON', '422  { "qty": -2 }   ← bad value'] } },
          flows: [
            { path: C, kind: 'req', label: '{ "qty": 2,', back: { kind: 'auth', label: '400' }, every: 12 },
            { path: C, kind: 'req', label: '{ "qty": -2 }', back: { kind: 'auth', label: '422' }, delay: 2, every: 12 },
            { path: C, kind: 'req', label: 'GET /orders/999', back: { kind: 'auth', label: '404' }, delay: 4, every: 12 },
            { path: C, kind: 'req', label: 'DELETE /menu', back: { kind: 'auth', label: '405' }, delay: 6, every: 12 },
            { path: ['laptop', 'api', 'db'], kind: 'req', label: 'signup: used email', back: { kind: 'auth', label: '409' }, delay: 8, every: 12 },
            { path: C, kind: 'req', count: 3, gap: 0.3, label: 'GET', back: { kind: 'auth', label: '429' }, delay: 10, every: 12 }] },
      },
      {
        short: '401 vs 403', kind: 'compare', title: '401 vs 403: who are you, or not allowed?',
        body: [
          '**401 Unauthorized** really means *unauthenticated*: the server does not know who you are. The token is missing, wrong or expired. Log in and try again.',
          '**403 Forbidden** means the server knows exactly who you are, but you are not allowed. Asha is a customer, so she cannot open the admin sales report. Logging in again changes nothing.',
        ],
        blocks: [
          { type: 'compare', left: { title: '401 Unauthorized', items: ['Who are you?', 'No token, or expired', 'Fix: log in'] }, right: { title: '403 Forbidden', items: ['I know you, but no', 'Valid token, wrong role', 'Fix: get permission'] } },
          { type: 'callout', tone: 'interview', text: '401 = **authentication** failed. 403 = **authorization** failed. Lesson 10 explains the two words.' },
        ],
        scene: { ents: { cmp: null,
            gate: { type: 'box', pos: [-140, 40], size: [30, 70, 44], color: 'yellow', icon: 'lock', label: 'Auth check' },
            t1: { type: 'tag', of: 'gate', text: '401: who are you?', tone: 'bad', dx: -40, dy: -38 },
            t3: { type: 'tag', of: 'api', text: '403: known, not allowed', tone: 'bad', dx: 30, dy: -40 } },
          links: { l1: null, g1: { from: 'laptop', to: 'gate' }, g2: { from: 'gate', to: 'api' } },
          flows: [
            { path: ['laptop', 'gate'], kind: 'req', label: 'no token', back: { kind: 'auth', label: '401' }, every: 11 },
            { path: ['laptop', 'gate', 'api'], kind: 'req', label: 'Asha: /admin/sales', back: { kind: 'auth', label: '403' }, delay: 3.4, every: 11 },
            { path: ['laptop', 'gate', 'api', 'db'], kind: 'req', label: 'admin: /admin/sales', back: { kind: 'ok', label: '200' }, delay: 7, every: 11 }] },
      },
      {
        short: '5xx server errors', kind: 'how', title: 'Server errors: the 5xx codes',
        body: [
          'A 5xx code says: the request was fine, the server failed. Most apps sit behind a **gateway** or proxy, like Nginx, which passes requests on to the app.',
          '**500**: your code crashed, a bug. **502 Bad Gateway**: the proxy got no valid reply, often because the app is down. **503 Service Unavailable**: overloaded or in maintenance, try later. **504 Gateway Timeout**: the app was too slow, so the proxy gave up.',
        ],
        blocks: [{ type: 'callout', tone: 'tip', text: 'Clients may retry **5xx** and **429** after a pause. Retrying a **4xx** unchanged just fails again. Retries are in lesson 25.' }],
        scene: { ents: { gate: null,
            gw: { type: 'box', pos: [-140, 40], size: [56, 56, 40], color: 'purple', icon: 'shield', label: 'Gateway', sub: 'Nginx' },
            api: { state: 'bad' },
            t1: { type: 'tag', of: 'gw', text: '502 · 503 · 504', tone: 'bad', dx: 0, dy: -38 },
            t3: { type: 'tag', of: 'api', text: '500: bug in your code', tone: 'bad', dx: 30, dy: -40 } },
          links: { w1: { from: 'laptop', to: 'gw' }, w2: { from: 'gw', to: 'api' } },
          flows: [
            { path: ['laptop', 'gw', 'api'], kind: 'req', label: 'GET /orders', back: { kind: 'fail', label: '500' }, every: 12 },
            { path: ['laptop', 'gw', 'api'], kind: 'req', label: 'GET /menu', back: { kind: 'fail', label: '502 app down' }, delay: 3, every: 12 },
            { path: ['laptop', 'gw'], kind: 'req', label: 'POST /orders', back: { kind: 'fail', label: '503 busy' }, delay: 6, every: 12 },
            { path: ['laptop', 'gw', 'api', 'db'], kind: 'req', label: 'GET /report', back: { kind: 'fail', label: '504 too slow' }, delay: 8.5, every: 12 }] },
      },
      {
        short: 'Error format', kind: 'how', title: 'One error shape for every endpoint',
        body: [
          'The status code says what happened. The **body** should say why, in the same shape on every endpoint, so the app can show a helpful message.',
          'The standard shape is **Problem Details** (RFC 9457), sent as `application/problem+json`, with `type`, `title`, `status`, `detail` and `instance`.',
          'Never send a stack trace to the client: it leaks your code and database. Log it with a **request ID**, and return only that ID.',
        ],
        blocks: [{ type: 'callout', tone: 'mistake', text: 'Returning `200 OK` with `{ "error": "not found" }` in the body. Clients, caches and monitoring trust the code, so the error stays hidden.' }],
        scene: { ents: { gw: null, t1: null, t3: null,
            logs: { type: 'stack', pos: [150, 122], n: 4, size: [56, 42], color: 'slate', label: 'Server logs', sub: 'trace + request ID' },
            err: { type: 'card', pos: [-182, -62], title: '409 · application/problem+json', icon: 'warn', color: 'red', lines: ['{ "type": "/errors/out-of-stock",', '  "title": "Item out of stock",', '  "status": 409,', '  "detail": "Dosa is sold out",', '  "instance": "/orders/abc1" }'] } },
          links: { l1: { from: 'laptop', to: 'api' }, lg: { from: 'api', to: 'logs' } },
          flows: [
            { path: ['laptop', 'api', 'db'], kind: 'req', label: 'POST /orders', back: { kind: 'auth', label: 'problem+json' }, every: 9 },
            { path: ['api', 'logs'], kind: 'job', label: 'stack trace', delay: 1.6, every: 9 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['Interviewers want the classes, a few exact codes with real examples, and how you shape errors. Name the code and the reason together.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'A status code is the three-digit number in every HTTP response that tells the client the outcome: 2xx success, 3xx redirect, 4xx client error, 5xx server error.' },
          { type: 'say', title: '30-second answer', text: 'I use 200 for reads, 201 with a Location header for creates, and 204 when there is no body. For client mistakes: 400 for unreadable input, 422 for invalid values, 401 when the caller is not logged in, 403 when they are but lack permission, 404, 409 for conflicts and 429 for rate limits. 5xx means we failed: 500 for bugs, 502 and 504 from the gateway, 503 when overloaded. Every error uses one shape, Problem Details, and never exposes stack traces; we log them with a request ID.' },
          { type: 'qa', items: [
            { q: '401 vs 403?', a: '401: not authenticated (no or bad token), log in. 403: authenticated but not allowed; logging in again will not help.' },
            { q: '400 vs 422?', a: '400: the server cannot parse the request (broken JSON). 422: it parsed it, but the values fail validation.' },
            { q: '502 vs 504?', a: 'Both come from a proxy in front of the app. 502: the app gave no valid reply (often down). 504: the app was too slow to reply.' }] },
        ],
        scene: { ents: { logs: null, err: null, api: { state: 'hl' },
            pick: { type: 'card', pos: [-160, -78], title: 'Pick the code', icon: 'list', color: 'purple', lines: ['it worked?         → 2xx', 'client\'s mistake?  → 4xx', 'server failed?     → 5xx'] } },
          flows: [
            { path: ['laptop', 'api', 'db'], kind: 'req', label: 'POST /orders', back: { kind: 'ok', label: '201 Created' }, every: 10 },
            { path: C, kind: 'req', label: 'no token', back: { kind: 'auth', label: '401' }, delay: 3.3, every: 10 },
            { path: ['laptop', 'api', 'db'], kind: 'req', label: 'GET /report', back: { kind: 'fail', label: '503' }, delay: 6.6, every: 10 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['The code tells the client what happened. The body tells it what to do next.'],
        blocks: [{ type: 'checklist', items: [
          'First digit = class: 2xx worked, 3xx redirect, 4xx client\'s fault, 5xx server\'s fault.',
          '200 read, 201 created (with Location), 204 done with no body.',
          '400 unreadable, 422 invalid values, 404, 405, 409 conflict, 429 slow down.',
          '401 = who are you? 403 = I know you, but no.',
          '500 bug, 502 and 504 from the gateway, 503 overloaded. Errors: one problem+json shape, no stack traces.'] }],
        scene: { ents: { pick: null, api: { state: 'good' },
            err: { type: 'card', pos: [-145, -70], title: 'Every response', icon: 'check', color: 'green', lines: ['status code  → what happened', 'error body   → why, what to do'] } },
          flows: [
            { path: C, kind: 'req', label: 'GET', back: { kind: 'ok', label: '200' }, every: 10 },
            { path: C, kind: 'req', label: 'POST', back: { kind: 'ok', label: '201' }, delay: 2.5, every: 10 },
            { path: C, kind: 'req', label: 'qty: -2', back: { kind: 'auth', label: '422' }, delay: 5, every: 10 },
            { path: ['laptop', 'api', 'db'], kind: 'req', label: 'GET', back: { kind: 'fail', label: '503' }, delay: 7.5, every: 10 }] },
      },
    ],
  });
})();
