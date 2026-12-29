/* Question bank: Lesson 10. "verified" = the question appears on the interview lists named in src (counted in notes/research/R2-auth-security-ops.md). */
BK.bank('authn-vs-authz', {
  intro: 'Ranked from 23 backend, API, security and DevOps interview lists (roadmap.sh, Unstop, hackajob, Final Round AI, HubSpot, Turing, DataCamp, FullStack.Cafe and others). The first section holds the questions that appear on real lists.',
  sections: [
    { title: 'A. Most asked', note: 'Seen on real interview lists. Learn these answers well.', qs: [
      { type: 'w', tag: 'verified', pri: 'must', step: 1, src: 'Unstop; hackajob; Final Round AI; HubSpot; Turing REST; GfG Node.js; FullStack.Cafe security (7 of 23 lists)',
        q: 'What is the difference between authentication and authorization?', a: 'Authentication checks who the caller is (password, token, OTP). Authorization checks what that known caller is allowed to do (roles, ownership rules). Authentication always comes first: you cannot check the permissions of someone you do not know.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 2, src: 'Unstop; hackajob; Final Round AI; HubSpot; Turing REST; GfG Node.js; FullStack.Cafe security (7 of 23 lists)',
        q: 'How would you implement authentication and authorization in a backend?', a: 'Login checks the password against a salted, slow hash and issues a session or token. Middleware validates that session or token on every request (fail: 401). Then each endpoint checks permissions, usually with roles (RBAC), plus ownership of the object (fail: 403). All checks run on the server.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 3, src: 'hackajob; FullStack.Cafe security; Devinterview.io security (3 of 23 lists)',
        q: 'How should a backend store user passwords?', a: 'As a salted, deliberately slow hash: Argon2id first, or bcrypt (OWASP). Never plain text and never encrypted. At login, hash the typed password with the stored salt and compare. Libraries create and store the salt for you.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 3, src: 'hackajob; FullStack.Cafe security; Devinterview.io security (3 of 23 lists)',
        q: 'What is the difference between hashing and encryption? Which one is used for passwords?', a: 'Encryption is two-way: anyone with the key can get the original back. Hashing is one-way: there is no key to undo it. Passwords are hashed, because the server only needs to check a match, never to read the password.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 3, src: 'hackajob; FullStack.Cafe security; Devinterview.io security (3 of 23 lists)',
        q: 'What is a salt and why is it needed?', a: 'A random value stored per user and mixed into the password before hashing. Two users with the same password then get different hashes, so an attacker cannot crack many accounts at once or use precomputed tables of common hashes.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 5, src: 'DataCamp REST (1 of 23 lists)',
        q: 'What is the difference between 401 and 403?', a: '401 Unauthorized: the server does not know who you are (missing, invalid or expired token); logging in again can fix it. 403 Forbidden: the server knows who you are, but you lack the permission; logging in again makes no difference.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 6, src: 'HubSpot; FullStack.Cafe security; Devinterview.io security (3 of 23 lists)',
        q: 'What is the OWASP Top 10? Name a few entries.', a: 'A list of the most critical web application security risks. The 2025 edition starts with A01 Broken Access Control, A02 Security Misconfiguration, A03 Software Supply Chain Failures, A04 Cryptographic Failures and A05 Injection. Many lists still quote the 2021 edition.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 2, src: 'Back-End-Developer-Interview-Questions, GitHub (1 of 23 lists)',
        q: 'What is two-factor or multi-factor authentication (MFA)?', a: 'Login asks for a second, different proof besides the password, such as an OTP on your phone. A stolen password alone is then not enough to get in.' },
    ]},
    { title: 'B. Concepts', qs: [
      { type: 'w', tag: 'core', step: 4, q: 'What is RBAC (role-based access control)?', a: 'Each user gets a role (customer, support, admin) and each role gets a list of permissions. An endpoint checks that the caller\'s role includes the permission it needs. Adding a staff member means assigning a role, not writing new rules.' },
      { type: 'w', tag: 'core', step: 3, q: 'Why use a slow hash like Argon2id or bcrypt instead of SHA-256?', a: 'SHA-256 is built to be fast, so an attacker with a leaked table can try a huge number of guesses per second. A password hash is deliberately slow and costly, so each guess takes time and cracking becomes impractical.' },
      { type: 'w', tag: 'core', step: 2, q: 'What does the server give the user after a successful login, and why?', a: 'A session (a cookie with a session id) or a token. The client sends it with every later request, so the password is sent only once, at login.' },
      { type: 'w', tag: 'core', step: 6, q: 'Why is hiding a button in the frontend not access control?', a: 'Anyone can call the API directly with curl or a changed URL. Only a check on the server, on every request, actually stops them.' },
    ]},
    { title: 'C. Scenarios', qs: [
      { type: 'w', tag: 'new', step: 6, q: 'A logged-in customer changes /orders/42 to /orders/43 in the URL and sees another user\'s order. What went wrong, and how do you fix it?', a: 'Broken access control: the handler checked that the user is logged in but not that the order is theirs. Load the order and compare its owner with the caller; if they differ, return 403 (or 404 to hide that it exists).' },
      { type: 'w', tag: 'new', step: 5, q: 'A request arrives with an expired token. Which status code do you return?', a: '401 Unauthorized: the server cannot confirm who the caller is. The client should refresh the token or log in again.' },
      { type: 'w', tag: 'new', step: 4, q: 'Support staff must refund orders but not delete users. How do you model this?', a: 'With RBAC: a support role that has the refund permission but not the manage-users permission. The refund endpoint requires refund; the delete-user endpoint requires manage-users.' },
    ]},
    { title: 'D. MCQ and true/false', qs: [
      { type: 'mcq', tag: 'mcq', step: 5, q: 'A logged-in customer calls an admin-only endpoint. The correct status code is:', opts: ['400', '401', '403', '500'], ans: 2, a: 'The server knows who the caller is, but the role lacks the permission: 403 Forbidden.' },
      { type: 'mcq', tag: 'mcq', step: 3, q: 'Which is the best way to store passwords?', opts: ['AES encryption', 'SHA-256 hash', 'Argon2id with a salt', 'Base64 encoding'], ans: 2, a: 'Argon2id is a slow, salted password hash. Encryption can be undone, SHA-256 is too fast, and Base64 is only an encoding.' },
      { type: 'mcq', tag: 'mcq', step: 1, q: 'Which question does authorization answer?', opts: ['Who are you?', 'What are you allowed to do?', 'Is the connection encrypted?', 'Is the server up?'], ans: 1, a: 'Authorization decides what an already-identified caller may do.' },
      { type: 'tf', tag: 'new', step: 3, q: 'Encrypting passwords with a strong key is as safe as hashing them.', ans: false, a: 'Whoever gets the key gets every password back. A hash has no key to undo it.' },
      { type: 'tf', tag: 'new', step: 3, q: 'With a salt, two users who choose the same password get different stored hashes.', ans: true, a: 'Each user has a different random salt, so the hash inputs differ.' },
      { type: 'tf', tag: 'new', step: 5, q: '403 Forbidden means the user should log in again.', ans: false, a: 'That is 401. With 403 the server already knows who you are; logging in again changes nothing.' },
    ]},
  ],
});
