/* Question bank: Lesson 13. "verified" = the question appears on the interview lists named in src (counted in notes/research/R2-auth-security-ops.md). */
BK.bank('oauth-oidc-sso', {
  intro: 'Ranked from 23 backend, API and auth interview lists (roadmap.sh, Unstop, Turing, DataCamp, Java Guides, ClimbTheLadder, Second Talent and others). The first section holds the questions that appear on real lists.',
  sections: [
    { title: 'A. Most asked', note: 'Seen on real interview lists. Learn these answers well.', qs: [
      { type: 'w', tag: 'verified', pri: 'imp', step: 1, src: 'Unstop; Turing REST; DataCamp REST; Java Guides OAuth; ClimbTheLadder OAuth (5 of 23 lists)',
        q: 'What is OAuth 2.0 and how does it work?', a: 'A delegation protocol. Instead of giving an app your password, an authorization server (like Google) asks you to consent and then gives the app a limited, revocable access token. The app sends that token to the API (the resource server) to act for you within the granted scopes.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 1, src: 'Unstop; Turing REST; DataCamp REST; Java Guides OAuth; ClimbTheLadder OAuth (5 of 23 lists)',
        q: 'What are the four roles in OAuth 2.0?', a: 'Resource owner (the user), client (the app that wants access), authorization server (logs the user in and issues tokens) and resource server (the API that holds the data and accepts the tokens).' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 3, src: 'Unstop; Turing REST; DataCamp REST; Java Guides OAuth; ClimbTheLadder OAuth (5 of 23 lists)',
        q: 'What grant types does OAuth 2.0 have, and which should you use?', a: 'Authorization code (with PKCE) for apps acting for a user, client credentials for services with no user, and refresh token to renew access. The implicit and password grants are unsafe and removed in OAuth 2.1.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 2, src: 'DataCamp REST; Java Guides OAuth; ClimbTheLadder OAuth (3 of 23 lists)',
        q: 'Explain the authorization code flow.', a: 'The app redirects the user to the authorization server. The user logs in and consents to the scopes. The server redirects back to the app with a short-lived code. The app\'s backend sends the code (plus its client secret or PKCE verifier) to the token endpoint and gets an access token (and often a refresh token). Then it calls the API with the access token.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 3, src: 'DataCamp REST; Java Guides OAuth; ClimbTheLadder OAuth (3 of 23 lists)',
        q: 'What is PKCE and why is it needed?', a: 'Proof Key for Code Exchange. The app makes a random code verifier and sends only its hash (the code challenge) in the first redirect. When it swaps the code it must send the verifier, which the server hashes and compares. A stolen code is useless without the verifier. OAuth 2.1 requires PKCE for the code flow.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 4, src: 'Second Talent JWT; ClimbTheLadder OAuth (2 of 23 lists)',
        q: 'What is the difference between OAuth 2.0 and OpenID Connect?', a: 'OAuth 2.0 is for authorization: it gives an app an access token to call APIs. OpenID Connect is a layer on top for authentication: with the openid scope it also returns an ID token (a JWT) that tells the app who the user is. Login with Google is OIDC.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 4, src: 'Second Talent JWT; ClimbTheLadder OAuth (2 of 23 lists)',
        q: 'What is the difference between an ID token and an access token?', a: 'The ID token is a JWT for the client app: it says who logged in (sub, email, name). The access token is for the API: it says what the app may do. Send only access tokens to APIs.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 6, src: 'roadmap.sh backend; Java Guides OAuth (2 of 23 lists)',
        q: 'How do two services authenticate to each other when no user is involved?', a: 'With the OAuth client credentials grant: the service sends its client id and secret to the authorization server and gets an access token to call the other API. Simpler setups use API keys. Either way the secrets live in server-side config or a secrets manager and are rotated.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 5, src: 'roadmap.sh backend (1 of 23 lists)',
        q: 'What is single sign-on (SSO)?', a: 'One login at an identity provider gives access to many apps. Each app redirects to the same identity provider; if the user already has a session there, they come straight back logged in. It is built on OIDC or SAML.' },
    ]},
    { title: 'B. Concepts', qs: [
      { type: 'w', tag: 'core', step: 3, q: 'What are scopes?', a: 'Named permissions the app asks for, such as photos.read. The user approves them on the consent screen, and the access token allows only those actions.' },
      { type: 'w', tag: 'core', step: 2, q: 'Why does the flow return a code instead of the token directly?', a: 'The code travels through the browser, where it could leak. The tokens are sent only over a direct back channel to the app\'s backend, after the app proves itself with its client secret or PKCE verifier.' },
      { type: 'w', tag: 'core', step: 6, q: 'What is an API key, and how do you keep it safe?', a: 'A long secret string that identifies the calling app, sent in a header. Keep it on the server (environment variables or a secrets manager), never in frontend code or git, give it the least access needed, and rotate it.' },
      { type: 'w', tag: 'core', step: 5, q: 'What is SAML?', a: 'An older, XML-based standard for single sign-on, common in enterprises. Newer systems usually use OpenID Connect, which is JSON and JWT based.' },
    ]},
    { title: 'C. Scenarios', qs: [
      { type: 'w', tag: 'new', step: 3, q: 'Your mobile app cannot keep a client secret safe. How does it use the code flow safely?', a: 'With PKCE: it creates a fresh code verifier for each login and sends only its hash first. Only the app that holds the verifier can swap the code for tokens.' },
      { type: 'w', tag: 'new', step: 4, q: 'You add Login with Google to your app. Which token tells you who the user is, and what must you check?', a: 'The ID token. Verify it like any JWT: signature with Google\'s public key, iss (Google), aud (your client id) and exp. Then use its sub as the stable user id.' },
      { type: 'w', tag: 'new', step: 6, q: 'A developer committed an LLM API key to a public GitHub repo. What do you do?', a: 'Revoke and rotate the key at once (assume it is already stolen), move it to an environment variable or secrets manager, remove it from git history, and check usage logs for abuse.' },
    ]},
    { title: 'D. MCQ and true/false', qs: [
      { type: 'mcq', tag: 'mcq', step: 2, q: 'Which grant should a web app with a backend use to act for a logged-in user?', opts: ['Implicit', 'Password', 'Authorization code with PKCE', 'Client credentials'], ans: 2, a: 'The code flow with PKCE. Implicit and password are removed in OAuth 2.1; client credentials is for services with no user.' },
      { type: 'mcq', tag: 'mcq', step: 1, q: 'In OAuth, the Photos API that holds the user\'s photos is the:', opts: ['client', 'resource owner', 'authorization server', 'resource server'], ans: 3, a: 'The resource server holds the data and accepts access tokens.' },
      { type: 'tf', tag: 'new', step: 4, q: 'OAuth 2.0 on its own tells the app who the user is.', ans: false, a: 'OAuth only grants access. OpenID Connect adds the ID token for identity.' },
      { type: 'tf', tag: 'new', step: 4, q: 'Access tokens go to APIs; the ID token is for the client app.', ans: true, a: 'That is the rule. Never use an ID token to call an API.' },
      { type: 'tf', tag: 'new', step: 3, q: 'OAuth 2.1 removes the implicit and password grants.', ans: true, a: 'Both are unsafe. OAuth 2.1 also requires PKCE for the code flow.' },
    ]},
  ],
});
