/* Lesson 11: Staying Logged In: Sessions vs Tokens (research: notes/research/R2-auth-security-ops.md, lesson L2) */
(() => {
  const nb = a => a.map(s => s.replace(/ /g, '\u00a0'));   // keep column spaces in card lines
  // world coordinates: the request goes down-right along x; the three servers sit along y
  const ONE = {
    laptop: { type: 'laptop', at: [-310, 30], label: 'Asha', top: 'shop.in' },
    s2: { type: 'server', at: [0, 30], label: 'API server' },
  };
  const STORE = { redis: { type: 'cache', at: [150, 30], label: 'Session store', sub: 'Redis' } };
  const MANY = {
    lb: { type: 'box', at: [-180, 30], size: [60, 60, 34], color: 'purple', icon: 'arrow', label: 'Load balancer' },
    s1: { type: 'server', at: [0, -135], label: 'Server 1' },
    s2: { label: 'Server 2' },
    s3: { type: 'server', at: [0, 195], label: 'Server 3' },
  };
  const MANY_LINKS = { l0: null, l1: { from: 'laptop', to: 'lb' }, m1: { from: 'lb', to: 's1' }, m2: { from: 'lb', to: 's2' }, m3: { from: 'lb', to: 's3' },
    r1: { from: 's1', to: 'redis' }, r3: { from: 's3', to: 'redis' } };
  const FULL_ENTS = { ...ONE, ...STORE, ...MANY, s2: { type: 'server', at: [0, 30], label: 'Server 2' } };
  const FULL_LINKS = { l1: { from: 'laptop', to: 'lb' }, m1: { from: 'lb', to: 's1' }, m2: { from: 'lb', to: 's2' }, m3: { from: 'lb', to: 's3' },
    r1: { from: 's1', to: 'redis' }, r2: { from: 's2', to: 'redis' }, r3: { from: 's3', to: 'redis' } };

  BK.lesson({
    id: 'sessions-vs-tokens',
    summary: 'HTTP forgets you after every request. Either the server remembers you (a session) or you carry a signed proof (a token). How each works, and their trade-offs.',
    minutes: 9,
    pronounce: { Redis: 'reddis', localStorage: 'local storage', HttpOnly: 'H T T P only', SameSite: 'same site' },
    goals: [
      { text: 'Why HTTP needs a login proof on every request', step: 1 },
      { text: 'How sessions work (cookie + server store)', step: 2 },
      { text: 'Sessions with many servers: sticky vs shared store', step: 3 },
      { text: 'How tokens work (signed, no lookup)', step: 4 },
      { text: 'Trade-offs: revocation, scaling, mobile', step: 5 },
      { text: 'Where the client keeps it: cookie flags vs localStorage', step: 6 },
    ],
    steps: [
      {
        short: 'HTTP forgets', kind: 'why', title: 'HTTP forgets you after every request',
        body: [
          'HTTP is **stateless**: each request stands alone, and the server keeps no memory of the last one. Asha logs in, then asks for her orders, and the server asks again: who are you?',
          'So after login, the client must send some proof with every request. There are two ways: the server remembers her in a **session**, or she carries a signed **token**.',
        ],
        blocks: [{ type: 'callout', tone: 'note', text: 'Why REST APIs are stateless is in lesson 5. Here we only need: every request must prove who sent it.' }],
        scene: { ents: { ...ONE,
            q: { type: 'tag', of: 's2', text: 'who are you?', tone: 'bad', dy: -40 } },
          links: { l0: { from: 'laptop', to: 's2' } },
          flows: [{ path: ['laptop', 's2'], kind: 'req', label: 'POST /login', back: { kind: 'ok', label: '200 OK' }, every: 7 },
            { path: ['laptop', 's2'], kind: 'req', label: 'GET /orders', back: { kind: 'fail', label: '401' }, delay: 3.4, every: 7 }] },
      },
      {
        short: 'Sessions', kind: 'how', title: 'Sessions: the server remembers you',
        body: [
          'With a **session**, the server makes a long random **session id** after login and stores it next to Asha\'s user id, in a store like Redis. It sends the id back in a cookie.',
          'The browser attaches that cookie to every later request by itself. The server looks up the id, finds Asha, and carries on. To log her out, it deletes the row.',
        ],
        blocks: [{ type: 'code', lang: 'http', lines: ['# login response', 'Set-Cookie: sid=9f8a2c…; HttpOnly', '', '# every later request', 'GET /orders', 'Cookie: sid=9f8a2c…'] }],
        scene: { ents: { q: null, s2: { state: 'hl' }, redis: { ...STORE.redis, state: 'hl' },
            rows: { type: 'card', pos: [265, 115], title: 'Sessions', icon: 'list', color: 'red', lines: nb(['sid      user', '9f8a2c…  asha', '41bd07…  rahul']) } },
          links: { r2: { from: 's2', to: 'redis' } },
          flows: [{ path: ['laptop', 's2'], kind: 'req', label: 'POST /login', every: 8 },
            { path: ['s2', 'redis'], kind: 'data', label: 'save sid', delay: 0.9, every: 8 },
            { path: ['s2', 'laptop'], kind: 'token', label: 'Set-Cookie: sid', delay: 1.9, every: 8 },
            { path: ['laptop', 's2', 'redis'], kind: 'req', label: 'Cookie: sid', back: { kind: 'ok', label: 'asha' }, delay: 4.2, every: 8 }] },
      },
      {
        short: 'Many servers', kind: 'problem', title: 'Sessions with many servers',
        body: [
          'Now three servers sit behind a load balancer. If each server kept sessions in its own memory, Asha\'s next request could land on a server that never saw her session id, and she would look logged out.',
          'Two fixes. **Sticky sessions**: the load balancer always sends Asha to the same server. Or a **shared session store** like Redis that every server reads. The shared store is the usual choice, because a server can die without logging anyone out.',
        ],
        blocks: [{ type: 'callout', tone: 'note', text: 'Load balancers are in the Computer Networks course and in lesson 16.' }],
        scene: { ents: { ...MANY, rows: null, redis: { state: 'hl' },
            sh: { type: 'tag', of: 'redis', text: 'shared by every server', tone: 'good', dx: 150, dy: 10 } },
          links: MANY_LINKS,
          flows: [{ path: ['laptop', 'lb', 's1', 'redis'], kind: 'req', label: 'Cookie: sid', back: { kind: 'ok', label: 'asha' }, every: 7.5 },
            { path: ['laptop', 'lb', 's3', 'redis'], kind: 'req', label: 'Cookie: sid', back: { kind: 'ok', label: 'asha' }, delay: 2.5, every: 7.5 },
            { path: ['laptop', 'lb', 's2', 'redis'], kind: 'req', label: 'Cookie: sid', back: { kind: 'ok', label: 'asha' }, delay: 5, every: 7.5 }] },
      },
      {
        short: 'Tokens', kind: 'how', title: 'Tokens: you carry a signed proof',
        body: [
          'With a **token**, the server stores nothing. After login, it puts Asha\'s user id and an expiry time into a token and **signs** it with a secret key. The client sends it on every request in a header.',
          'Any server can check the signature with the key and trust the contents, with no lookup. So tokens are **stateless** and scale easily. A signed token is not encrypted: anyone can read it, but nobody can change it. The usual format is JWT, the next lesson.',
        ],
        blocks: [{ type: 'code', lang: 'http', lines: ['GET /orders', 'Authorization: Bearer eyJhbGciOi…'] }],
        scene: { ents: { sh: null, redis: { state: 'off' }, s1: { icon: 'key', state: 'hl' }, s2: { icon: 'key', state: 'hl' }, s3: { icon: 'key', state: 'hl' },
            tok: { type: 'card', pos: [255, -95], title: 'Token (signed)', icon: 'key', color: 'yellow', lines: nb(['user: asha', 'exp:  10:45', 'sig:  7Hc2…']) } },
          links: { r1: { dashed: true }, r2: { dashed: true }, r3: { dashed: true } },
          flows: [{ path: ['laptop', 'lb', 's2'], kind: 'req', label: 'POST /login', back: { kind: 'token', label: 'signed token' }, every: 9 },
            { path: ['laptop', 'lb', 's1'], kind: 'token', label: 'Bearer token', back: { kind: 'ok', label: '200 OK' }, delay: 3.6, every: 9 },
            { path: ['laptop', 'lb', 's3'], kind: 'token', label: 'Bearer token', back: { kind: 'ok', label: '200 OK' }, delay: 5.8, every: 9 }] },
      },
      {
        short: 'Trade-offs', kind: 'tradeoff', title: 'Which one? Logout is the big difference',
        body: [
          'Sessions are easy to end: delete the row and the user is logged out at once. Tokens are hard to revoke: a stolen token keeps working until it expires, so access tokens are kept short-lived.',
          'Tokens need no shared store, and they suit mobile apps and APIs called by other services. Sessions with cookies suit classic websites. Many systems use both.',
        ],
        blocks: [{ type: 'table', head: ['', 'Session', 'Token'], rows: [['State lives', 'server store', 'inside the token'], ['Logout / revoke', 'delete row: instant', 'wait for expiry'], ['Many servers', 'needs a shared store', 'any server, no store'], ['Good for', 'websites', 'mobile, APIs, services']] }],
        scene: { ents: { tok: null, redis: { state: 'hl' }, s1: { icon: null }, s2: { icon: null }, s3: { icon: null, state: 'bad' },
            dl: { type: 'tag', of: 'redis', text: 'logout = delete sid', tone: 'good', dx: 150, dy: 10 },
            st: { type: 'tag', of: 's3', text: 'stolen token works till exp', tone: 'bad', dx: 0, dy: 145 } },
          links: { r1: { dashed: false }, r2: { dashed: false }, r3: { dashed: false } },
          flows: [{ path: ['laptop', 'lb', 's1', 'redis'], kind: 'req', label: 'Cookie: sid', back: { kind: 'fail', label: '401 logged out' }, every: 8 },
            { path: ['laptop', 'lb', 's3'], kind: 'fail', label: 'stolen token', back: { kind: 'ok', label: '200 OK' }, delay: 4, every: 8 }] },
      },
      {
        short: 'Where to keep it', kind: 'how', title: 'Where the browser keeps it',
        body: [
          'On the web, keep the session id or token in a cookie with three flags. **HttpOnly**: JavaScript cannot read it. **Secure**: sent only over HTTPS. **SameSite**: not sent on most cross-site requests.',
          'A token in **localStorage** can be read by any script on the page, so one XSS bug lets an attacker steal it. Mobile apps keep tokens in the phone\'s secure storage.',
        ],
        blocks: [{ type: 'callout', tone: 'warning', text: 'Cookies are attached automatically, even to requests started by another site. That is the CSRF risk: SameSite helps, and lesson 15 covers it.' }],
        scene: { reset: true, ents: {
            laptop: { type: 'laptop', pos: [-255, 40], label: 'Browser', top: 'shop.in' },
            jar: { type: 'box', pos: [-90, -110], size: [56, 56, 30], color: 'green', icon: 'lock', label: 'Cookie', sub: 'HttpOnly · Secure · SameSite' },
            ls: { type: 'box', pos: [-90, 130], size: [56, 56, 30], color: 'yellow', icon: 'file', label: 'localStorage', sub: 'any script can read it' },
            xss: { type: 'box', pos: [75, 40], size: [52, 52, 34], color: 'red', icon: 'code', label: 'Injected script', sub: 'an XSS bug' },
            api: { type: 'server', pos: [235, -110], label: 'API server' },
            evil: { type: 'cloud', pos: [255, 140], top: 'evil.com', w: 120 } },
          links: { b1: { from: 'laptop', to: 'jar', dashed: true }, b2: { from: 'laptop', to: 'ls', dashed: true }, b3: { from: 'jar', to: 'api' } },
          flows: [{ path: ['jar', 'api'], kind: 'token', label: 'Cookie: sid', every: 6 },
            { path: ['xss', 'jar'], kind: 'fail', label: 'read cookie?', drop: true, delay: 1.2, every: 6 },
            { path: ['xss', 'ls'], kind: 'event', label: 'read token', back: { kind: 'token', label: 'eyJ…' }, delay: 2.6, every: 6 },
            { path: ['xss', 'evil'], kind: 'fail', label: 'stolen token', delay: 4.4, every: 6 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['Asked on most backend lists. Start from stateless HTTP, then compare the two, then say where you store it.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'A session keeps login state on the server and gives the client only a random id in a cookie. A token carries the login state itself, signed by the server, and the client sends it on every request.' },
          { type: 'say', title: '30-second answer', text: 'HTTP is stateless, so after login every request must carry proof. With sessions, the server stores session id to user in a shared store like Redis and sets an HttpOnly cookie; logout just deletes the row. With tokens, the server signs the user id and expiry; any server verifies the signature with no lookup, which suits mobile apps and services, but revoking is hard, so tokens are short-lived. In a browser I keep either one in an HttpOnly, Secure, SameSite cookie, not localStorage.' },
          { type: 'qa', items: [
            { q: 'Session vs token?', a: 'Session: state on the server, the client holds an id. Token: state inside a signed token, no server lookup.' },
            { q: 'How do sessions work with many servers?', a: 'A shared session store such as Redis, or sticky sessions on the load balancer.' },
            { q: 'Where should a web app store tokens?', a: 'In an HttpOnly, Secure, SameSite cookie. localStorage is readable by any script, so XSS can steal it.' }] },
        ],
        scene: { reset: true, ents: FULL_ENTS, links: FULL_LINKS,
          flows: [{ path: ['laptop', 'lb', 's1', 'redis'], kind: 'req', label: 'Cookie: sid', back: { kind: 'ok', label: '200 OK' }, every: 8 },
            { path: ['laptop', 'lb', 's3'], kind: 'token', label: 'Bearer token', back: { kind: 'ok', label: '200 OK' }, delay: 4, every: 8 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['The server either remembers you or checks the proof you carry. Next: the JWT format, and how short-lived tokens are renewed.'],
        blocks: [{ type: 'checklist', items: [
          'HTTP is stateless: every request must carry proof of login.',
          'Session: random id in a cookie, state in a server store (Redis). Logout = delete the row.',
          'Many servers: shared session store, or sticky sessions.',
          'Token: signed (not encrypted) user id + expiry, sent as Bearer; any server verifies with no lookup. Hard to revoke, so keep it short-lived.',
          'Browser: HttpOnly + Secure + SameSite cookie, not localStorage (XSS).'] }],
        scene: { ents: { redis: { state: 'hl' }, s1: { state: 'hl' }, s2: { state: 'hl' }, s3: { state: 'hl' } },
          flows: [{ path: ['laptop', 'lb', 's2', 'redis'], kind: 'req', label: 'Cookie: sid', back: { kind: 'ok', label: '200 OK' }, every: 8 },
            { path: ['laptop', 'lb', 's1'], kind: 'token', label: 'Bearer token', back: { kind: 'ok', label: '200 OK' }, delay: 4, every: 8 }] },
      },
    ],
  });
})();
