/* Lesson 15: CSRF and CORS (research: notes/research/lessons/15-csrf-and-cors.md; R2 lesson L6) */
(() => {
  // Two pages open in Asha's browser, the browser itself (it attaches cookies and enforces CORS), and the API.
  const BASE = {
    app: { type: 'laptop', pos: [-290, -55], label: 'app.shop.in', sub: 'our frontend', top: 'shop.in' },
    evil: { type: 'laptop', pos: [-290, 125], label: 'evil.com', sub: 'attacker\'s page', color: 'red', top: 'prize!' },
    br: { type: 'box', pos: [-105, 35], size: [64, 64, 40], color: 'purple', icon: 'globe', label: 'Asha\'s browser', sub: 'cookie jar + rules' },
    api: { type: 'server', pos: [165, 35], label: 'api.shop.in', sub: 'FastAPI backend' },
  };
  const LINKS = { w1: { from: 'app', to: 'br' }, w2: { from: 'evil', to: 'br' }, w3: { from: 'br', to: 'api' } };

  BK.lesson({
    id: 'csrf-and-cors',
    summary: 'The browser sends cookies to any site that asks, and hides cross-origin responses from scripts. CSRF abuses the first; CORS is how your API safely relaxes the second.',
    minutes: 9,
    pronounce: { SameSite: 'same site', CORSMiddleware: 'cors middleware', Django: 'jango', 'api.shop.in': 'A P I dot shop dot in', 'app.shop.in': 'app dot shop dot in', 'evil.com': 'evil dot com', Lax: 'lax' },
    goals: [
      { text: 'Origin and the same-origin policy', step: 1 },
      { text: 'How a CSRF attack works', step: 2 },
      { text: 'Stopping CSRF: tokens, SameSite, Origin checks', step: 3 },
      { text: 'What CORS is and who enforces it', step: 4 },
      { text: 'Preflight: when and why OPTIONS is sent', step: 5 },
      { text: 'Credentials, safe config, and why CORS is not security', step: 6 },
    ],
    steps: [
      {
        short: 'Same origin', kind: 'concept', title: 'Origins and the same-origin policy',
        body: [
          'An **origin** is scheme plus host plus port. `https://app.shop.in` and `https://api.shop.in` are different origins, because the host differs.',
          'Browsers apply the **same-origin policy**: a script on one origin cannot read responses from another. But cross-site writes are allowed: any page can submit a form or load an image from any site. Both CSRF and CORS come from these two rules.',
        ],
        blocks: [{ type: 'table', head: ['vs https://app.shop.in', 'Same origin?'], rows: [['`https://app.shop.in/orders`', 'yes: only the path'], ['`http://app.shop.in`', 'no: scheme'], ['`https://api.shop.in`', 'no: host'], ['`https://app.shop.in:8443`', 'no: port']] }],
        scene: { ents: { ...BASE,
            rule: { type: 'tag', of: 'br', text: 'scripts: no cross-origin reads', tone: 'info', dx: 30, dy: -40 } },
          links: LINKS,
          flows: [{ path: ['evil', 'br', 'api'], kind: 'req', label: 'fetch /orders', every: 7 },
            { path: ['api', 'br'], kind: 'data', label: 'response', delay: 1.9, every: 7 },
            { path: ['br', 'evil'], kind: 'fail', label: 'cannot read it', drop: true, delay: 3.1, every: 7 }] },
      },
      {
        short: 'CSRF attack', kind: 'problem', title: 'CSRF: a forged request with your cookie',
        body: [
          'Asha is logged in to shop.in with a session cookie. She opens a page on evil.com. Hidden on it is a form that posts to `api.shop.in/account/email`, and a script submits it at once.',
          'The browser attaches Asha\'s cookie, as it does for every request to that site. The server sees a valid session and changes her email to the attacker\'s. That is **cross-site request forgery**: the attacker never sees the cookie, it only makes the browser use it.',
        ],
        blocks: [{ type: 'callout', tone: 'warning', text: 'A site is at risk when it changes data on requests, trusts **only the cookie** to know who sent them, and uses predictable parameters. A GET that changes data is worse: an `<img>` tag is enough.' }],
        scene: { ents: { rule: null, evil: { state: 'bad' }, br: { badge: 'adds cookie' }, api: { state: 'bad' },
            form: { type: 'card', pos: [230, -100], title: 'Hidden on evil.com', icon: 'warn', color: 'red', lines: ['<form method="POST" action=', ' "https://api.shop.in/', '   account/email">', ' <input name="email"', '   value="me@evil.com">', '</form> <script>submit()</script>'] },
            dup: { type: 'tag', of: 'api', text: 'looks like Asha', tone: 'bad', dx: 0, dy: -40 } },
          flows: [{ path: ['evil', 'br'], kind: 'fail', label: 'auto POST', every: 7 },
            { path: ['br', 'api'], kind: 'fail', label: 'POST + cookie', back: { kind: 'fail', label: '200 changed' }, delay: 1.2, every: 7 }] },
      },
      {
        short: 'Stop CSRF', kind: 'how', title: 'Stopping CSRF',
        body: [
          'The main fix is a **CSRF token**: a random value tied to Asha\'s session, put in each real form or sent in a header, and checked on every state-changing request. The attacker\'s page cannot read it, so the forged request fails. Frameworks like Django build this in.',
          'Add layers: **SameSite** cookies, Lax or Strict, and a check of the **Origin** header. Never change data on GET. APIs that read a Bearer token from a header avoid classic CSRF: browsers attach cookies by themselves, never that header.',
        ],
        blocks: [{ type: 'callout', tone: 'mistake', text: 'Thinking SameSite alone is enough. It is defence in depth, and not every browser makes Lax the default. Also, XSS defeats every CSRF defence (lesson 14).' }],
        scene: { ents: { form: null, dup: null, br: { state: 'hl' },
            tok: { type: 'card', pos: [230, -100], title: 'Real form from shop.in', icon: 'check', color: 'green', lines: ['<form method="POST" ...>', ' <input type="hidden"', '   name="csrf_token"', '   value="k9Qx7Lp2…">', 'Set-Cookie: sid=…;', '  SameSite=Lax; HttpOnly'] },
            chk: { type: 'tag', of: 'api', text: 'token + Origin ok?', tone: 'accent', dx: 0, dy: -40 } },
          flows: [{ path: ['app', 'br', 'api'], kind: 'req', label: 'POST + token', back: { kind: 'ok', label: '200 OK' }, every: 8 },
            { path: ['evil', 'br', 'api'], kind: 'fail', label: 'forged POST', back: { kind: 'fail', label: '403' }, delay: 4, every: 8 }] },
      },
      {
        short: 'CORS', kind: 'concept', title: 'CORS: the API lets one origin read',
        body: [
          'Now the friendly case. Our app at `app.shop.in` calls `api.shop.in`, a different origin. The browser sends the request, but hides the response from the script until the server allows it.',
          '**CORS**, cross-origin resource sharing, is that permission. The API answers with `Access-Control-Allow-Origin: https://app.shop.in`, and the browser hands the response to our app\'s code. A script on evil.com still cannot read it.',
        ],
        blocks: [{ type: 'callout', tone: 'insight', text: 'The server opts in with a response header; the **browser** enforces it. A CORS error in the console usually means the server answered without the right header.' }],
        scene: { ents: { tok: null, chk: null, br: { state: 'hl' },
            hdr: { type: 'card', pos: [230, -100], title: 'Response headers', icon: 'check', color: 'green', lines: ['HTTP/1.1 200 OK', 'Access-Control-Allow-Origin:', '  https://app.shop.in', 'Vary: Origin'] } },
          flows: [{ path: ['app', 'br', 'api'], kind: 'req', label: 'GET /orders', back: { kind: 'ok', label: 'allowed: JSON' }, every: 9 },
            { path: ['evil', 'br', 'api'], kind: 'req', label: 'GET /orders', delay: 4.4, every: 9 },
            { path: ['api', 'br'], kind: 'data', label: 'not for evil.com', delay: 6.3, every: 9 },
            { path: ['br', 'evil'], kind: 'fail', label: 'blocked', drop: true, delay: 7.4, every: 9 }] },
      },
      {
        short: 'Preflight', kind: 'how', title: 'Preflight: the browser asks first',
        body: [
          'A **simple request**, a GET, HEAD or form-style POST with only basic headers, is sent straight away. Anything else, such as a JSON body, PUT or DELETE, or an Authorization header, first gets a **preflight**: an OPTIONS request that asks, may I?',
          'The API replies with the allowed origin, methods and headers. Only then does the browser send the real request. `Access-Control-Max-Age` lets it cache the answer, so it does not ask every time.',
        ],
        blocks: [{ type: 'code', lang: 'http', lines: ['OPTIONS /orders/42', 'Origin: https://app.shop.in', 'Access-Control-Request-Method: PUT', '', '204 No Content', 'Access-Control-Allow-Methods: PUT', 'Access-Control-Max-Age: 600'] }],
        scene: { ents: { hdr: null, evil: { state: 'dim' }, api: { state: 'hl' },
            pre: { type: 'card', pos: [230, -100], title: '1  Preflight', icon: 'search', color: 'purple', lines: ['OPTIONS /orders/42', 'Request-Method: PUT', 'Request-Headers:', '  content-type'] },
            real: { type: 'tag', of: 'api', text: '2  then the real PUT', tone: 'good', dx: 0, dy: -40 } },
          flows: [{ path: ['app', 'br', 'api'], kind: 'event', label: 'OPTIONS', back: { kind: 'event', label: 'PUT allowed' }, every: 9 },
            { path: ['app', 'br', 'api'], kind: 'req', label: 'PUT /orders/42', back: { kind: 'ok', label: '200 OK' }, delay: 4.6, every: 9 }] },
      },
      {
        short: 'Safe config', kind: 'mistake', title: 'Cookies, safe config, and what CORS is not',
        body: [
          'To send cookies cross-origin, the app uses `credentials: "include"` and the API must answer `Access-Control-Allow-Credentials: true`. Then the wildcard `*` is refused: list each origin. In FastAPI that is CORSMiddleware with an explicit list.',
          'And CORS is not API security. Only browsers enforce it. curl, scripts and other servers ignore it, and your server still runs every request. CORS loosens the same-origin policy; it does not stop CSRF.',
        ],
        blocks: [{ type: 'code', lang: 'python', lines: ['ORIGINS = ["https://app.shop.in"]', 'app.add_middleware(', '    CORSMiddleware,', '    allow_origins=ORIGINS,', '    allow_credentials=True,', '    allow_methods=["GET", "POST"],', '    allow_headers=["Content-Type"],', ')'], caption: 'Keep ORIGINS in config, so dev can add localhost.' }],
        scene: { ents: { pre: null, real: null, evil: { state: 'dim' }, api: { state: 'hl' },
            cli: { type: 'box', pos: [5, 195], size: [56, 56, 34], color: 'ink', icon: 'terminal', label: 'curl / a script', sub: 'no browser, no CORS' },
            bad: { type: 'card', pos: [230, -100], title: 'Never in production', icon: 'x', color: 'red', lines: ['Access-Control-Allow-Origin: *', 'Access-Control-Allow-', '  Credentials: true', '→ the browser refuses'] },
            st: { type: 'tag', of: 'api', text: 'server answers everyone', tone: 'bad', dx: 0, dy: -40 } },
          links: { w4: { from: 'cli', to: 'api', dashed: true } },
          flows: [{ path: ['app', 'br', 'api'], kind: 'req', label: 'fetch + cookie', back: { kind: 'ok', label: 'creds allowed' }, every: 8 },
            { path: ['cli', 'api'], kind: 'req', label: 'any request', back: { kind: 'data', label: 'response' }, delay: 3.8, every: 8 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['Interviewers often ask CSRF and CORS together to see if you mix them up. Start from the two browser rules.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'CSRF is an attack where another site makes the victim\'s browser send a request to your site, and the browser attaches the victim\'s cookies. CORS is a header mechanism with which a server tells the browser which other origins may read its responses.' },
          { type: 'say', title: '30-second answer', text: 'Browsers block scripts from reading cross-origin responses, but still let any page post forms to any site, with cookies attached. That second fact is CSRF. I stop it with CSRF tokens, SameSite cookies, an Origin check, and no data changes on GET; APIs that use Bearer headers avoid it. CORS goes the other way: my API returns Access-Control-Allow-Origin for my frontend\'s exact origin, answers OPTIONS preflights, and never uses star with credentials. Only browsers enforce CORS, so it is not server-side security.' },
          { type: 'qa', items: [
            { q: 'CORS vs CSRF?', a: 'CSRF is an attack that abuses auto-sent cookies. CORS is a permission system for cross-origin reads. CORS does not prevent CSRF.' },
            { q: 'When is a preflight sent?', a: 'For non-simple requests: methods other than GET/HEAD/POST, JSON or other non-form content types, or headers like Authorization.' },
            { q: 'Why can\'t I use * with cookies?', a: 'Browsers refuse a credentialed response with Allow-Origin *. List exact origins and send Allow-Credentials: true.' }] },
        ],
        scene: { ents: { cli: null, bad: null, st: null, br: { state: 'hl' }, evil: { state: 'bad' } },
          flows: [{ path: ['app', 'br', 'api'], kind: 'req', label: 'allowed origin', back: { kind: 'ok', label: '200 + CORS' }, every: 8 },
            { path: ['evil', 'br', 'api'], kind: 'fail', label: 'forged POST', back: { kind: 'fail', label: '403 no token' }, delay: 4, every: 8 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['The browser sends cookies everywhere and reads only from its own origin. CSRF abuses the first rule; CORS loosens the second, on purpose.'],
        blocks: [{ type: 'checklist', items: [
          'Origin = scheme + host + port. Scripts cannot read other origins; forms can still post anywhere.',
          'CSRF: another site makes the browser send a request with your cookie.',
          'Stop it: CSRF tokens (framework built-in), SameSite cookies, Origin check, no changes on GET. Bearer-header APIs avoid it.',
          'CORS: the server sends Access-Control-Allow-Origin; the browser enforces it. Non-simple requests get an OPTIONS preflight.',
          'With cookies: exact origins + Allow-Credentials, never *. CORS is not server-side security.'] }],
        scene: { ents: { br: { state: 'hl' }, api: { state: 'hl' } },
          flows: [{ path: ['app', 'br', 'api'], kind: 'req', label: 'allowed origin', back: { kind: 'ok', label: '200 + CORS' }, every: 8 },
            { path: ['evil', 'br', 'api'], kind: 'fail', label: 'forged POST', back: { kind: 'fail', label: '403 no token' }, delay: 4, every: 8 }] },
      },
    ],
  });
})();
