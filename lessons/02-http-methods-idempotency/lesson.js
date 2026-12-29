/* Lesson 2: HTTP Methods, Safe and Idempotent (research: notes/research/R1-web-api.md, lesson L2) */
(() => {
  // --- one picture for the whole lesson: Asha's app -> API server -> database ---
  const BASE = {
    cpad: { type: 'pad', pos: [-280, 60], size: [120, 120, 12], label: 'Client' },
    bpad: { type: 'pad', pos: [-10, 40], size: [150, 130, 12], label: 'Backend' },
    dpad: { type: 'pad', pos: [270, 60], size: [120, 120, 12], label: 'Data' },
    phone: { type: 'phone', on: 'cpad', pos: [-280, 40], label: 'Asha\'s app' },
    api: { type: 'server', on: 'bpad', pos: [0, 16], label: 'API server' },
    db: { type: 'db', on: 'dpad', pos: [278, 42], label: 'Database' },
  };
  const LINKS = { l1: { from: 'phone', to: 'api' }, l2: { from: 'api', to: 'db' } };
  const CART = (title, lines, color) => ({ type: 'card', pos: [272, -60], title, icon: 'list', color: color || 'blue', lines });
  // the flaky mobile network that loses a response (steps 5-8)
  const NET = { net: { type: 'cloud', pos: [-140, 30], w: 96, top: '4G', label: 'Mobile network' } };
  const NET_LINKS = { l1: null, n1: { from: 'phone', to: 'net' }, n2: { from: 'net', to: 'api' } };
  const KEYS = { keys: { type: 'box', pos: [95, 118], size: [56, 56, 34], color: 'yellow', icon: 'key', label: 'Key store', sub: 'k1 → 201, order 501' } };

  BK.lesson({
    id: 'http-methods-idempotency',
    summary: 'What each HTTP method promises, which requests are safe to repeat, and how an idempotency key stops a retried payment from charging twice.',
    minutes: 8,
    pronounce: { idempotent: 'eye-dem-poh-tent', Idempotent: 'Eye-dem-poh-tent', idempotency: 'eye-dem-poh-ten-see', Idempotency: 'Eye-dem-poh-ten-see', UUID: 'U U I D' },
    goals: [
      { text: 'Map CRUD to the HTTP methods', step: 1 },
      { text: 'GET vs POST', step: 2 },
      { text: 'POST vs PUT vs PATCH', step: 3 },
      { text: 'What safe and idempotent mean', step: 4 },
      { text: 'Why a retried POST is dangerous, and the idempotency key fix', step: 6 },
      { text: 'The 30-second interview answer', step: 7 },
    ],
    steps: [
      {
        short: 'Methods = verbs', kind: 'concept', title: 'Each method is a promise',
        body: [
          'You met endpoints in Lesson 1: a **method** plus a **path**. The path names the thing. The method says what to do with it.',
          'The methods map to the four basic data actions, called **CRUD**. **POST** creates, **GET** reads, **PUT** and **PATCH** update, and **DELETE** removes. Each method is a promise to the client about what the request will do.',
        ],
        blocks: [{ type: 'table', head: ['CRUD', 'Method', 'Example: a food app cart'], rows: [
          ['Create', '`POST`', '`POST /cart/items`'],
          ['Read', '`GET`', '`GET /cart/items`'],
          ['Update', '`PUT`, `PATCH`', '`PATCH /cart/items/7`'],
          ['Delete', '`DELETE`', '`DELETE /cart/items/8`']] }],
        scene: { ents: { ...BASE, cart: CART('cart_items', ['7  Masala Dosa    qty 2', '8  Filter Coffee  qty 1']) }, links: LINKS,
          flows: [
            { path: ['phone', 'api', 'db'], kind: 'req', label: 'POST /cart/items', back: { kind: 'ok', label: '201 Created' }, every: 12 },
            { path: ['phone', 'api', 'db'], kind: 'req', label: 'GET /cart/items', back: { kind: 'res', label: '200 + list' }, delay: 3, every: 12 },
            { path: ['phone', 'api', 'db'], kind: 'req', label: 'PATCH …/7', back: { kind: 'ok', label: '200' }, delay: 6, every: 12 },
            { path: ['phone', 'api', 'db'], kind: 'req', label: 'DELETE …/8', back: { kind: 'ok', label: '204' }, delay: 9, every: 12 }] },
      },
      {
        short: 'GET vs POST', kind: 'compare', title: 'GET reads, POST sends data',
        body: [
          '**GET** asks for data. Its inputs go in the URL, like `/restaurants?city=pune`, and it has no body. It changes nothing, so the answer can be cached and the link bookmarked.',
          '**POST** carries data in the **body** to create something or start an action, like placing an order. Sending it twice can do the work twice.',
        ],
        blocks: [
          { type: 'compare', left: { title: 'GET', items: ['Reads', 'Inputs in the URL', 'Safe, idempotent', 'Cacheable'] }, right: { title: 'POST', items: ['Creates or acts', 'Data in the body', 'Not idempotent', 'Not cached'] } },
          { type: 'callout', tone: 'mistake', text: '"POST is more secure" is wrong: HTTPS encrypts both. But URLs land in server logs and browser history, so never put secrets in a query string.' },
        ],
        scene: { ents: { cart: null,
            getc: { type: 'card', pos: [-235, -80], title: 'GET request', icon: 'search', color: 'blue', lines: ['GET /restaurants?city=pune', '(no body)'] },
            postc: { type: 'card', pos: [205, -62], title: 'POST request', icon: 'arrow', color: 'accent', lines: ['POST /orders', 'Content-Type: application/json', '{ "item": "dosa", "qty": 2 }'] } },
          flows: [
            { path: ['phone', 'api', 'db'], kind: 'req', label: 'GET ?city=pune', back: { kind: 'res', label: '200 + list' }, every: 9 },
            { path: ['phone', 'api', 'db'], kind: 'req', label: 'POST + body', back: { kind: 'ok', label: '201 Created' }, delay: 4.5, every: 9 }] },
      },
      {
        short: 'PUT vs PATCH', kind: 'compare', title: 'POST, PUT and PATCH',
        body: [
          '**POST** goes to a collection, like `/addresses`. The server creates a new item and picks its ID.',
          '**PUT** goes to one item, like `/addresses/7`, and **replaces the whole item** with the body you send. Any field you leave out is lost. PUT can also create an item at a URL the client chooses.',
          '**PATCH** changes **only the fields you send**. To update just Asha\'s pincode, use PATCH.',
        ],
        blocks: [{ type: 'table', head: ['Method', 'Sent to', 'Result'], rows: [
          ['`POST`', '`/addresses`', 'creates; server picks the ID'],
          ['`PUT`', '`/addresses/7`', 'replaces the whole item'],
          ['`PATCH`', '`/addresses/7`', 'changes only the sent fields']] }],
        scene: { ents: { getc: null, postc: null,
            now: { type: 'card', pos: [-215, -80], title: 'address 7 now', icon: 'file', color: 'slate', lines: ['city  Pune', 'pin   411001', 'phone 98200…'] },
            patched: { type: 'card', pos: [110, -90], title: 'after PATCH', icon: 'check', color: 'green', lines: ['city  Pune', 'pin   411045', 'phone 98200…'] },
            replaced: { type: 'card', pos: [285, -60], title: 'after PUT', icon: 'warn', color: 'red', lines: ['city  (lost)', 'pin   411045', 'phone (lost)'] } },
          flows: [
            { path: ['phone', 'api', 'patched'], kind: 'req', label: 'PATCH { pin }', every: 8 },
            { path: ['phone', 'api', 'replaced'], kind: 'fail', label: 'PUT { pin }', delay: 4, every: 8 }] },
      },
      {
        short: 'Safe & idempotent', kind: 'concept', title: 'Safe and idempotent methods',
        body: [
          'A **safe** method only reads and never changes data. GET, HEAD and OPTIONS are safe.',
          'An **idempotent** method leaves the server in the same **state** after one call or five. Safe methods are idempotent, and so are PUT and DELETE. A second DELETE of item 8 returns 404, but the item is still gone: same state.',
          '**POST** is not idempotent. **PATCH** is not guaranteed: "add 1 to quantity" sent three times adds three.',
        ],
        blocks: [
          { type: 'table', head: ['Method', 'Safe', 'Idempotent'], rows: [
            ['`GET`, `HEAD`, `OPTIONS`', 'yes', 'yes'],
            ['`PUT`, `DELETE`', 'no', 'yes'],
            ['`PATCH`', 'no', 'not guaranteed'],
            ['`POST`', 'no', 'no']] },
        ],
        scene: { ents: { now: null, patched: null, replaced: null, phone: { badge: '× 3' },
            cart: CART('cart_items after 3×', ['7  Masala Dosa    qty 2', '8  (deleted)'], 'green') },
          flows: [
            { path: ['phone', 'api', 'db'], kind: 'req', count: 3, gap: 0.55, label: 'PUT qty=2', back: { kind: 'ok', label: 'qty 2' }, every: 9 },
            { path: ['phone', 'api', 'db'], kind: 'req', label: 'DELETE item 8', back: { kind: 'ok', label: '204' }, delay: 4.2, every: 9 },
            { path: ['phone', 'api', 'db'], kind: 'req', label: 'DELETE item 8', back: { kind: 'res', label: '404, still gone' }, delay: 5.6, every: 9 }] },
      },
      {
        short: 'The retry problem', kind: 'problem', title: 'A lost response and a double order',
        body: [
          'Asha taps **Pay** for a 450 rupee order. The request reaches the server, the order is saved and her card is charged. But the response is lost on a weak mobile network.',
          'Her app sees a **timeout** and does the sensible thing: it retries. Retrying a GET, PUT or DELETE is harmless. Retrying this **POST** creates a second order and charges her twice.',
          'Networks fail all the time, and apps and libraries retry on their own. So a POST that moves money needs protection.',
        ],
        blocks: [{ type: 'steps', items: ['App sends `POST /orders`', 'Server saves order 501 and charges ₹450', 'The response is lost: the app times out', 'App retries the same POST', 'Server saves order 502: **charged twice**'] }],
        scene: { ents: { ...NET, net: { ...NET.net, state: 'bad' },
            cart: { type: 'card', pos: [272, -60], title: 'orders', icon: 'warn', color: 'red', state: 'bad', lines: ['#501  Asha  ₹450  paid', '#502  Asha  ₹450  paid'] },
            t1: { type: 'tag', of: 'phone', text: 'timeout → retry', tone: 'bad', dx: 10, dy: -40 } },
          links: NET_LINKS,
          flows: [
            { path: ['phone', 'net', 'api', 'db'], kind: 'req', label: 'POST /orders', speed: 300, every: 10 },
            { path: ['api', 'net'], kind: 'ok', label: '201 Created', drop: true, delay: 2.1, every: 10 },
            { path: ['phone', 'net', 'api', 'db'], kind: 'fail', label: 'POST again', speed: 300, delay: 4.4, every: 10 },
            { path: ['api', 'net', 'phone'], kind: 'res', label: 'order 502', delay: 6.5, every: 10 }] },
      },
      {
        short: 'Idempotency key', kind: 'how', title: 'The fix: an idempotency key',
        body: [
          'Before the first try, the app creates a unique **idempotency key**, such as a UUID, and sends it in a header. Every retry of the same payment reuses the **same key**.',
          'The server checks a key store. A **new key**: do the work, then save the key with the response. A **key it has seen**: skip the work and return the saved response.',
          'Now the retry gets order 501 back, and Asha pays once. Stripe keeps keys for at least 24 hours.',
        ],
        blocks: [
          { type: 'code', lang: 'http', lines: [
            'POST /orders',
            'Idempotency-Key: 7f3a9c2e-5b1d-…',
            'Content-Type: application/json',
            '',
            '{ "item": "dosa", "amount": 450 }'] },
          { type: 'callout', tone: 'tip', text: 'Store keys under a **UNIQUE** constraint, so two retries that arrive at the same moment cannot both do the work (unique constraints are from the DBMS course).' },
        ],
        scene: { ents: { ...KEYS, keys: { ...KEYS.keys, state: 'hl' }, t1: null,
            cart: { type: 'card', pos: [272, -60], title: 'orders', icon: 'check', color: 'green', lines: ['#501  Asha  ₹450  paid'] } },
          links: { k1: { from: 'api', to: 'keys' } },
          flows: [
            { path: ['phone', 'net', 'api'], kind: 'req', label: 'POST · key k1', every: 11 },
            { path: ['api', 'keys'], kind: 'event', label: 'k1 new: save', delay: 1.4, every: 11 },
            { path: ['api', 'db'], kind: 'sql', label: 'INSERT 501', delay: 2.3, every: 11 },
            { path: ['api', 'net'], kind: 'ok', label: '201', drop: true, delay: 3.6, every: 11 },
            { path: ['phone', 'net', 'api', 'keys'], kind: 'req', label: 'retry · key k1', back: { kind: 'ok', label: 'saved 201: #501' }, delay: 5, every: 11 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['This question checks whether you know which requests are safe to retry. Define the word, name the methods, then give the payment example and the key.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'An operation is idempotent if doing it many times leaves the server in the same state as doing it once. GET, HEAD, OPTIONS, PUT and DELETE are idempotent. POST is not, and PATCH is not guaranteed.' },
          { type: 'say', title: '30-second answer', text: 'Safe methods like GET only read. Idempotent methods can be repeated without changing the result: GET, PUT and DELETE. POST creates something new each time, so a retry after a timeout can double an order or a payment. The fix is an idempotency key: the client sends a unique key with the request and reuses it on every retry. The server saves the key with the first response and returns that saved response for any repeat, instead of doing the work again.' },
          { type: 'qa', items: [
            { q: 'PUT vs PATCH?', a: 'PUT replaces the whole resource with the body, so missing fields are lost. PATCH changes only the fields sent.' },
            { q: 'Is DELETE idempotent if the second call returns 404?', a: 'Yes. Idempotency is about server state: after one call or two, the item is gone.' },
            { q: 'GET vs POST?', a: 'GET reads, with inputs in the URL; it is safe and cacheable. POST sends data in the body to create or act; it is not idempotent.' }] },
        ],
        scene: { ents: { keys: { state: 'hl' }, phone: { badge: 'same key' } },
          flows: [
            { path: ['phone', 'net', 'api', 'keys'], kind: 'req', label: 'POST · key k1', back: { kind: 'ok', label: '201: #501' }, every: 9 },
            { path: ['api', 'db'], kind: 'sql', label: 'INSERT once', delay: 1.3, every: 9 },
            { path: ['phone', 'net', 'api', 'keys'], kind: 'req', label: 'retry · key k1', back: { kind: 'ok', label: 'saved 201' }, delay: 4.5, every: 9 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['Every method makes a promise. Know which ones are safe to repeat, and protect the rest with a key.'],
        blocks: [{ type: 'checklist', items: [
          'CRUD: POST creates, GET reads, PUT and PATCH update, DELETE removes.',
          'GET: inputs in the URL, safe, cacheable. POST: data in the body, not idempotent.',
          'PUT replaces the whole item; PATCH changes only the fields sent.',
          'Safe = only reads. Idempotent = same server state after 1 or many calls (GET, PUT, DELETE).',
          'Retried POST = duplicate order. Fix: an Idempotency-Key the server remembers.'] }],
        scene: { ents: { api: { state: 'hl' },
            sum: { type: 'note', pos: [-330, -140], tone: 'good', align: 'start', text: ['Safe to retry: GET · PUT · DELETE', 'POST: only with an idempotency key'] } },
          flows: [
            { path: ['phone', 'net', 'api', 'db'], kind: 'req', count: 3, gap: 0.5, label: 'GET', back: { kind: 'res', label: '200' }, every: 10 },
            { path: ['phone', 'net', 'api', 'db'], kind: 'req', count: 2, gap: 0.5, label: 'PUT', back: { kind: 'ok', label: '200' }, delay: 3.2, every: 10 },
            { path: ['phone', 'net', 'api', 'keys'], kind: 'req', count: 2, gap: 0.6, label: 'POST + key', back: { kind: 'ok', label: 'same 201' }, delay: 6, every: 10 }] },
      },
    ],
  });
})();
