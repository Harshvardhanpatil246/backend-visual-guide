# Lesson 15 `csrf-and-cors`: CSRF and CORS (research note)

Base: R2 (`notes/research/R2-auth-security-ops.md`) lesson L6, rows #17 (CSRF, 5 of 23 lists) and #18 (CORS, preflight, configuring it safely, CORS vs CSRF, 5 of 23); R1 (`notes/research/R1-web-api.md`) row #17 (CORS / OPTIONS preflight, 7 of 18 lists).
Related lessons: 11 (cookie flags, where to store tokens), 14 (XSS), 1 (middleware). Fresh sources opened on 2026-12-30.

## 1. Sources opened (fresh)

Interview lists:

| # | Source | URL | What it gave |
|---|---|---|---|
| Q1 | roadmap.sh REST API questions (R1 S2) | https://roadmap.sh/questions/rest-api | Q13 "What is cross-origin resource sharing (CORS)?" (browser security mechanism; server allows domains with `Access-Control-Allow-Origin`); OPTIONS is a safe method |
| Q2 | DataCamp REST API questions (R1 S3, R2 #10) | https://www.datacamp.com/blog/rest-api-interview-questions | Q15 purpose of OPTIONS (CORS preflight); Q41 "When does a browser send a CORS preflight request?" (method other than GET/HEAD/POST, custom headers such as Authorization, non-simple Content-Type); Q42 "How do you configure CORS securely?" (explicit allowlist, no wildcard with credentials, do not allow the `null` origin); Q43 token storage (HttpOnly + SameSite=Strict for refresh tokens) |
| Q3 | Turing REST API questions (R1 S7, R2 #9) | https://www.turing.com/interview-questions/rest-api | Q19 "How do you handle CORS in RESTful web services?" (Allow-Origin headers, answer OPTIONS preflights, or a framework library); Q33 "What is CORS and how does it work?" (relaxes the same-origin policy; browser sends `Origin`); Q46 "Difference between CORS and CSRF?" (answer is an image) |
| Q4 | DataCamp FastAPI questions (R1 S16) | https://www.datacamp.com/blog/fastapi-interview-questions | "How do you configure CORS?" (`CORSMiddleware` with one explicit origin, credentials, listed methods; never a wildcard origin with credentials or in production) |
| Q5 | GeeksforGeeks Node.js questions (R2 #15) | https://www.geeksforgeeks.org/node-js/node-interview-questions-and-answers/ | Q47 "What is CORS in Node.js?" (browser-enforced header mechanism; the `cors` npm package) |
| Q6 | FullStack.Cafe web security questions (R2 #17) | https://github.com/aershov24/web-security-interview-questions | Q13 "What is CORS and how to enable one?"; Q27 "What is Cross-Site Request Forgery?"; Q33 "What is CSRF and how to mitigate it?" |
| Q7 | Devinterview.io web security questions (R2 #18) | https://github.com/devinterview-io/web-security-interview-questions | Q10 "Describe what CSRF is and how to prevent it" (synchronizer tokens, confirmation for critical actions); Q11 "Explain the Same-Origin Policy"; Q13 cookie risks and flags (HttpOnly, Secure, `samesite='Strict'`). Some answers are loose (they suggest CORS headers as a CSRF fix): not copied. |
| Q8 | hackajob backend questions 2025 (R2 #3) | https://hackajob.com/talent/technical-assessment/backend-developer-interview-questions-preparation-guide-for-2025 | "What's CSRF, and how do you stop it?" (tokens tied to the session, plus SameSite cookies) |

Official docs and practical guides:

| # | Source | URL |
|---|---|---|
| D1 | MDN: Cross-Origin Resource Sharing (CORS) guide | https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS |
| D2 | MDN: Same-origin policy | https://developer.mozilla.org/en-US/docs/Web/Security/Same-origin_policy |
| D3 | MDN: Cross-site request forgery (CSRF) | https://developer.mozilla.org/en-US/docs/Web/Security/Attacks/CSRF |
| D4 | MDN: Set-Cookie (SameSite, HttpOnly, Secure) | https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie |
| D5 | OWASP CSRF Prevention Cheat Sheet | https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html |
| D6 | OWASP REST Security Cheat Sheet (CORS part) | https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html |
| D7 | web.dev: SameSite cookies explained | https://web.dev/articles/samesite-cookies-explained |
| D8 | FastAPI: CORS (CORSMiddleware) | https://fastapi.tiangolo.com/tutorial/cors/ |
| D9 | Express: cors middleware | https://expressjs.com/en/resources/middleware/cors.html |
| D10 | Django: How to use CSRF protection | https://docs.djangoproject.com/en/5.2/howto/csrf/ |

## 2. Ranked questions

| Rank | Question | Base count | Fresh check | Tag |
|---|---|---|---|---|
| 1 | What is CORS and how does it work? | R1 7 of 18 (S2,S3,S4,S7,S9,S16,S17); R2 5 of 23 (9,10,15,17,18) | 6 (Q1,Q2,Q3,Q4,Q5,Q6) | imp |
| 2 | How do you configure / enable CORS (securely)? | inside R1 #17 and R2 #18 | 4 (Q2,Q3,Q4,Q6) | imp |
| 3 | What is CSRF and how do you prevent it? | R2 5 of 23 (3,8,9,17,18) | 3 (Q6,Q7,Q8) | imp |
| 4 | When does the browser send a preflight (OPTIONS) request? | inside R1 #17 | 2 (Q2,Q3) | imp |
| 5 | CORS vs CSRF | inside R2 #18 | 1 (Q3) | aware |
| 6 | What is the same-origin policy? | (R2 L6 outline step 1) | 2 (Q3,Q7) | aware |
| 7 | Cookie flags / where to keep the token (SameSite) | R2 #25 (3) | 2 (Q2,Q7) | aware (taught in lesson 11; one line here) |

## 3. Facts (each with its source)

Origin and the same-origin policy
1. Two URLs have the same origin if the protocol, port and host are the same (D2). FastAPI's docs give the same definition (D8).
2. Cross-origin reads are typically disallowed; cross-origin writes (links, redirects, form submissions) and embedding (`<img>`, `<script>`) are typically allowed (D2).

CSRF
3. CSRF "tricks an authenticated user's web browser into performing an unwanted action on a trusted site" (D5). Classic attack: a hidden form on the attacker's page with `action` set to the target site, auto-submitted by script; the request carries the user's cookie, so the server accepts it (D3). With a state-changing GET, an `<img src=...>` is enough (D3).
4. A site is at risk if it changes state on HTTP requests, uses only cookies to know who sent the request, and uses only parameters an attacker can predict (D3).
5. Defences: first use the framework's built-in protection (D5). Synchronizer token pattern for stateful apps; signed double-submit cookie for stateless apps (the naive double-submit is discouraged) (D5). A CSRF token should not be transmitted in a cookie for the synchronizer pattern; use a hidden field or a custom header (D5).
6. Check where the request came from: Fetch Metadata (`Sec-Fetch-Site`) with a fallback to `Origin`/`Referer` checks; reject state-changing requests whose origin is not trusted (D5, D3).
7. Never change state on GET (D5).
8. SameSite: `Strict` never sends the cookie on cross-site requests; `Lax` sends it only on top-level navigations with safe methods (not on cross-site POST, `fetch()`, `<img>`, iframes); `None` sends it everywhere and must be `Secure` (D4, D5). SameSite is defence in depth, not a replacement for a real CSRF defence (D5, D3).
9. Default when SameSite is missing: "Some browsers use Lax as the default value" (D4); Chrome treats such cookies as Lax since Chrome 80; Firefox (behind a flag) and Safari do not (D7). So: set SameSite explicitly.
10. XSS defeats all CSRF mitigations (D5).
11. Non-simple requests (JSON content type, custom headers) cannot be sent cross-origin unless CORS allows them, so a site that only makes non-simple state-changing requests from `fetch()` is protected (D3). A custom request header is a recommended defence for API-driven sites; it relies on the CORS preflight (D5).
12. Bearer tokens in a header: the browser attaches cookies by itself but never an `Authorization` header, a form cannot set headers, and `Authorization` is not a CORS-safelisted header, so a cross-origin script needs a preflight the API refuses (D1 safelist; D3 condition "uses only cookies"). So header-token APIs are not open to classic CSRF; their risk is XSS stealing the token (lesson 11, 14).
13. Django in practice: `{% csrf_token %}` in POST forms; for AJAX, read the `csrftoken` cookie and send it in the `X-CSRFToken` header (D10).

CORS
14. CORS is an HTTP-header based mechanism that lets a server say which other origins a browser should let read its responses; browsers restrict cross-origin requests made from scripts (`fetch`, XHR) (D1). OWASP: CORS lets a server tell the browser which origins may read its responses to JavaScript calls (D6).
15. CORS sets response headers; it does not block requests: browsers only let JavaScript from the allowed origin read responses, and the server still responds to all requests (D9). So CORS is not server-side protection: non-browser clients (curl, scripts, other servers) are not affected (follows from D1, D9).
16. Simple request: GET, HEAD or POST; only CORS-safelisted headers (Accept, Accept-Language, Content-Language, Content-Type, Range); Content-Type only `application/x-www-form-urlencoded`, `multipart/form-data` or `text/plain` (D1). For a simple request that fails CORS, the request is sent but the response is withheld from the script (D1).
17. Other requests are preflighted: the browser first sends `OPTIONS` with `Access-Control-Request-Method` and `Access-Control-Request-Headers`; the server answers with `Access-Control-Allow-Origin`, `-Allow-Methods`, `-Allow-Headers`, and `Access-Control-Max-Age` (how long the preflight may be cached); only then is the real request sent (D1). Triggers include methods other than GET/HEAD/POST, headers such as Authorization, and JSON bodies (D1, Q2).
18. Credentials: browsers do not send cookies cross-origin by default; use `credentials: "include"` (fetch); the response must carry `Access-Control-Allow-Credentials: true`; with credentials the server must not use `*` for Allow-Origin, Allow-Headers, Allow-Methods or Expose-Headers (D1).
19. When the server echoes one origin from an allowlist, add `Vary: Origin` (D1). CORS error details are not visible to JavaScript; look in the browser console (D1).
20. FastAPI: `app.add_middleware(CORSMiddleware, allow_origins=[...], allow_credentials=True, allow_methods=[...], allow_headers=[...])`; defaults `allow_methods=['GET']`, `allow_headers=[]`, `allow_credentials=False`, `max_age=600`; none of origins, methods, headers may be `['*']` with `allow_credentials=True`; the middleware answers preflight OPTIONS itself with 200 or 400 (D8).
21. Express `cors` defaults to origin `*` and methods GET, HEAD, PUT, PATCH, POST, DELETE, answering preflights with 204 (D9).
22. Don't send CORS headers if the API is not called cross-origin from a browser; if it is, allow only the origins that need it (D6). Do not allow the `null` origin (Q2).

## 4. Practical notes (real projects)

- Typical split: frontend `https://app.shop.in` (React/Next) calls `https://api.shop.in` (FastAPI). Different hosts = different origins, so the API needs CORS for exactly that origin; local dev adds `http://localhost:3000` from config, never `*` with cookies in production.
- Keep the allowlist in config (env var), not hard-coded, so staging and prod differ.
- Cookie-session web apps (Django, Rails, Express sessions): turn on the framework's CSRF middleware, set the session cookie `HttpOnly; Secure; SameSite=Lax`, use POST/PUT/DELETE for changes.
- SPA + API with a Bearer token in memory: no CSRF token needed for the API; strict CORS allowlist; protect against XSS.
- Debugging: a "CORS error" in the console with the request visible in the server log means the server answered but without the right header; fix the server config, not the frontend.

## 5. Skip / one line

- Fetch Metadata headers in depth (`Sec-Fetch-Mode`, `Sec-Fetch-Dest`): one mention of checking Origin / `Sec-Fetch-Site`.
- Signed double-submit cookie internals (HMAC construction), login CSRF, `__Host-` cookie prefixes: skip.
- `Access-Control-Expose-Headers`, `Access-Control-Max-Age` browser caps, private network access: skip (Max-Age gets one line).
- Clickjacking / X-Frame-Options, JSONP, `postMessage`: skip.
- CORS proxies and disabling CORS in the browser for dev: skip.
