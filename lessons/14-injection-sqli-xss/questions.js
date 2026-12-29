/* Question bank: Lesson 14. "verified" = the question appears on the interview lists named in src (counted in notes/research/R2-auth-security-ops.md). */
BK.bank('injection-sqli-xss', {
  intro: 'Ranked from 23 backend, API and security interview lists (roadmap.sh, Unstop, hackajob, CoderPad, HubSpot, FullStack.Cafe, Devinterview.io and others). The first section holds the questions that appear on real lists.',
  sections: [
    { title: 'A. Most asked', note: 'Seen on real interview lists. Learn these answers well.', qs: [
      { type: 'w', tag: 'verified', pri: 'must', step: 2, src: 'roadmap.sh backend; Unstop; hackajob; CoderPad; Back-End-Developer-Interview-Questions; FullStack.Cafe security; Devinterview.io security (7 of 23 lists)',
        q: 'What is SQL injection?', a: 'An attack where user input is pasted into an SQL query, so the input changes the query itself. For example, typing `\' OR \'1\'=\'1` as an email makes the WHERE clause always true and returns every row. Worse inputs can change or delete data.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 3, src: 'roadmap.sh backend; Unstop; hackajob; CoderPad; Back-End-Developer-Interview-Questions; FullStack.Cafe security; Devinterview.io security (7 of 23 lists)',
        q: 'How do you prevent SQL injection?', a: 'Use parameterised queries (prepared statements) or an ORM, so the SQL text is fixed and the input is sent separately as a value; never build SQL by string concatenation. Give the app\'s database user least privilege, and validate input as an extra layer.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 4, src: 'Back-End-Developer-Interview-Questions; FullStack.Cafe security; Devinterview.io security (3 of 23 lists)',
        q: 'What is XSS, and what are its types?', a: 'Cross-site scripting: an attacker gets their script to run in other users\' browsers on your site. Stored XSS is saved on the server (a review, a profile) and served to visitors; reflected XSS is echoed back from the URL in the response; DOM-based XSS happens when the page\'s own JavaScript writes untrusted input into the page.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 5, src: 'Back-End-Developer-Interview-Questions; FullStack.Cafe security; Devinterview.io security (3 of 23 lists)',
        q: 'How do you prevent XSS?', a: 'Escape output for HTML (auto-escaping templates like Jinja2, or React), never insert raw user HTML; add a Content-Security-Policy that blocks injected scripts; keep session cookies HttpOnly so a script cannot read them; validate input too.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 6, src: 'HubSpot; FullStack.Cafe security; Devinterview.io security (3 of 23 lists)',
        q: 'Which common web vulnerabilities should a backend developer know?', a: 'The OWASP Top 10. In the 2025 edition: A01 Broken Access Control, A02 Security Misconfiguration, A03 Software Supply Chain Failures, A04 Cryptographic Failures, A05 Injection (SQL injection, XSS), then insecure design, authentication failures, integrity failures, logging and alerting failures, and mishandling of exceptional conditions.' },
    ]},
    { title: 'B. Concepts', qs: [
      { type: 'w', tag: 'core', step: 3, q: 'Why does a parameterised query stop SQL injection?', a: 'The query text and the values travel separately. The database parses the SQL first, with placeholders, and then binds the input only as a value, so it can never become SQL code.' },
      { type: 'w', tag: 'core', step: 3, q: 'Do ORMs prevent SQL injection?', a: 'Yes for normal ORM queries, because they use parameters. Not if you build raw SQL strings with user input inside the ORM (for example an f-string passed to a raw query).' },
      { type: 'w', tag: 'core', step: 6, q: 'Why do you need both input validation and output encoding?', a: 'Validation rejects bad shapes early (wrong type, too long). But valid data can still be dangerous in a given place: a valid review can contain a `<`. Encoding for the destination (SQL parameters, HTML escaping) makes it safe where it lands.' },
      { type: 'w', tag: 'core', step: 5, q: 'What is a Content-Security-Policy?', a: 'A response header that tells the browser which sources of scripts (and other content) the page may use. A policy like `script-src \'self\'` blocks inline and third-party scripts, so an injected script does not run.' },
      { type: 'w', tag: 'core', step: 3, q: 'What does least privilege mean for the app\'s database user?', a: 'It gets only the rights the app needs, for example read and write on its own tables, but no DROP, no admin rights and no access to other databases. A bug or injection then does far less damage.' },
    ]},
    { title: 'C. Scenarios', qs: [
      { type: 'w', tag: 'new', step: 3, q: 'A search endpoint builds SQL with an f-string. A tester types a quote and OR 1=1 and sees every product. How do you fix it?', a: 'Rewrite it as a parameterised query (or use the ORM\'s query builder), passing the search text as a value. Add a test with malicious input, and check the DB user has least privilege.' },
      { type: 'w', tag: 'new', step: 4, q: 'Users report pop-ups appearing on the product reviews page. What happened, and how do you fix it?', a: 'Stored XSS: someone saved a review with a script, and the page renders it as raw HTML. Escape review text on output (auto-escaping templates), remove the stored payloads, and add a Content-Security-Policy.' },
      { type: 'w', tag: 'new', step: 5, q: 'Your single-page app keeps its JWT in localStorage, and an XSS bug is found. What is the damage, and what would have limited it?', a: 'The script can read the token and send it away, so the attacker can act as the user until it expires. An HttpOnly cookie (script cannot read it), a CSP, and short-lived tokens would have limited it.' },
    ]},
    { title: 'D. MCQ and true/false', qs: [
      { type: 'mcq', tag: 'mcq', step: 3, q: 'Which one actually stops SQL injection?', opts: ['Escaping quotes by hand', 'Parameterised queries', 'Using HTTPS', 'Hiding error messages'], ans: 1, a: 'Parameters keep input out of the SQL text. Hand escaping is easy to get wrong; HTTPS and hidden errors do not change the query.' },
      { type: 'mcq', tag: 'mcq', step: 4, q: 'In stored XSS, the malicious script is:', opts: ['only in the URL', 'saved on the server and served to visitors', 'inside the database driver', 'in the TLS certificate'], ans: 1, a: 'It is stored (for example in a review) and sent to everyone who views the page.' },
      { type: 'mcq', tag: 'mcq', step: 5, q: 'Which response header limits which scripts a page may run?', opts: ['CORS headers', 'Content-Security-Policy', 'Cache-Control', 'Content-Type'], ans: 1, a: 'CSP lists the allowed script sources.' },
      { type: 'tf', tag: 'new', step: 6, q: 'Input validation alone fully prevents XSS.', ans: false, a: 'Valid text can still contain HTML characters. Output escaping is the main defence.' },
      { type: 'tf', tag: 'new', step: 5, q: 'HttpOnly cookies stop XSS scripts from running.', ans: false, a: 'The script still runs; it just cannot read that cookie. It can still act on the page as the user.' },
      { type: 'tf', tag: 'new', step: 1, q: 'Request headers are safe to trust because the browser sets them.', ans: false, a: 'An attacker can send any header with curl or a script. All input is untrusted.' },
    ]},
  ],
});
