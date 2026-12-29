/* Question bank: Lesson 12. "verified" = the question appears on the interview lists named in src (counted in notes/research/R2-auth-security-ops.md). */
BK.bank('jwt-access-refresh', {
  intro: 'Ranked from 23 backend, API and auth interview lists (Unstop, Turing, DataCamp, ClimbTheLadder, JavaInUse, Second Talent, Java Guides and others). The first section holds the questions that appear on real lists.',
  sections: [
    { title: 'A. Most asked', note: 'Seen on real interview lists. Learn these answers well.', qs: [
      { type: 'w', tag: 'verified', pri: 'must', step: 1, src: 'Unstop; Turing REST; DataCamp REST; ClimbTheLadder JWT; JavaInUse JWT; Second Talent JWT (6 of 23 lists)',
        q: 'What is a JWT and how does it work?', a: 'A JSON Web Token is a compact, signed token that carries claims about a user. After login the auth server issues it; the client sends it as `Authorization: Bearer <jwt>`; each API verifies the signature and expiry and then trusts the claims, with no database lookup.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 1, src: 'Unstop; Turing REST; DataCamp REST; ClimbTheLadder JWT; JavaInUse JWT; Second Talent JWT (6 of 23 lists)',
        q: 'What are the three parts of a JWT?', a: 'Header (the algorithm and type), payload (the claims, such as sub, role, exp) and signature (made from the header and payload with a key). Each is Base64Url-encoded and they are joined by dots: header.payload.signature.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 6, src: 'ClimbTheLadder JWT; JavaInUse JWT; Second Talent JWT; Java Guides OAuth; ClimbTheLadder OAuth (5 of 23 lists)',
        q: 'What is a refresh token and why do we need one?', a: 'A long-lived token, stored safely and sent only to the auth server, used to get new short-lived access tokens. It lets access tokens expire in minutes (limiting the damage of a theft) without making the user log in again every few minutes.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 5, src: 'ClimbTheLadder JWT; JavaInUse JWT; Second Talent JWT; Java Guides OAuth; ClimbTheLadder OAuth (5 of 23 lists)',
        q: 'How do you revoke or invalidate a JWT?', a: 'You cannot delete a JWT, because the server keeps no list of them. So keep access tokens short-lived, revoke the refresh token (on logout or theft), and, only if a token must die at once, check a denylist of revoked token ids (jti) in a fast store like Redis.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 5, src: 'ClimbTheLadder JWT; JavaInUse JWT; Second Talent JWT; Java Guides OAuth; ClimbTheLadder OAuth (5 of 23 lists)',
        q: 'How long should an access token live, and what happens when it expires?', a: 'Minutes (for example 15). When it expires the API returns 401, and the client silently calls /refresh with its refresh token to get a new access token, then retries the request.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 3, src: 'DataCamp REST; ClimbTheLadder JWT; Second Talent JWT (3 of 23 lists)',
        q: 'What is the difference between HS256 and RS256?', a: 'HS256 uses one shared secret to both sign and verify, so every verifier could also forge tokens. RS256 signs with a private key held only by the auth server and verifies with a public key anyone can have, which suits many services.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 4, src: 'DataCamp REST; ClimbTheLadder JWT; Second Talent JWT (3 of 23 lists)',
        q: 'What must a server check when it validates a JWT?', a: 'The signature, using only the algorithm it expects; then exp (not expired), iss (issued by our auth server) and aud (meant for this API). Use a standard library, and return 401 if any check fails.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 4, src: 'DataCamp REST; ClimbTheLadder JWT; Second Talent JWT (3 of 23 lists)',
        q: 'What is the "alg: none" attack and how do you prevent it?', a: 'An attacker sends a token whose header says alg: none and drops the signature. A server that picks the algorithm from the header would accept it unsigned. Prevent it by passing the allowed algorithms explicitly (for example only RS256) when verifying.' },
    ]},
    { title: 'B. Concepts', qs: [
      { type: 'w', tag: 'core', step: 2, q: 'Is a JWT encrypted? Can you put sensitive data in it?', a: 'No. A normal JWT is only signed; the payload is Base64Url, which anyone can decode. Put only non-secret claims in it, such as the user id, role and expiry.' },
      { type: 'w', tag: 'core', step: 1, q: 'What are claims? Name a few standard ones.', a: 'Claims are the facts in the payload. Standard ones: sub (subject, the user id), exp (expiry time), iss (issuer), aud (audience), iat (issued at), jti (a unique token id). Apps add their own, such as role.' },
      { type: 'w', tag: 'core', step: 6, q: 'What is refresh token rotation?', a: 'Each call to /refresh returns a new refresh token and invalidates the old one. If an old refresh token is used again, someone stole it, so the server revokes the whole family and forces a new login.' },
      { type: 'w', tag: 'core', step: 4, q: 'Why is a JWT called self-contained?', a: 'It carries everything the API needs (who the user is, the role, the expiry) plus a signature to prove it, so the API can trust it without a database or session lookup.' },
    ]},
    { title: 'C. Scenarios', qs: [
      { type: 'w', tag: 'new', step: 2, q: 'A user decodes their JWT, changes "role" from customer to admin and sends it. What happens?', a: 'The signature was made over the original payload, so it no longer matches. The API rejects the token with 401. Reading is easy; changing is not.' },
      { type: 'w', tag: 'new', step: 3, q: 'Ten microservices must verify tokens. HS256 or RS256?', a: 'RS256. Only the auth server holds the private key; the ten services get the public key. With HS256 all ten would hold the signing secret, and a leak in any of them lets an attacker mint tokens.' },
      { type: 'w', tag: 'new', step: 5, q: 'A user logs out, but their access token stays valid for 10 more minutes. Is that a problem, and what can you do?', a: 'Usually acceptable because the window is short. Revoke the refresh token at logout so no new access tokens are issued. If even minutes are too long (for example an admin account), add a jti denylist check.' },
    ]},
    { title: 'D. MCQ and true/false', qs: [
      { type: 'mcq', tag: 'mcq', step: 2, q: 'Which part of a JWT makes it tamper-proof?', opts: ['The header', 'The payload', 'The signature', 'The Base64Url encoding'], ans: 2, a: 'The signature covers the header and payload; any change breaks it.' },
      { type: 'mcq', tag: 'mcq', step: 1, q: 'Which claim says when a token stops being valid?', opts: ['sub', 'iss', 'exp', 'aud'], ans: 2, a: 'exp is the expiry time. sub is the user, iss the issuer, aud the intended audience.' },
      { type: 'tf', tag: 'new', step: 2, q: 'Base64Url encoding hides the payload from anyone without the key.', ans: false, a: 'It is an encoding, not encryption. Anyone can decode it.' },
      { type: 'tf', tag: 'new', step: 3, q: 'With RS256, the services that verify tokens need the private key.', ans: false, a: 'They need only the public key. The private key stays on the auth server.' },
      { type: 'tf', tag: 'new', step: 5, q: 'A stolen JWT stops working the moment the user logs out.', ans: false, a: 'It works until exp unless you keep a denylist. That is why access tokens are short-lived.' },
    ]},
  ],
});
