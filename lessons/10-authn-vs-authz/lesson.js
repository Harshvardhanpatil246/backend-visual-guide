/* Lesson 10: Authentication vs Authorization (research: notes/research/R2-auth-security-ops.md, lesson L1) */
(() => {
  // One request path along the world x axis (down-right on screen): client -> "who?" gate -> "allowed?" gate -> handler -> data.
  const Y0 = 50;
  const SYS = {
    laptop: { type: 'laptop', at: [-280, Y0], label: 'Asha', top: 'food app' },
    authn: { type: 'box', at: [-150, Y0], size: [26, 76, 46], color: 'yellow', icon: 'user', label: 'Who are you?', sub: 'authentication' },
    authz: { type: 'box', at: [-30, Y0], size: [26, 76, 46], color: 'purple', icon: 'shield', label: 'Allowed?', sub: 'authorization' },
    api: { type: 'box', at: [90, Y0], size: [64, 64, 40], color: 'accent', icon: 'code', label: 'Orders API' },
    orders: { type: 'db', at: [210, Y0], label: 'Orders DB' },
  };
  const LINKS = { w1: { from: 'laptop', to: 'authn' }, w2: { from: 'authn', to: 'authz' }, w3: { from: 'authz', to: 'api' }, w4: { from: 'api', to: 'orders' } };
  const FULL = ['laptop', 'authn', 'authz', 'api', 'orders'];
  const nb = a => a.map(s => s.replace(/ /g, '\u00a0'));   // keep column spaces in card lines
  const USERS = { users: { type: 'db', at: [-150, -140], r: 28, h: 46, label: 'Users table' } };

  BK.lesson({
    id: 'authn-vs-authz',
    summary: 'Every protected request answers two questions in order: who are you (authentication), then are you allowed (authorization). Plus safe password storage, roles, and 401 vs 403.',
    minutes: 9,
    pronounce: { authN: 'auth N', authZ: 'auth Z', Argon2id: 'argon two I D', bcrypt: 'B crypt', RBAC: 'R back', MFA: 'M F A', OTP: 'O T P', OWASP: 'oh wasp', 'SHA-256': 'shaa 256', MD5: 'M D 5' },
    goals: [
      { text: 'Authentication vs authorization, and their order', step: 1 },
      { text: 'What happens at login (and MFA)', step: 2 },
      { text: 'How to store passwords: salt and a slow hash', step: 3 },
      { text: 'Roles and permissions (RBAC)', step: 4 },
      { text: '401 vs 403', step: 5 },
      { text: 'Ownership checks: broken access control', step: 6 },
    ],
    steps: [
      {
        short: 'Two questions', kind: 'concept', title: 'Two questions, always in this order',
        body: [
          'Every request to a protected endpoint must answer two questions. **Authentication** (authN): who are you? **Authorization** (authZ): are you allowed to do this?',
          'Authentication proves identity, for example with a password. Authorization checks that identity against the rules, for example: only support staff can refund an order. Authentication comes first, because you cannot check the permissions of someone you do not know.',
        ],
        blocks: [{ type: 'callout', tone: 'real', title: 'Think of a hotel', text: 'The front desk checks your ID card: authentication. Your key card then opens only your own room: authorization.' }],
        scene: { ents: { ...SYS,
            n1: { type: 'tag', of: 'authn', num: '1', text: 'identity', dy: -40 },
            n2: { type: 'tag', of: 'authz', num: '2', text: 'permission', dy: -40 } },
          links: LINKS,
          flows: [{ path: FULL, kind: 'req', label: 'GET /orders', back: { kind: 'ok', label: '200 OK' }, every: 7.5 }] },
      },
      {
        short: 'Login', kind: 'how', title: 'Login: proving who you are',
        body: [
          'At login, Asha sends her email and password over HTTPS. The server finds her row in the users table and checks the password against what it stored.',
          'If it matches, her identity is proven. The server then gives her a **session** or a **token**, so she does not send her password on every request. The next two lessons show how those work.',
        ],
        blocks: [
          { type: 'callout', tone: 'tip', title: 'MFA', text: '**Multi-factor authentication** asks for a second proof, such as an OTP on your phone, so a stolen password alone is not enough.' },
        ],
        scene: { ents: { ...USERS, n1: null, n2: null, authn: { state: 'hl' }, authz: { state: 'dim' }, api: { state: 'dim' }, orders: { state: 'dim' },
            login: { type: 'card', pos: [205, -65], title: 'POST /login', icon: 'lock', color: 'yellow', lines: ['{ "email": "asha@mail.in",', '  "password": "********" }'] } },
          links: { w5: { from: 'authn', to: 'users' } },
          flows: [{ path: ['laptop', 'authn'], kind: 'req', label: 'email + password', every: 6.5 },
            { path: ['authn', 'users'], kind: 'sql', label: 'find asha', back: { kind: 'data', label: 'stored hash' }, delay: 0.85, every: 6.5 },
            { path: ['authn', 'laptop'], kind: 'token', label: 'session / token', delay: 3.2, every: 6.5 }] },
      },
      {
        short: 'Store passwords', kind: 'mistake', title: 'Store a salted, slow hash, never the password',
        body: [
          'If the users table holds plain passwords, one leak exposes every account, and people reuse passwords on other sites. So store a **hash**: a one-way function. Unlike encryption, there is no key to undo it.',
          'Add a random **salt** per user, so two users with the same password get different hashes. Use a deliberately slow hash, **Argon2id** or **bcrypt**, so every guess costs the attacker time. At login, hash what was typed and compare.',
        ],
        blocks: [
          { type: 'code', lang: 'python', lines: ['from argon2 import PasswordHasher', 'ph = PasswordHasher()       # Argon2id', 'stored = ph.hash(password)  # sign-up', 'ph.verify(stored, typed)    # login'], caption: 'The salt is made for you and kept inside the stored string.' },
          { type: 'callout', tone: 'mistake', text: 'Encrypting passwords, or hashing them with a fast hash like MD5 or SHA-256.' },
        ],
        scene: { ents: { login: null, users: { state: 'hl' }, authn: { state: 'hl' }, authz: { state: 'dim' }, api: { state: 'dim' }, orders: { state: 'dim' },
            plain: { type: 'card', pos: [150, -108], title: 'Plain text: never', icon: 'x', color: 'red', lines: nb(['user   password', 'asha   Pass@123', 'rahul  Pass@123']) },
            hashed: { type: 'card', pos: [235, 0], title: 'Salt + slow hash', icon: 'check', color: 'green', lines: nb(['user   salt  hash', 'asha   k9Qx  3f9a51…', 'rahul  Zp2m  b71c08…']) },
            same: { type: 'note', pos: [235, 24], text: 'same password, different hash', size: 'small', tone: 'good' } },
          flows: [{ path: ['laptop', 'authn', 'users'], kind: 'req', label: 'typed password', back: { kind: 'ok', label: 'hashes match' }, every: 6 }] },
      },
      {
        short: 'Roles (RBAC)', kind: 'how', title: 'Authorization with roles: RBAC',
        body: [
          'Writing rules user by user does not scale. With **role-based access control** (RBAC), each user gets a **role**, and each role gets a list of **permissions**.',
          'Asha is a customer: she can place orders and view her own. Rahul is support staff: he can also refund. A new staff member just gets a role. The check reads: does this user\'s role include the permission this endpoint needs?',
        ],
        blocks: [{ type: 'table', head: ['Role', 'Permissions'], rows: [['customer', 'place order, view own orders'], ['support', 'view any order, refund'], ['admin', 'everything, manage users']] }],
        scene: { ents: { plain: null, hashed: null, same: null, authz: { state: 'hl' }, users: { state: 'dim' }, laptop: { badge: 'customer' },
            roles: { type: 'card', pos: [215, -80], title: 'Role → permissions', icon: 'shield', color: 'purple', lines: nb(['customer  order, view own', 'support   view any, refund', 'admin     all + users']) } },
          links: { w6: { from: 'authz', to: 'roles', dashed: true } },
          flows: [{ path: FULL, kind: 'req', label: 'GET /orders', back: { kind: 'ok', label: '200 OK' }, every: 9 },
            { path: ['authz', 'roles'], kind: 'event', label: 'customer?', back: { kind: 'data', label: 'order, view own' }, delay: 1.0, every: 9 },
            { path: ['laptop', 'authn', 'authz'], kind: 'req', label: 'POST /refund', drop: true, delay: 5, every: 9 }] },
      },
      {
        short: '401 vs 403', kind: 'compare', title: '401 or 403: which gate said no?',
        body: [
          'When a check fails, the status code tells the client which gate said no. **401 Unauthorized** means the first gate failed: no token, or an invalid or expired one. Logging in again can fix it.',
          '**403 Forbidden** means the server knows who you are, but you lack the permission. Logging in again makes no difference. The name of 401 is confusing: it really means unauthenticated.',
        ],
        blocks: [{ type: 'compare', left: { title: '401 Unauthorized', items: ['Gate 1 failed: who are you?', 'Missing, invalid or expired token', 'Fix: log in again'] }, right: { title: '403 Forbidden', items: ['Gate 2 failed: not allowed', 'Identity is known', 'Logging in again does not help'] } }],
        scene: { ents: { roles: null, users: { state: 'dim' }, api: { state: 'dim' }, orders: { state: 'dim' },
            e1: { type: 'tag', of: 'authn', text: 'no or bad token → 401', tone: 'bad', dy: -40 },
            e2: { type: 'tag', of: 'authz', text: 'not allowed → 403', tone: 'bad', dy: -40 } },
          flows: [{ path: ['laptop', 'authn'], kind: 'req', label: 'no token', drop: true, every: 7 },
            { path: ['authn', 'laptop'], kind: 'fail', label: '401', delay: 0.9, every: 7 },
            { path: ['laptop', 'authn', 'authz'], kind: 'req', label: 'POST /refund', drop: true, delay: 2.4, every: 7 },
            { path: ['authz', 'authn', 'laptop'], kind: 'fail', label: '403', delay: 3.8, every: 7 }] },
      },
      {
        short: 'Check every object', kind: 'mistake', title: 'Check ownership on every request',
        body: [
          'Asha may view orders. But if she changes the URL from `/orders/42` to `/orders/43`, she must not see Rahul\'s order.',
          'So the handler checks, on the server, that the order belongs to the caller. If not, it returns 403, or 404 to hide that the order exists. Missing checks like this are **broken access control**, number one in the OWASP Top 10. Hiding a button in the app is not a check.',
        ],
        blocks: [{ type: 'code', lang: 'python', lines: ['@app.get("/orders/{order_id}")', 'def get_order(order_id: int,', '              user=Depends(get_user)):', '    order = repo.get(order_id)', '    if order.user_id != user.id:', '        raise HTTPException(404)', '    return order'], caption: 'Not hers: 404 (or 403). Never trust the id alone.' }],
        scene: { ents: { e1: null, e2: null, users: { state: 'dim' }, api: { state: 'hl' }, orders: { state: 'hl' },
            rows: { type: 'card', pos: [300, 112], title: 'orders', icon: 'db', color: 'blue', lines: nb(['id  owner', '42  asha', '43  rahul']) },
            own: { type: 'tag', of: 'api', text: 'is it hers?', tone: 'accent', dy: -38 } },
          flows: [{ path: FULL, kind: 'req', label: 'GET /orders/42', back: { kind: 'ok', label: '200 OK' }, every: 10 },
            { path: FULL, kind: 'req', label: 'GET /orders/43', back: { kind: 'fail', label: '404' }, delay: 5, every: 10 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['This is often the first security question. Name the two questions, then say how you build each one.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'Authentication checks who the caller is. Authorization checks what that caller is allowed to do. Authentication always comes first.' },
          { type: 'say', title: '30-second answer', text: 'At login, I verify the password against a salted, slow hash such as Argon2id or bcrypt, then issue a session or token. On every request, middleware validates it, and a failure returns 401. Then authorization checks permissions, usually with roles, plus an ownership check such as: this order belongs to this user. A failure there returns 403. Both checks run on the server, never only in the UI.' },
          { type: 'qa', items: [
            { q: 'Authentication vs authorization?', a: 'AuthN proves identity (password, token, OTP). AuthZ decides what that identity may do (roles, ownership). AuthN comes first.' },
            { q: 'How do you store passwords?', a: 'As a salted, slow hash: Argon2id or bcrypt. Never plain text, never encrypted.' },
            { q: '401 vs 403?', a: '401: not authenticated (missing or invalid token). 403: authenticated but not allowed.' },
            { q: 'What is RBAC?', a: 'Users get roles, roles get permissions; an endpoint checks that the caller\'s role has the permission it needs.' }] },
        ],
        scene: { ents: { rows: null, own: null, authn: { state: 'hl' }, authz: { state: 'hl' } },
          flows: [{ path: FULL, kind: 'req', label: 'GET /orders', back: { kind: 'ok', label: '200 OK' }, every: 7.5 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['Two gates on every protected request: who are you, then are you allowed. Next lesson: how the server remembers Asha after she logs in.'],
        blocks: [{ type: 'checklist', items: [
          'Authentication = who are you. Authorization = what may you do. AuthN comes first.',
          'Store passwords as salted, slow hashes (Argon2id, bcrypt). Never plain text, never encrypted.',
          'After login, the server issues a session or token. MFA adds a second proof.',
          'RBAC: users get roles, roles get permissions.',
          '401 = not authenticated. 403 = known but not allowed. Check ownership of every object on the server.'] }],
        scene: { ents: { authn: { state: 'hl' }, authz: { state: 'hl' },
            n1: { type: 'tag', of: 'authn', num: '1', text: 'who?', dy: -40 },
            n2: { type: 'tag', of: 'authz', num: '2', text: 'allowed?', dy: -40 } },
          flows: [{ path: FULL, kind: 'req', label: 'request', back: { kind: 'ok', label: 'response' }, every: 7.5 }] },
      },
    ],
  });
})();
