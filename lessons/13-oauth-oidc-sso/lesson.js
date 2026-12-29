/* Lesson 13: OAuth 2.0, OpenID Connect and SSO (research: notes/research/R2-auth-security-ops.md, lesson L4) */
(() => {
  const nb = a => a.map(s => s.replace(/ /g, '\u00a0'));   // keep spaces in card lines
  const BASE = {
    laptop: { type: 'laptop', pos: [-285, 25], label: 'Asha', sub: 'resource owner', top: 'browser' },
    authz: { type: 'box', pos: [-30, -120], size: [72, 72, 44], color: 'yellow', icon: 'key', label: 'Google login', sub: 'authorization server' },
    client: { type: 'box', pos: [-30, 135], size: [72, 72, 40], color: 'accent', icon: 'code', label: 'PrintMyPhotos', sub: 'client app (backend)' },
    api: { type: 'server', pos: [215, 15], label: 'Photos API', sub: 'resource server' },
  };
  const LINKS = { f1: { from: 'laptop', to: 'authz' }, f2: { from: 'laptop', to: 'client' }, f3: { from: 'client', to: 'authz', dashed: true }, f4: { from: 'client', to: 'api' } };
  const CODE_FLOW = [
    { path: ['laptop', 'client'], kind: 'req', label: 'Login with Google', every: 14 },
    { path: ['client', 'laptop'], kind: 'res', label: '302 to Google', delay: 1.5, every: 14 },
    { path: ['laptop', 'authz'], kind: 'auth', label: 'login + consent', delay: 2.9, every: 14 },
    { path: ['authz', 'laptop'], kind: 'token', label: 'code', delay: 4.4, every: 14 },
    { path: ['laptop', 'client'], kind: 'token', label: 'code', delay: 5.9, every: 14 },
    { path: ['client', 'authz'], kind: 'auth', label: 'code + secret', back: { kind: 'token', label: 'tokens' }, delay: 7.3, every: 14 },
    { path: ['client', 'api'], kind: 'token', label: 'access token', back: { kind: 'data', label: 'photos' }, delay: 10.1, every: 14 },
  ];

  BK.lesson({
    id: 'oauth-oidc-sso',
    summary: 'Delegation: a trusted authorization server gives an app a limited token, so the app never sees your password. OAuth 2.0, OpenID Connect for login, SSO, and service-to-service auth.',
    minutes: 10,
    pronounce: { PKCE: 'pixie', SAML: 'samel', OpenID: 'open I D', openid: 'open I D', IdP: 'I D P', PrintMyPhotos: 'Print My Photos', Okta: 'okta' },
    goals: [
      { text: 'The problem OAuth solves, and its four roles', step: 1 },
      { text: 'The authorization code flow', step: 2 },
      { text: 'PKCE and scopes', step: 3 },
      { text: 'OpenID Connect: ID token vs access token', step: 4 },
      { text: 'Single sign-on (SSO)', step: 5 },
      { text: 'Service-to-service: client credentials and API keys', step: 6 },
    ],
    steps: [
      {
        short: 'Delegation', kind: 'concept', title: 'Let an app in without your password',
        body: [
          'A photo-printing app wants to read Asha\'s Google Photos. Giving it her Google password would hand it everything, forever. **OAuth 2.0** instead lets Google give the app a limited, revocable **access token**.',
          'There are four roles. The **resource owner**: Asha. The **client**: the printing app. The **authorization server**: Google\'s login, which issues tokens. The **resource server**: the Photos API, which accepts them.',
        ],
        blocks: [{ type: 'callout', tone: 'insight', text: 'OAuth is about **authorization** (what an app may do for you), not about logging you in. Login comes in step 4.' }],
        scene: { ents: { ...BASE,
            pw: { type: 'card', pos: [-275, 190], title: 'Never this', icon: 'x', color: 'red', lines: nb(['app asks for your', 'Google password']) } },
          links: LINKS,
          flows: [{ path: ['laptop', 'client'], kind: 'fail', label: 'my password?', drop: true, every: 7 },
            { path: ['authz', 'client'], kind: 'token', label: 'limited token', delay: 2.2, every: 7 },
            { path: ['client', 'api'], kind: 'token', label: 'access token', back: { kind: 'data', label: 'photos' }, delay: 3.4, every: 7 }] },
      },
      {
        short: 'Code flow', kind: 'how', title: 'The authorization code flow',
        body: [
          'Asha clicks Login with Google. The app redirects her browser to Google, where she logs in and approves what the app asked for. Google redirects her back with a short-lived **authorization code**.',
          'The app\'s backend then swaps that code, plus its own client secret, for tokens, on a direct back channel the browser never sees. Now the backend calls the Photos API with the access token.',
        ],
        blocks: [{ type: 'steps', items: ['Browser → app: Login with Google', 'App → browser: 302 redirect to Google', 'Asha logs in and consents at Google', 'Google → browser → app: the code', 'App backend → Google: code + secret → tokens', 'App → Photos API: access token'] }],
        scene: { ents: { pw: null, client: { state: 'hl' }, authz: { state: 'hl' } }, flows: CODE_FLOW },
      },
      {
        short: 'PKCE & scopes', kind: 'how', title: 'PKCE and scopes',
        body: [
          'The code passes through the browser, so it can be stolen. **PKCE** stops that: the app makes a random secret, the verifier, sends only its hash at the start, and must show the verifier when it swaps the code. A thief has the code, not the verifier.',
          '**Scopes** limit what the token allows, like `photos.read`, and Asha sees them on the consent screen. OAuth 2.1 makes PKCE required and drops the old implicit and password grants.',
        ],
        blocks: [{ type: 'code', lang: 'http', lines: ['GET /authorize?response_type=code', '  &scope=openid photos.read', '  &code_challenge=E9Mel…', '', 'POST /token', '  code=…&code_verifier=dBjf…'], caption: 'code_challenge = hash of the verifier.' }],
        scene: { ents: { authz: { state: 'hl' },
            thief: { type: 'user', pos: [-200, -165], label: 'Attacker', color: 'red' },
            consent: { type: 'card', pos: [215, -105], title: 'Consent', icon: 'check', color: 'yellow', mono: false, lines: ['PrintMyPhotos wants to:', '• see your photos', '(photos.read only)'] } },
          flows: [{ path: ['authz', 'laptop'], kind: 'token', label: 'code', every: 8 },
            { path: ['thief', 'authz'], kind: 'fail', label: 'stolen code', drop: true, delay: 1.6, every: 8 },
            { path: ['authz', 'thief'], kind: 'fail', label: 'no verifier: denied', delay: 2.9, every: 8 },
            { path: ['client', 'authz'], kind: 'auth', label: 'code + verifier', back: { kind: 'token', label: 'tokens' }, delay: 4.6, every: 8 }] },
      },
      {
        short: 'OpenID Connect', kind: 'compare', title: 'OpenID Connect: who logged in?',
        body: [
          'OAuth only answers: may this app call the API? It does not tell the app who the user is. **OpenID Connect** (OIDC) adds that. With the `openid` scope, Google also returns an **ID token**: a JWT about the user, such as her id, email and name.',
          'That is how Login with Google works. The ID token is for the app, to know who logged in. The access token is for APIs. Never send the ID token to an API.',
        ],
        blocks: [{ type: 'compare', left: { title: 'ID token (OIDC)', items: ['Who the user is', 'Read by the client app', 'Always a JWT'] }, right: { title: 'Access token (OAuth)', items: ['What the app may do', 'Sent to the API', 'Format up to the server'] } }],
        scene: { ents: { thief: null, consent: null, client: { state: 'hl' },
            idt: { type: 'card', pos: [220, -100], title: 'ID token: for the app', icon: 'user', color: 'purple', lines: nb(['sub:   10482…', 'email: asha@gmail.com', 'name:  Asha']) },
            at: { type: 'tag', of: 'api', text: 'access token only', tone: 'info', dx: 0, dy: -36 } },
          flows: [{ path: ['client', 'authz'], kind: 'auth', label: 'code', back: { kind: 'token', label: 'ID + access token' }, every: 7 },
            { path: ['client', 'api'], kind: 'token', label: 'access token', back: { kind: 'data', label: 'photos' }, delay: 3.4, every: 7 }] },
      },
      {
        short: 'SSO', kind: 'how', title: 'Single sign-on: log in once, open many apps',
        body: [
          'With **single sign-on** (SSO), one login at an **identity provider** (Google, Okta, a company login) opens many apps. Each app redirects to the same identity provider.',
          'Asha already has a session there, so she is sent straight back with a code, logged in, without typing her password again. Companies use OIDC for this, or the older XML-based **SAML**.',
        ],
        blocks: [{ type: 'callout', tone: 'real', text: 'At work you log in once in the morning, and mail, chat and the HR portal all open without asking again.' }],
        scene: { ents: { idt: null, at: null, api: null,
            authz: { state: 'hl', label: 'Identity provider', sub: 'one session for Asha', badge: 'session: asha' },
            client: { label: 'Mail app', sub: 'app 1', icon: 'mail' },
            app2: { type: 'box', pos: [195, 165], size: [72, 72, 40], color: 'teal', icon: 'users', label: 'HR portal', sub: 'app 2' } },
          links: { f4: null, g1: { from: 'laptop', to: 'app2' } },
          flows: [{ path: ['laptop', 'client'], kind: 'req', label: 'open Mail', every: 9 },
            { path: ['laptop', 'authz'], kind: 'auth', label: 'already logged in', back: { kind: 'token', label: 'code' }, delay: 1.4, every: 9 },
            { path: ['laptop', 'app2'], kind: 'req', label: 'open HR portal', delay: 4.6, every: 9 },
            { path: ['laptop', 'authz'], kind: 'auth', label: 'already logged in', back: { kind: 'token', label: 'code' }, delay: 6.2, every: 9 }] },
      },
      {
        short: 'Service to service', kind: 'how', title: 'No user at all: services and API keys',
        body: [
          'A nightly billing job must call the orders API, and no person is involved. It uses the **client credentials** grant: it sends its own client id and secret to the authorization server and gets an access token.',
          'Simpler APIs use an **API key**: a long secret string in a header. That is how you call LLM APIs too. Keep keys on the server, in environment variables or a secrets manager, never in frontend code or git, and rotate them.',
        ],
        blocks: [{ type: 'code', lang: 'http', lines: ['POST /token', 'grant_type=client_credentials', '&client_id=billing-job&client_secret=…'] }],
        scene: { ents: { app2: null, laptop: { state: 'dim' },
            authz: { label: 'Authorization server', sub: 'issues tokens', state: 'hl' },
            client: { label: 'Billing job', sub: 'a service, no user', icon: 'clock', state: 'hl' },
            api: { ...BASE.api, label: 'Orders API', sub: 'resource server' },
            llm: { type: 'cloud', pos: [215, 175], top: 'LLM API', w: 120 } },
          links: { g1: null, f4: { from: 'client', to: 'api' }, k1: { from: 'client', to: 'llm', dashed: true } },
          flows: [{ path: ['client', 'authz'], kind: 'auth', label: 'client id + secret', back: { kind: 'token', label: 'access token' }, every: 8 },
            { path: ['client', 'api'], kind: 'token', label: 'access token', back: { kind: 'data', label: 'orders' }, delay: 3, every: 8 },
            { path: ['client', 'llm'], kind: 'token', label: 'API key header', back: { kind: 'data', label: 'answer' }, delay: 5.2, every: 8 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['Name the four roles, walk the code flow, then say what OIDC adds. That covers most OAuth questions.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'OAuth 2.0 is a delegation protocol: an authorization server gives an app a limited, revocable access token to call an API for a user, without the app seeing the password. OpenID Connect adds an ID token that tells the app who the user is.' },
          { type: 'say', title: '30-second answer', text: 'Four roles: user, client app, authorization server, resource server. In the authorization code flow, the app redirects the user to the authorization server, the user logs in and consents to scopes, the browser brings back a short code, and the app backend swaps it for tokens on a back channel. PKCE ties the code to the app, so a stolen code is useless; OAuth 2.1 requires it. OIDC adds the ID token for login, which is how Login with Google and SSO work. Services with no user use client credentials.' },
          { type: 'qa', items: [
            { q: 'OAuth vs OIDC?', a: 'OAuth = authorization (an access token for APIs). OIDC = authentication on top of it (an ID token about the user).' },
            { q: 'Why a code and not the token directly?', a: 'The code travels through the browser; the tokens come over a direct back channel, after the app proves itself (secret or PKCE verifier).' },
            { q: 'How do services authenticate with no user?', a: 'Client credentials grant, or an API key kept in server-side secrets and rotated.' }] },
        ],
        scene: { ents: { llm: null, laptop: { state: null }, authz: { label: 'Google login', sub: 'authorization server', state: 'hl' },
            client: { label: 'PrintMyPhotos', sub: 'client app (backend)', icon: 'code', state: 'hl' }, api: { label: 'Photos API', sub: 'resource server' } },
          links: { k1: null }, flows: CODE_FLOW },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['The app gets a limited token, never the password. OAuth decides what the app may do; OIDC says who the user is.'],
        blocks: [{ type: 'checklist', items: [
          'Four roles: resource owner, client, authorization server, resource server.',
          'Code flow: redirect, login + consent, code back, backend swaps code for tokens.',
          'PKCE makes a stolen code useless (required in OAuth 2.1). Scopes limit access.',
          'OIDC adds an ID token (who logged in). Access tokens go to APIs. SSO: one IdP session, many apps.',
          'No user: client credentials or API keys, kept server-side and rotated.'] }],
        scene: { ents: { authz: { state: 'hl' }, client: { state: 'hl' }, api: { state: 'hl' } }, flows: CODE_FLOW },
      },
    ],
  });
})();
