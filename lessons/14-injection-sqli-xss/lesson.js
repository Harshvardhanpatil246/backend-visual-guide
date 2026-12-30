/* Lesson 14: Injection Attacks: SQL Injection and XSS (research: notes/research/R2-auth-security-ops.md, lesson L5) */
(() => {
  const nb = a => a.map(s => s.replace(/ /g, '\u00a0'));   // keep spaces in card lines
  const BASE = {
    attacker: { type: 'laptop', pos: [-285, -45], label: 'Attacker', color: 'red', top: 'evil input' },
    api: { type: 'server', pos: [-25, 40], label: 'API server' },
    db: { type: 'db', pos: [215, 40], label: 'Database' },
  };
  const LINKS = { w1: { from: 'attacker', to: 'api' }, w2: { from: 'api', to: 'db', label: 'SQL' } };
  const XSS = {
    priya: { type: 'laptop', pos: [-285, 150], label: 'Priya', sub: 'a normal visitor', top: 'shop.in' },
    evil: { type: 'cloud', pos: [225, 195], top: 'evil.com', w: 120 },
  };

  BK.lesson({
    id: 'injection-sqli-xss',
    summary: 'Untrusted input becomes code when you glue it into a query or a page. SQL injection, cross-site scripting, and the fixes: parameters, escaping, validation.',
    minutes: 9,
    pronounce: { SQLi: 'sequel I', Pydantic: 'pie dantic', SQLAlchemy: 'sequel alchemy', Jinja2: 'jinja 2', CSP: 'C S P', OWASP: 'oh wasp', localStorage: 'local storage', HttpOnly: 'H T T P only' },
    goals: [
      { text: 'Why all input is untrusted', step: 1 },
      { text: 'How SQL injection works', step: 2 },
      { text: 'Parameterised queries and least privilege', step: 3 },
      { text: 'XSS: stored, reflected, DOM', step: 4 },
      { text: 'Escaping output, CSP, HttpOnly', step: 5 },
      { text: 'Validate input, encode output; OWASP Top 10', step: 6 },
    ],
    steps: [
      {
        short: 'Untrusted input', kind: 'concept', title: 'Input becomes code',
        body: [
          'Everything a client sends is **untrusted**: the body, the query string, the headers, even cookies. An attacker controls all of it.',
          '**Injection** happens when the backend glues that input into something that gets executed, such as an SQL query or an HTML page. The input stops being data and becomes code. Injection is A05 in the OWASP Top 10 (2025 edition).',
        ],
        blocks: [{ type: 'callout', tone: 'insight', text: 'The fix for every injection is the same idea: keep code and data apart, so input is only ever treated as data.' }],
        scene: { ents: { ...BASE,
            u: { type: 'tag', of: 'api', text: 'all of it is untrusted', tone: 'bad', dy: -40 } },
          links: LINKS,
          flows: [{ path: ['attacker', 'api'], kind: 'fail', count: 3, gap: 0.6, labels: ['body', 'query string', 'headers'], every: 5 },
            { path: ['api', 'db'], kind: 'sql', label: 'query', back: { kind: 'data', label: 'rows' }, delay: 2.2, every: 5 }] },
      },
      {
        short: 'SQL injection', kind: 'problem', title: 'SQL injection: the input rewrites the query',
        body: [
          'The login code builds SQL by pasting the email into the query text. The attacker types `\' OR \'1\'=\'1` as the email.',
          'The quote closes the string, and `\'1\'=\'1\'` is always true. The database runs the attacker\'s logic and returns every row. Worse inputs can change or delete data.',
        ],
        say: 'SQL injection: the input rewrites the query. The login code builds SQL by pasting the email into the query text. The attacker types a quote, then OR one equals one, as the email. The quote closes the string, and one equals one is always true. The database runs the attacker\'s logic and returns every row. Worse inputs can change or delete data.',
        blocks: [{ type: 'code', lang: 'python', lines: ['# NEVER: input pasted into SQL text', 'q = ("SELECT * FROM users "', '     f"WHERE email = \'{email}\'")', 'db.execute(q)'] }],
        scene: { ents: { u: null, api: { state: 'hl' }, db: { state: 'bad' },
            qry: { type: 'card', pos: [-15, -110], title: 'The query that runs', icon: 'warn', color: 'red', lines: nb(['SELECT * FROM users', "WHERE email = ''", "   OR '1'='1'"]) },
            rows: { type: 'card', pos: [250, -80], title: 'Returned', icon: 'list', color: 'red', lines: nb(['asha@…   hash…', 'rahul@…  hash…', 'priya@…  hash…', '…every row']) } },
          flows: [{ path: ['attacker', 'api'], kind: 'fail', label: "' OR '1'='1", every: 7 },
            { path: ['api', 'db'], kind: 'sql', label: 'injected SQL', back: { kind: 'data', label: 'ALL rows' }, delay: 1.4, every: 7 },
            { path: ['api', 'attacker'], kind: 'data', label: 'every user', delay: 4, every: 7 }] },
      },
      {
        short: 'Fix: parameters', kind: 'how', title: 'Fix: parameterised queries',
        body: [
          'Use **parameterised queries**, also called prepared statements. The SQL text is fixed, with a placeholder, and the input is sent separately as a value. The database never reads it as code, so the attack is just an odd email that matches nobody.',
          'ORMs such as SQLAlchemy do this for you. Also give the app\'s database user only the rights it needs, **least privilege**, so even a bug cannot drop tables.',
        ],
        blocks: [{ type: 'code', lang: 'python', lines: ['cur.execute(', '    "SELECT * FROM users"', '    " WHERE email = %s",', '    (email,))   # value sent apart'] }],
        scene: { ents: { api: { state: 'hl' }, db: { state: 'good' },
            qry: { title: 'Query + separate value', icon: 'check', color: 'green', lines: nb(['SELECT * FROM users', 'WHERE email = %s', "value: \"' OR '1'='1\""]) },
            rows: { title: 'Returned', icon: 'check', color: 'green', lines: ['0 rows'] },
            lp: { type: 'tag', of: 'db', text: 'app user: no DROP rights', tone: 'good', dx: 0, dy: 150 } },
          flows: [{ path: ['attacker', 'api'], kind: 'fail', label: "' OR '1'='1", every: 7 },
            { path: ['api', 'db'], kind: 'sql', label: 'query + value', back: { kind: 'ok', label: '0 rows' }, delay: 1.4, every: 7 },
            { path: ['api', 'attacker'], kind: 'fail', label: '401', delay: 4, every: 7 }] },
      },
      {
        short: 'XSS', kind: 'problem', title: 'Cross-site scripting: code in the page',
        body: [
          '**XSS** is injection into a web page. In **stored XSS**, the attacker posts a review that contains a `<script>` tag. The backend saves it, and later serves it as is to every visitor.',
          'Priya opens the page, and her browser runs the script as if the site wrote it. It can read tokens in localStorage, act as Priya, or send her data to the attacker.',
        ],
        blocks: [{ type: 'table', head: ['Type', 'Where the script comes from'], rows: [['Stored', 'saved on the server, served to everyone'], ['Reflected', 'the URL, echoed back in the response'], ['DOM-based', 'the page\'s own JavaScript writes input into the page']] }],
        scene: { ents: { ...XSS, qry: null, rows: null, lp: null, priya: { ...XSS.priya, state: 'bad' },
            rev: { type: 'card', pos: [-15, -110], title: 'Saved review', icon: 'warn', color: 'red', lines: nb(['Great biryani!', '<script>steal()</script>']) } },
          links: { w3: { from: 'priya', to: 'api' }, w4: { from: 'priya', to: 'evil', dashed: true } },
          flows: [{ path: ['attacker', 'api', 'db'], kind: 'fail', label: 'review + <script>', every: 9 },
            { path: ['priya', 'api', 'db'], kind: 'req', label: 'GET /reviews', back: { kind: 'fail', label: 'page + script' }, delay: 2.8, every: 9 },
            { path: ['priya', 'evil'], kind: 'fail', label: 'Priya\'s token', delay: 6.8, every: 9 }] },
      },
      {
        short: 'Fix: escape output', kind: 'how', title: 'Fix: escape output, then add layers',
        body: [
          '**Escape output**: turn `<` into `&lt;` and so on before user text goes into HTML, so the browser shows the text instead of running it. Template engines like Jinja2, and React, do this by default.',
          'Then add layers. A **Content-Security-Policy** header tells the browser which scripts may run, blocking injected ones. HttpOnly cookies mean a script that slips through still cannot read the session.',
        ],
        blocks: [{ type: 'code', lang: 'http', lines: ['# escaped: the browser shows text', '&lt;script&gt;steal()&lt;/script&gt;', '', '# response header', 'Content-Security-Policy:', '  script-src \'self\''] }],
        scene: { ents: { priya: { ...XSS.priya }, db: { state: null },
            rev: { title: 'Served as text', icon: 'check', color: 'green', lines: nb(['Great biryani!', '&lt;script&gt;steal()…']) },
            csp: { type: 'tag', of: 'priya', text: 'CSP: only our scripts run', tone: 'good', dx: 90, dy: -30 } },
          flows: [{ path: ['priya', 'api', 'db'], kind: 'req', label: 'GET /reviews', back: { kind: 'ok', label: 'escaped page' }, every: 8 },
            { path: ['priya', 'evil'], kind: 'fail', label: 'token?', drop: true, delay: 4.2, every: 8 }] },
      },
      {
        short: 'The rule', kind: 'how', title: 'Validate input, encode output',
        body: [
          'One rule covers both attacks. **Validate input**: check each field against a schema (type, length, format) and reject the rest with 422. FastAPI does this with Pydantic models.',
          'Then **encode output** for wherever the data goes: parameters for SQL, escaping for HTML. Validation alone is not enough, because a valid review can still contain a `<`.',
        ],
        blocks: [
          { type: 'code', lang: 'python', lines: ['class ReviewIn(BaseModel):', '    rating: int = Field(ge=1, le=5)', '    text: str = Field(max_length=500)'] },
          { type: 'callout', tone: 'interview', title: 'OWASP Top 10 (2025), first five', text: 'A01 Broken Access Control (lesson 10), A02 Security Misconfiguration, A03 Software Supply Chain Failures, A04 Cryptographic Failures, **A05 Injection**. Many lists still quote 2021, where Injection was A03.' },
        ],
        scene: { ents: { csp: null, rev: null, evil: null, priya: { state: 'dim' },
            gate: { type: 'box', pos: [-160, -5], size: [24, 70, 44], color: 'purple', icon: 'filter', label: 'Validate', sub: 'schema check' },
            enc: { type: 'tag', of: 'db', text: 'encode: SQL parameters', tone: 'good', dx: 0, dy: -40 } },
          links: { w1: { from: 'attacker', to: 'gate' }, w5: { from: 'gate', to: 'api' } },
          flows: [{ path: ['attacker', 'gate'], kind: 'fail', label: 'rating: 99', drop: true, every: 7 },
            { path: ['gate', 'attacker'], kind: 'fail', label: '422', delay: 1.4, every: 7 },
            { path: ['attacker', 'gate', 'api', 'db'], kind: 'req', label: 'valid review', back: { kind: 'ok', label: '201' }, delay: 3, every: 7 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['SQL injection is one of the most asked security questions. Show the attack in one line, then the fix.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'Injection is when untrusted input is pasted into something that gets executed, such as SQL or HTML, so the input runs as code. SQL injection attacks the database; XSS attacks other users\' browsers.' },
          { type: 'say', title: '30-second answer', text: 'All input is untrusted. Against SQL injection I never build SQL by string concatenation: I use parameterised queries or an ORM, so input is always data, and the app\'s database user has least privilege. Against XSS I escape output with an auto-escaping template engine or React, add a Content-Security-Policy, and keep tokens in HttpOnly cookies. On top, I validate every input against a schema, like a Pydantic model. Injection is A05 in the OWASP Top 10, 2025.' },
          { type: 'qa', items: [
            { q: 'How do you prevent SQL injection?', a: 'Parameterised queries (or an ORM), never string-built SQL; least-privilege DB user; input validation as an extra layer.' },
            { q: 'What are the types of XSS?', a: 'Stored (saved on the server), reflected (echoed from the URL), DOM-based (the page\'s own JS writes input into the page).' },
            { q: 'Does an ORM make you safe?', a: 'Mostly, but not if you build raw SQL strings with user input inside the ORM.' }] },
        ],
        scene: { ents: { enc: null, gate: { state: 'hl' }, api: { state: 'hl' }, db: { state: 'hl' } },
          flows: [{ path: ['attacker', 'gate', 'api', 'db'], kind: 'req', label: 'input as data', back: { kind: 'ok', label: 'safe result' }, every: 7 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['Keep code and data apart, everywhere input goes. Next: two attacks that abuse the browser itself, CSRF, and the CORS rules.'],
        blocks: [{ type: 'checklist', items: [
          'All input is untrusted: body, query, headers, cookies.',
          'SQL injection: never paste input into SQL. Use parameterised queries or an ORM, plus a least-privilege DB user.',
          'XSS: stored, reflected, DOM. Escape output (Jinja2, React), add CSP, use HttpOnly cookies.',
          'Validate input against a schema (Pydantic, 422) and encode output for its destination.',
          'OWASP Top 10 2025: A01 Broken Access Control, A05 Injection.'] }],
        scene: { ents: { gate: { state: 'hl' }, db: { state: 'good' } },
          flows: [{ path: ['attacker', 'gate', 'api', 'db'], kind: 'req', label: 'input as data', back: { kind: 'ok', label: 'safe result' }, every: 7 }] },
      },
    ],
  });
})();
