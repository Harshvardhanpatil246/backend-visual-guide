/* Lesson 12: JWT, Access Tokens and Refresh Tokens (research: notes/research/R2-auth-security-ops.md, lesson L3) */
(() => {
  const nb = a => a.map(s => s.replace(/ /g, '\u00a0'));   // keep spaces in card lines
  const BASE = {
    laptop: { type: 'laptop', pos: [-285, 45], label: 'Asha\'s app', top: 'shop.in' },
    auth: { type: 'box', pos: [-115, -95], size: [70, 70, 44], color: 'yellow', icon: 'key', label: 'Auth server', sub: 'issues tokens' },
    api: { type: 'server', pos: [55, 75], label: 'Orders API' },
  };
  const LINKS = { a1: { from: 'auth', to: 'laptop' }, a2: { from: 'laptop', to: 'api' } };
  const PARTS = {
    hdr: { type: 'card', pos: [255, -112], title: 'Header', color: 'red', lines: nb(['{ "alg": "RS256",', '  "typ": "JWT" }']) },
    pay: { type: 'card', pos: [255, -10], title: 'Payload (claims)', color: 'purple', lines: nb(['{ "sub": "asha_42",', '  "role": "customer",', '  "exp": 1767000900 }']) },
    sig: { type: 'card', pos: [255, 82], title: 'Signature', color: 'blue', lines: nb(['sign(header.payload,', '     private key)']) },
  };

  BK.lesson({
    id: 'jwt-access-refresh',
    summary: 'A JWT is a signed, not encrypted, set of claims. How to verify one, why it cannot be revoked, and how short access tokens plus refresh tokens solve that.',
    minutes: 9,
    pronounce: { HS256: 'H S 256', RS256: 'R S 256', Base64Url: 'base 64 U R L', jti: 'J T I', exp: 'E X P', iss: 'I S S', aud: 'A U D', alg: 'A L G' },
    goals: [
      { text: 'The three parts of a JWT, and claims', step: 1 },
      { text: 'Signed, not encrypted: what that means', step: 2 },
      { text: 'HS256 vs RS256', step: 3 },
      { text: 'How an API validates a JWT', step: 4 },
      { text: 'Why a JWT cannot be revoked: short access tokens', step: 5 },
      { text: 'Refresh tokens and rotation', step: 6 },
    ],
    steps: [
      {
        short: 'Three parts', kind: 'concept', title: 'A JWT has three parts',
        body: [
          'A **JWT** (JSON Web Token) is the usual token format: three parts joined by dots. The **header** names the signing algorithm. The **payload** holds **claims**: facts about the user, such as `sub` (the user id), a role, and `exp` (the expiry time).',
          'The **signature** is made from the header and the payload with a key. Each part is Base64Url-encoded, so the token is a safe string to send in a header.',
        ],
        blocks: [{ type: 'formula', text: 'header . payload . signature', note: 'eyJhbGciOi… . eyJzdWIiOi… . SflKxwRJSM…' }],
        scene: { ents: { ...BASE, ...PARTS }, links: LINKS,
          flows: [{ path: ['auth', 'laptop'], kind: 'token', label: 'JWT', every: 6 },
            { path: ['laptop', 'api'], kind: 'token', label: 'Bearer JWT', back: { kind: 'ok', label: '200 OK' }, delay: 1.6, every: 6 }] },
      },
      {
        short: 'Signed, not encrypted', kind: 'mistake', title: 'Signed, not encrypted',
        body: [
          'Base64Url is an encoding, not encryption. Anyone who holds the token can decode the payload and read every claim. So never put passwords, card numbers or other secrets in it.',
          'What the signature gives you is **integrity**. If Asha edits her role to admin, the signature no longer matches and the API rejects the token. Readable by anyone, changeable by no one.',
        ],
        blocks: [{ type: 'code', lang: 'js', lines: ['// anyone can decode the middle part:', '{ "sub": "asha_42", "role": "customer",', '  "exp": 1767000900 }'] }],
        scene: { ents: { hdr: { state: 'dim' }, sig: { state: 'hl' }, pay: { state: 'hl' },
            rd: { type: 'tag', of: 'pay', text: 'anyone can read this', tone: 'bad', dx: -190, dy: 60 },
            fake: { type: 'card', pos: [-205, 185], title: 'Edited token', icon: 'x', color: 'red', lines: nb(['"role": "admin"', 'old signature']) } },
          flows: [{ path: ['laptop', 'api'], kind: 'fail', label: 'edited token', drop: true, every: 5 },
            { path: ['api', 'laptop'], kind: 'fail', label: '401 bad signature', delay: 1.4, every: 5 }] },
      },
      {
        short: 'HS256 vs RS256', kind: 'compare', title: 'HS256 or RS256: who holds the key?',
        body: [
          'With **HS256**, one shared secret both signs and checks tokens. That is fine for one backend. But every service that checks tokens must hold the secret, so any of them could also create tokens.',
          'With **RS256**, the auth server signs with a **private key** that never leaves it. Other services check with the matching **public key**, which can be shared freely. This suits many services. Public and private keys are in the Computer Networks course.',
        ],
        blocks: [{ type: 'compare', left: { title: 'HS256 (shared secret)', items: ['One secret signs and verifies', 'Every verifier could forge tokens', 'Fine for a single backend'] }, right: { title: 'RS256 (key pair)', items: ['Private key signs (auth server only)', 'Public key verifies (anyone)', 'Suits many services'] } }],
        scene: { ents: { hdr: null, pay: null, sig: null, rd: null, fake: null,
            auth: { state: 'hl', badge: 'private key' },
            api: { badge: 'public key' },
            pay2: { type: 'server', pos: [235, -25], label: 'Payments API', badge: 'public key' } },
          links: { a3: { from: 'auth', to: 'api', dashed: true }, a4: { from: 'auth', to: 'pay2', dashed: true } },
          flows: [{ path: ['auth', 'api'], kind: 'token', label: 'public key', every: 7 },
            { path: ['auth', 'pay2'], kind: 'token', label: 'public key', every: 7 },
            { path: ['laptop', 'api'], kind: 'token', label: 'JWT', back: { kind: 'ok', label: 'verified' }, delay: 2.5, every: 7 },
            { path: ['laptop', 'pay2'], kind: 'token', label: 'JWT', back: { kind: 'ok', label: 'verified' }, delay: 3.4, every: 7 }] },
      },
      {
        short: 'Validate it', kind: 'how', title: 'Validate before you trust a claim',
        body: [
          'Before using any claim, the API checks the token. Signature first, with the algorithm you expect: reject `alg: none` and any algorithm you did not choose. Then `exp`: has it expired?',
          'Then `iss`: did our auth server issue it? And `aud`: is it meant for this API? Use a well-known library, never your own parsing. If any check fails, return 401.',
        ],
        blocks: [{ type: 'code', lang: 'python', lines: ['claims = jwt.decode(', '    token, public_key,', '    algorithms=["RS256"],  # not none', '    audience="orders-api",', '    issuer="https://auth.shop.in")'], caption: 'PyJWT. It raises an error if the signature, exp, aud or iss is wrong.' }],
        scene: { ents: { pay2: null, auth: { state: 'dim' }, api: { state: 'hl' },
            chk: { type: 'card', pos: [255, 20], title: 'Before trusting it', icon: 'check', color: 'green', lines: nb(['1  signature + alg', '2  exp not passed', '3  iss = our auth server', '4  aud = this API']) } },
          links: { a3: null, a4: null },
          flows: [{ path: ['laptop', 'api'], kind: 'token', label: 'valid JWT', back: { kind: 'ok', label: '200 OK' }, every: 7 },
            { path: ['laptop', 'api'], kind: 'fail', label: 'alg: none', back: { kind: 'fail', label: '401' }, delay: 3.5, every: 7 }] },
      },
      {
        short: 'No delete button', kind: 'problem', title: 'A JWT cannot be deleted',
        body: [
          'The server keeps no list of tokens, so it cannot delete one. If a token is stolen, or Asha logs out, the token still works until `exp`.',
          'So keep **access tokens** short-lived, a few minutes, for example 15. A stolen one then dies soon. If you must cut one off at once, keep a small **denylist** of revoked token ids (the `jti` claim) in Redis. But that brings back a lookup on every request.',
        ],
        blocks: [{ type: 'callout', tone: 'insight', text: 'Short life is the main defence. The denylist is the exception, not the rule.' }],
        scene: { ents: { chk: null, api: { state: 'bad' },
            thief: { type: 'user', pos: [-170, 175], label: 'Attacker', color: 'red' },
            life: { type: 'meter', pos: [-285, -70], value: 0.25, w: 110, top: 'expires in 4 min' },
            st: { type: 'tag', of: 'api', text: 'cannot tell it is stolen', tone: 'bad', dx: 120, dy: 0 } },
          flows: [{ path: ['laptop', 'api'], kind: 'token', label: 'JWT', back: { kind: 'ok', label: '200 OK' }, every: 6 },
            { path: ['thief', 'api'], kind: 'fail', label: 'stolen JWT', back: { kind: 'ok', label: '200 OK' }, delay: 2.8, every: 6 }] },
      },
      {
        short: 'Refresh tokens', kind: 'how', title: 'Refresh tokens and rotation',
        body: [
          'Short tokens alone would make Asha log in every 15 minutes. So login returns two tokens: a short **access token** for APIs, and a long-lived **refresh token**, kept safely and sent only to the auth server.',
          'When the access token expires, the app calls `/refresh` and gets a new one. With **rotation**, each refresh also returns a new refresh token. If an old refresh token is ever used again, it was stolen, so the server revokes them all.',
        ],
        blocks: [{ type: 'table', head: ['', 'Access token', 'Refresh token'], rows: [['Lives', 'minutes', 'days'], ['Sent to', 'every API call', 'only /refresh'], ['Stored', 'memory or cookie', 'HttpOnly cookie or secure storage']] }],
        scene: { ents: { thief: null, st: null, auth: { state: 'hl' },
            life: { value: 0.02, top: 'access: expired' },
            rt: { type: 'meter', pos: [-285, -125], value: 0.9, w: 110, top: 'refresh: 7 days' },
            rot: { type: 'tag', of: 'auth', text: 'old refresh reused? revoke all', tone: 'info', dx: 210, dy: 30 } },
          flows: [{ path: ['laptop', 'api'], kind: 'token', label: 'access token', back: { kind: 'fail', label: '401 expired' }, every: 9 },
            { path: ['laptop', 'auth'], kind: 'auth', label: 'POST /refresh', back: { kind: 'token', label: 'new access + refresh' }, delay: 2.6, every: 9 },
            { path: ['laptop', 'api'], kind: 'token', label: 'new access', back: { kind: 'ok', label: '200 OK' }, delay: 6, every: 9 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['JWT questions test one fact above all: it is signed, not encrypted. Say that early, then cover validation and expiry.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'A JWT is a signed, not encrypted, token with three Base64Url parts: a header, a payload of claims, and a signature. Any service with the key can verify it without a lookup.' },
          { type: 'say', title: '30-second answer', text: 'The header names the algorithm, the payload holds claims like sub, role and exp, and the signature protects both. Anyone can read the payload, so no secrets go in it. The API verifies the signature with the expected algorithm, then exp, iss and aud. With many services I use RS256: the auth server signs with a private key and everyone verifies with the public key. Since a JWT cannot be revoked, access tokens live minutes, and a rotated refresh token gets new ones.' },
          { type: 'qa', items: [
            { q: 'Can you revoke a JWT?', a: 'Not directly. Keep access tokens short, revoke the refresh token, and use a jti denylist only if you must cut one off at once.' },
            { q: 'What is the alg none attack?', a: 'A forged token says alg: none (no signature). A server that trusts the header accepts it. Always pin the expected algorithm.' },
            { q: 'JWT or session?', a: 'JWT for many services, mobile apps and no shared store. Sessions when instant logout matters, like a classic web app.' }] },
        ],
        scene: { ents: { rot: null, rt: null, life: null, auth: { state: 'hl' }, api: { state: 'hl' } },
          flows: [{ path: ['auth', 'laptop'], kind: 'token', label: 'JWT', every: 6 },
            { path: ['laptop', 'api'], kind: 'token', label: 'Bearer JWT', back: { kind: 'ok', label: '200 OK' }, delay: 1.6, every: 6 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['A JWT trades instant logout for scale. Short access tokens and rotated refresh tokens win most of it back.'],
        blocks: [{ type: 'checklist', items: [
          'JWT = header.payload.signature, each Base64Url. Claims: sub, exp, iss, aud, jti.',
          'Signed, not encrypted: anyone can read it, no one can change it. No secrets inside.',
          'RS256 (private key signs, public key verifies) for many services; HS256 shares one secret.',
          'Validate: signature with the expected alg (never none), then exp, iss, aud.',
          'Cannot be revoked: short access tokens + rotated refresh tokens. Need instant logout? Sessions.'] }],
        scene: { ents: { ...PARTS, auth: { state: 'hl' } },
          flows: [{ path: ['auth', 'laptop'], kind: 'token', label: 'JWT', every: 6 },
            { path: ['laptop', 'api'], kind: 'token', label: 'Bearer JWT', back: { kind: 'ok', label: '200 OK' }, delay: 1.6, every: 6 }] },
      },
    ],
  });
})();
