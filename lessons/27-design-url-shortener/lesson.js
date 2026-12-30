/* Lesson 27: Design Walk-Through: a URL Shortener (research: notes/research/lessons/27-design-url-shortener.md; R3 L11) */
(() => {
  // browser -> shortener API -> database; the long-URL site the browser is sent to
  const BASE = {
    user: { type: 'laptop', pos: [-330, 20], label: 'Browser' },
    site: { type: 'cloud', pos: [-250, -150], w: 110, top: 'shop.in', label: 'Long URL site' },
    app: { type: 'server', pos: [-80, 20], size: [60, 60], units: 3, label: 'Shortener API' },
    db: { type: 'db', pos: [110, 110], r: 30, label: 'Database', sub: 'code → long_url' },
  };
  const LINKS = { k: { from: 'user', to: 'app' }, s: { from: 'user', to: 'site', dashed: true }, d: { from: 'app', to: 'db' } };
  const CARD = (title, icon, color, lines) => ({ type: 'card', pos: [265, -95], title, icon, color, lines });
  const SCALE = {
    lb: { type: 'box', pos: [-205, 20], size: [56, 56, 32], color: 'purple', icon: 'arrow', label: 'Load balancer' },
    redis: { type: 'cache', pos: [110, -90], label: 'Redis', sub: 'hot codes' },
    queue: { type: 'queue', pos: [290, 60], items: ['click', 'click'], slots: 3, label: 'Click events', sub: 'to analytics' },
  };
  const SCALE_LINKS = { k: null, b1: { from: 'user', to: 'lb' }, b2: { from: 'lb', to: 'app' }, r: { from: 'app', to: 'redis' }, q: { from: 'app', to: 'queue' } };
  const READ_PATH = [
    { path: ['user', 'lb', 'app', 'redis'], kind: 'req', label: 'GET /aZ3kQ9', back: { kind: 'ok', label: 'hit → 302' }, every: 8 },
    { path: ['app', 'queue'], kind: 'event', label: 'click', delay: 1.8, every: 8 },
    { path: ['user', 'site'], kind: 'req', label: 'follow Location', delay: 3.6, every: 8 },
    { path: ['app', 'db'], kind: 'sql', label: 'miss', back: { kind: 'data' }, delay: 5, every: 8 },
  ];

  BK.lesson({
    id: 'design-url-shortener',
    summary: 'A full fresher design question, step by step: requirements, estimates, API and data, short codes, the redirect, and scaling with the building blocks from lessons 16 to 26.',
    minutes: 10,
    pronounce: { TinyURL: 'tiny U R L', Redis: 'reddis', base62: 'base sixty-two', Snowflake: 'snowflake' },
    goals: [
      { text: 'How to run a design interview: clarify, then estimate', step: 2 },
      { text: 'API and data model', step: 3 },
      { text: 'Short codes: counter + base62 vs hash', step: 4 },
      { text: '301 vs 302 redirects', step: 5 },
      { text: 'Scaling the read path and click analytics', step: 6 },
    ],
    steps: [
      {
        short: 'Clarify first', kind: 'concept', title: 'Design a URL shortener: clarify first',
        body: [
          'A user pastes a long product link and gets back a short one, like sho.rt/aZ3kQ9. Anyone who opens it is sent to the long link. This is the most common fresher design question.',
          'Do not draw boxes yet. First ask: Can users choose a custom alias? Do links expire? Do we count clicks? Then the non-functional side: redirects must be fast and always up, and links are opened far more often than they are created. The design is **read-heavy**.',
        ],
        blocks: [{ type: 'layers', items: [{ title: '1. Requirements', sub: 'features + non-functional', hl: true }, { title: '2. Estimates', sub: 'traffic, storage' }, { title: '3. API and data model' }, { title: '4. High-level design', sub: 'then scale it' }, { title: '5. Trade-offs' }] }],
        scene: { ents: { ...BASE,
            card: CARD('Shorten', 'arrow', 'blue', ['shop.in/p/98765?ref=mail', '→ sho.rt/aZ3kQ9']) },
          links: LINKS,
          flows: [{ path: ['user', 'app'], kind: 'req', label: 'POST long URL', back: { kind: 'ok', label: 'sho.rt/aZ3kQ9' }, every: 9 },
            { path: ['user', 'app'], kind: 'req', label: 'GET /aZ3kQ9', back: { kind: 'res', label: '302' }, delay: 3.6, every: 9 },
            { path: ['user', 'site'], kind: 'req', label: 'follow Location', delay: 6.2, every: 9 }] },
      },
      {
        short: 'Estimates', kind: 'how', title: 'Rough numbers, said out loud',
        body: [
          'Round everything. Assume 100 million new links a month. A month has about 2.6 million seconds, so that is about 39 writes per second. Reads are about 100 times more: around 3,900 redirects per second, more at peak.',
          'At about 500 bytes a record, storage grows by about 600 GB a year. Five years means 6 billion links. Six base62 characters give 56.8 billion codes and seven give 3.5 trillion, so 7 characters are plenty.',
        ],
        blocks: [{ type: 'number', value: '62⁷ ≈ 3.5 trillion', text: 'codes with 7 characters of 0-9, a-z and A-Z' }],
        scene: { ents: { card: { ...CARD('Back of the envelope', 'chart', 'yellow', ['100M new links / month', '≈ 39 writes/s', '≈ 3,900 reads/s (100×)', '≈ 600 GB / year']) }, db: { state: 'hl' } },
          flows: [{ path: ['user', 'app'], kind: 'req', count: 5, gap: 0.25, labels: ['GET'], back: { kind: 'res' }, every: 6 },
            { path: ['user', 'app'], kind: 'data', label: 'POST', delay: 2.6, every: 6 }] },
      },
      {
        short: 'API and data', kind: 'how', title: 'Two endpoints and one table',
        body: [
          '`POST /urls` takes the long URL, plus an optional alias and expiry, and answers `201` with the short URL. `GET /{code}` answers with a redirect to the long URL.',
          'The data is one simple mapping: a table keyed by the code, with the long URL, the creation time, the expiry and the owner. Every redirect is a lookup by primary key, so a relational database or a key-value store both work well.',
        ],
        blocks: [{ type: 'code', lang: 'http', lines: [
          'POST /urls',
          '{"long_url": "https://shop.in/…"}',
          '→ 201 {"short_url": "sho.rt/aZ3kQ9"}',
          '',
          'GET /aZ3kQ9',
          '→ 302  Location: https://shop.in/…'] }],
        scene: { ents: { db: { state: 'hl' },
            card: { ...CARD('urls table', 'db', 'blue', ['code        PRIMARY KEY', 'long_url    text', 'expires_at  timestamp', 'user_id     optional']) } },
          flows: [{ path: ['user', 'app', 'db'], kind: 'data', label: 'POST /urls', back: { kind: 'ok', label: '201' }, every: 8 },
            { path: ['user', 'app', 'db'], kind: 'req', label: 'GET /aZ3kQ9', back: { kind: 'res', label: 'long_url' }, delay: 4, every: 8 }] },
      },
      {
        short: 'Short codes', kind: 'compare', title: 'Making the short code',
        body: [
          'Option one: take a unique number from a counter, a database sequence or Redis INCR, and write it in **base62**: digits plus lower and upper case letters. 125 becomes 21; one billion becomes 15FTGg. Codes never collide, but they are sequential and easy to guess.',
          'Option two: hash the long URL with a salt, keep the first 7 base62 characters, and check for a **collision**: a unique key on the code, retrying with a new salt if it is taken.',
        ],
        blocks: [
          { type: 'compare',
            left: { title: 'Counter + base62', items: ['Never collides', 'Short codes', 'Guessable; needs a shared counter or ID blocks'] },
            right: { title: 'Hash or random + check', items: ['Not guessable', 'No central counter', 'Collisions: unique key + retry'] } },
          { type: 'callout', tone: 'note', text: 'Twitter\'s Snowflake IDs pack time, machine and sequence into 64 bits, so servers make unique IDs without asking a central counter.' },
        ],
        scene: { ents: { db: { state: null },
            ctr: { type: 'box', pos: [110, -90], size: [52, 52, 30], color: 'yellow', icon: 'hash', label: 'ID counter', sub: 'Redis INCR', state: 'hl' },
            card: { ...CARD('id → base62', 'hash', 'purple', ['125            → 21', '1,000,000,000  → 15FTGg']) } },
          links: { c: { from: 'app', to: 'ctr' } },
          flows: [{ path: ['user', 'app'], kind: 'data', label: 'POST /urls', every: 8 },
            { path: ['app', 'ctr'], kind: 'token', label: 'next id', back: { kind: 'token', label: '125' }, delay: 1.2, every: 8 },
            { path: ['app', 'db'], kind: 'sql', label: 'INSERT "21"', back: { kind: 'ok' }, delay: 3.6, every: 8 }] },
      },
      {
        short: '301 vs 302', kind: 'compare', title: 'The redirect: 301 or 302',
        body: [
          'The redirect is one small response: a 3xx status and a **Location** header with the long URL. **301 Moved Permanently** is cacheable by default, so a browser may skip your service next time. Faster, but you never see that click.',
          '**302 Found** is temporary, so every click comes back to you. Choose 302 when you count clicks or may change or expire a link, and 301 when speed matters more than counting.',
        ],
        blocks: [{ type: 'compare',
          left: { title: '301 Moved Permanently', items: ['Cacheable by default', 'Repeat clicks may skip you', 'Lowest load'] },
          right: { title: '302 Found', items: ['Not cached by default', 'Every click reaches you', 'Can count, change or expire links'] } }],
        scene: { ents: { ctr: null,
            card: { ...CARD('302 Found', 'arrow', 'green', ['Location: shop.in/p/98765', 'every click reaches us']) },
            t1: { type: 'tag', of: 'user', text: 'a cached 301 skips the API', tone: 'info', dx: 60, dy: -40 } },
          flows: [{ path: ['user', 'app', 'db'], kind: 'req', label: 'GET /aZ3kQ9', back: { kind: 'ok', label: '302' }, every: 7 },
            { path: ['user', 'site'], kind: 'req', label: 'follow Location', delay: 3.2, every: 7 }] },
      },
      {
        short: 'Scale it', kind: 'how', title: 'Scale the read path with what you know',
        body: [
          'Most redirects ask for the same popular links, so keep them in **Redis** with cache-aside (lesson 17): the database sees only misses. The API servers are stateless behind a load balancer (lesson 16), so add copies for peaks.',
          'Record each click as an event on a **queue** and count it later (lesson 22), so the redirect stays fast. When the data outgrows one database, shard by code (lesson 20). Rate-limit link creation per user or IP (lesson 26) to stop spam.',
        ],
        blocks: [{ type: 'table', head: ['Need', 'Building block'], rows: [
          ['Fast, hot redirects', 'Redis cache (17)'],
          ['More traffic', 'stateless servers + LB (16)'],
          ['Click counts', 'queue + workers (22)'],
          ['Huge data', 'shard by code (20)'],
          ['Spam links', 'rate limits (26)']] }],
        scene: { ents: { card: null, t1: null, ...SCALE, redis: { ...SCALE.redis, state: 'hl' }, app: { badge: '×3' } },
          links: SCALE_LINKS,
          flows: READ_PATH },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['Walk the steps in order and say your numbers. The interviewer is checking structure and trade-offs, not a perfect answer.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'A URL shortener maps a short code to a long URL: one write when the link is made, then many fast redirects when it is opened.' },
          { type: 'say', title: '30-second answer', text: 'I clarify features: aliases, expiry, click counts. It is read-heavy: about 39 writes and 3,900 redirects per second for 100 million links a month, so 7 base62 characters are plenty. Two endpoints: POST /urls and GET code. One table keyed by code. Codes come from a counter in base62, or a hash with a collision check. Redirects are 302 so clicks are counted, served from a Redis cache, by stateless servers behind a load balancer. Clicks go to a queue for analytics, and link creation is rate-limited.' },
          { type: 'qa', items: [
            { q: 'How do you make the code?', a: 'Base62 of a unique counter (no collisions, guessable), or a hash/random code with a unique-key check and retry.' },
            { q: '301 or 302?', a: '302 to count every click and keep control; 301 is cacheable and cheaper but hides repeat clicks.' },
            { q: 'Biggest scaling lever?', a: 'Caching hot codes: most redirects never reach the database.' }] },
        ],
        scene: { ents: { lb: { state: 'hl' } },
          flows: READ_PATH },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['Every big design is built from the small blocks you already know. Clarify, estimate, design, then scale with caching, stateless servers, queues and limits.'],
        blocks: [{ type: 'checklist', items: [
          'Clarify first: aliases, expiry, analytics; it is a read-heavy system.',
          'Estimate: 100M links a month ≈ 39 writes/s, ≈ 3,900 reads/s; 7 base62 characters ≈ 3.5 trillion codes.',
          'API: POST /urls and GET /{code}; one table keyed by code.',
          'Codes: counter + base62 (no collisions) or hash + collision check.',
          '302 to count clicks; scale with Redis, stateless servers, a click queue and rate limits.'] }],
        scene: { ents: { redis: { state: 'good' }, queue: { state: 'good' } },
          flows: READ_PATH },
      },
    ],
  });
})();
