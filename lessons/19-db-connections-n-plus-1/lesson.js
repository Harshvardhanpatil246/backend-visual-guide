/* Lesson 19: Connection Pools and the N+1 Query Problem (research: notes/research/R3-scale-design.md, lesson L4) */
(() => {
  // a pipeline along the iso x axis: client -> API -> (pool) -> database
  const BASE = {
    c1: { type: 'laptop', at: [-345, 35], label: 'Clients' },
    api: { type: 'server', at: [-170, 60], size: [64, 64], units: 3, label: 'API server' },
    db: { type: 'db', at: [200, 60], r: 32, label: 'PostgreSQL' },
  };
  const POOL = { type: 'queue', at: [10, 60], cell: 24, label: 'Connection pool', sub: '5 open connections',
    items: [{ t: '1', color: 'blue' }, { t: '2', color: 'blue' }, '3', '4', '5'] };
  const LINKS = { k1: { from: 'c1', to: 'api' }, q: { from: 'api', to: 'db' } };
  const POOL_LINKS = { q: null, p1: { from: 'api', to: 'pool' }, p2: { from: 'pool', to: 'db' } };
  const THROUGH = ['api', 'pool', 'db'];

  BK.lesson({
    id: 'db-connections-n-plus-1',
    summary: 'Every trip to the database costs time. Reuse connections with a pool, and cut the number of queries by fixing the N+1 problem an ORM can hide.',
    minutes: 8,
    pronounce: { PostgreSQL: 'Postgres', SQLAlchemy: 'sequel alchemy', HikariCP: 'hikari C P', Prisma: 'prizma' },
    goals: [
      { text: 'Why opening a connection per request is slow', step: 1 },
      { text: 'How a connection pool works, and how it runs dry', step: 3 },
      { text: 'What an ORM gives you and what it hides', step: 4 },
      { text: 'The N+1 query problem and its fix', step: 6 },
      { text: 'The 30-second interview answer', step: 7 },
    ],
    steps: [
      {
        short: 'Connecting is slow', kind: 'why', title: 'A new connection for every request is slow',
        body: [
          'Before the API can run a single query, it needs a connection to the database. Opening one means a TCP handshake, often a TLS handshake, and a login check: several network round trips before any real work starts.',
          'If every request opens a fresh connection and closes it at the end, a lot of time goes into connecting instead of querying. The database also spends memory on every connection.',
        ],
        blocks: [{ type: 'callout', tone: 'note', text: 'TCP and TLS handshakes are in the CN course. Here you only need the cost: connecting takes round trips, every single time.' }],
        scene: { ents: { ...BASE,
            log: { type: 'card', pos: [170, -110], title: 'One request, no pool', icon: 'clock', color: 'red', lines: ['1. TCP handshake', '2. TLS handshake', '3. log in', '4. SELECT ...   (the real work)', '5. close'] } },
          links: LINKS,
          flows: [{ path: ['api', 'db'], kind: 'job', label: 'connect', back: { kind: 'job', label: 'ok' }, every: 9 },
            { path: ['api', 'db'], kind: 'auth', label: 'log in', back: { kind: 'auth', label: 'ok' }, delay: 2.4, every: 9 },
            { path: ['api', 'db'], kind: 'sql', label: 'SELECT', back: { kind: 'data', label: 'rows' }, delay: 4.8, every: 9 },
            { path: ['api', 'db'], kind: 'job', label: 'close', delay: 7.2, every: 9 }] },
      },
      {
        short: 'Connection pool', kind: 'how', title: 'A connection pool: open once, reuse many times',
        body: [
          'A **connection pool** opens a few connections when the app starts and keeps them open. A request **borrows** one, runs its queries, and **returns** it. The next request reuses it with no handshake at all.',
          'Every serious backend uses one. Most database libraries give you a pool, such as SQLAlchemy\'s engine or Java\'s HikariCP; you mostly choose its size.',
        ],
        blocks: [{ type: 'code', lang: 'python', caption: 'SQLAlchemy keeps the pool inside the engine. `with` borrows a connection and returns it when the block ends.', lines: [
          'engine = create_engine(',
          '    URL, pool_size=5)',
          '',
          'with engine.connect() as conn:',
          '    rows = conn.execute(query)'] }],
        scene: { ents: { log: null, pool: { ...POOL, state: 'hl' },
            t1: { type: 'tag', of: 'pool', text: 'borrow → use → return', tone: 'good', dx: 40, dy: -30 } },
          links: POOL_LINKS,
          flows: [{ path: ['c1', 'api', 'pool', 'db'], kind: 'req', label: 'GET /orders', back: { kind: 'res', label: 'rows' }, every: 5 },
            { path: THROUGH, kind: 'sql', label: 'SELECT', back: { kind: 'data' }, delay: 2.5, every: 5 }] },
      },
      {
        short: 'Pool runs dry', kind: 'problem', title: 'When the pool runs dry',
        body: [
          'A pool has a fixed size. When every connection is busy, the next request **waits** for one to come back, and fails with a timeout if it waits too long.',
          'Two usual causes: slow queries that hold connections, and **leaks**: code that borrows a connection and never returns it, often on an error path.',
          'A huge pool is not the fix. A database works on only about as many queries at once as it has CPU cores, so too many connections just wait on each other.',
        ],
        blocks: [{ type: 'formula', text: 'pool size ≈ (CPU cores × 2) + disks', note: 'A starting point from HikariCP\'s pool-sizing guide. Measure, then adjust.' }],
        scene: { ents: { t1: null,
            pool: { items: [{ t: '1', color: 'red' }, { t: '2', color: 'red' }, { t: '3', color: 'red' }, { t: '4', color: 'red' }, { t: 'leak', color: 'red' }], state: 'bad', badge: '5 / 5 busy' },
            t2: { type: 'tag', of: 'api', text: 'request 6 waits → timeout', tone: 'bad', dx: -60, dy: -40 },
            t3: { type: 'tag', of: 'pool', text: 'never returned = leak', tone: 'bad', dx: 90, dy: 50 } },
          flows: [{ path: ['c1', 'api'], kind: 'req', count: 3, gap: 0.4, labels: ['req 6', 'req 7', 'req 8'], hold: 1.6, every: 4.5 },
            { path: ['api', 'pool'], kind: 'fail', label: 'none free', drop: true, delay: 2.2, every: 4.5 },
            { path: ['pool', 'db'], kind: 'sql', count: 4, gap: 0.5, delay: 0.4, every: 4.5 }] },
      },
      {
        short: 'The ORM', kind: 'concept', title: 'An ORM: objects instead of SQL',
        body: [
          'An **ORM**, an object-relational mapper, lets you work with objects instead of writing SQL. SQLAlchemy, the Django ORM and Prisma are common ones. A row becomes an object, and related rows become attributes like `post.author`.',
          'It saves code and passes values as parameters, which blocks SQL injection. The price: you no longer see the queries. A harmless-looking attribute can quietly run a query every time you touch it.',
        ],
        blocks: [{ type: 'compare',
          left: { title: 'You gain', items: ['Less SQL to write', 'Rows become objects', 'Parameters by default (safer)'] },
          right: { title: 'You risk', items: ['Queries you cannot see', 'Too many queries (N+1)', 'Slow, unindexed queries'] } }],
        scene: { ents: { t2: null, t3: null, pool: { ...POOL },
            code: { type: 'card', pos: [-260, 120], title: 'Your Python', icon: 'code', color: 'purple', lines: ['post = db.get(Post, 7)', 'post.author.name'] },
            sql: { type: 'card', pos: [190, -105], title: 'SQL the ORM runs', icon: 'db', color: 'teal', lines: ['SELECT * FROM posts WHERE id=7', 'SELECT * FROM users WHERE id=3'] } },
          flows: [{ path: THROUGH, kind: 'sql', label: 'SELECT post', back: { kind: 'data' }, every: 6 },
            { path: THROUGH, kind: 'sql', label: 'SELECT author', back: { kind: 'data' }, delay: 3, every: 6 }] },
      },
      {
        short: 'N+1 queries', kind: 'problem', title: 'The N+1 query problem',
        body: [
          'A page lists 50 posts with their author names. The code runs **one** query for the 50 posts. Then the loop touches `post.author` for each post, and the ORM runs **one more** query per post: 50 more.',
          'That is N+1 queries: 51 round trips for one page. Each is quick alone, but together they make the page slow and load the database. It hides well in testing with 3 posts and hurts in production with thousands.',
        ],
        blocks: [{ type: 'code', lang: 'python', lines: [
          'posts = latest_posts(50)  # 1 query',
          'for p in posts:',
          '    name = p.author.name  # +1 each',
          '# total: 1 + 50 = 51 queries'] }],
        scene: { ents: { code: null, sql: null, db: { state: 'bad', badge: '51 queries' },
            t4: { type: 'tag', of: 'pool', text: '1 + 50 round trips', tone: 'bad', dx: 90, dy: 50 } },
          flows: [{ path: THROUGH, kind: 'sql', label: 'SELECT posts', every: 6 },
            { path: THROUGH, kind: 'sql', count: 12, gap: 0.22, delay: 1.4, every: 6 }] },
      },
      {
        short: 'Fix: eager load', kind: 'how', title: 'The fix: load the related rows up front',
        body: [
          'Tell the ORM to load the authors together with the posts. This is **eager loading**, the opposite of the default lazy loading. It uses either a SQL join, so everything comes in one query, or one extra batch query for all the authors at once.',
          'Either way, 51 round trips become one or two. Make it a habit to log how many queries each request runs.',
        ],
        blocks: [
          { type: 'code', lang: 'python', caption: 'SQLAlchemy: one extra query, `WHERE id IN (...)`, for all authors.', lines: [
            'posts = (db.query(Post)',
            '  .options(selectinload(Post.author))',
            '  .limit(50).all())  # 2 queries'] },
          { type: 'table', head: ['ORM', 'Eager loading'], rows: [['Django', '`select_related` (join), `prefetch_related` (batch)'], ['SQLAlchemy', '`joinedload`, `selectinload`'], ['Prisma', '`include`']] },
        ],
        scene: { ents: { t4: null, db: { state: 'good', badge: '2 queries' },
            t5: { type: 'tag', of: 'pool', text: 'authors loaded up front', tone: 'good', dx: 90, dy: 50 } },
          flows: [{ path: THROUGH, kind: 'sql', label: 'SELECT posts', back: { kind: 'data', label: '50 posts' }, every: 6 },
            { path: THROUGH, kind: 'sql', label: 'users IN (...)', back: { kind: 'data', label: 'authors' }, delay: 2.6, every: 6 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['When asked why a page or a database is slow, these two are the first things to check: is the pool exhausted, and how many queries does each request run?'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'A connection pool keeps database connections open and lends them to requests, so no request pays the cost of connecting. The N+1 problem is one query for a list plus one more query per item, usually caused by lazy loading in an ORM.' },
          { type: 'say', title: '30-second answer', text: 'Opening a database connection takes several round trips, so the app keeps a pool of open connections that requests borrow and return. The pool has a fixed size; when it is exhausted, requests wait and time out, often because of slow queries or leaked connections. ORMs hide queries, which leads to N+1: one query for fifty posts and fifty more for their authors. I fix it with eager loading, a join or one batch query, and I log the query count per request.' },
          { type: 'qa', items: [
            { q: 'Why not open a connection per request?', a: 'Each one costs TCP, TLS and login round trips plus database memory. A pool reuses open ones.' },
            { q: 'Is a bigger pool faster?', a: 'No. Past a few connections per CPU core the database slows down. Size it small and measure.' },
            { q: 'How do you find N+1 queries?', a: 'Log the query count per request, or watch the SQL log: the same query repeated with different ids is the sign.' }] },
        ],
        scene: { ents: { t5: null },
          flows: [{ path: ['c1', 'api', 'pool', 'db'], kind: 'req', label: 'GET /feed', back: { kind: 'res', label: '200' }, every: 7 },
            { path: THROUGH, kind: 'sql', label: '2 queries', back: { kind: 'data' }, delay: 3.2, every: 7 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['Fewer, cheaper trips to the database: reuse connections, and ask for related data in one go.'],
        blocks: [{ type: 'checklist', items: [
          'Opening a connection costs handshakes and a login; a pool reuses open ones.',
          'Borrow, use, return. A full pool makes requests wait, then time out.',
          'Leaks and slow queries drain the pool; a huge pool slows the database.',
          'An ORM hides queries: one query for N items plus one per item is N+1.',
          'Fix N+1 with eager loading (a join or one batch query) and count your queries.'] }],
        scene: { ents: { pool: { state: 'good' }, db: { state: 'good' } },
          flows: [{ path: ['c1', 'api', 'pool', 'db'], kind: 'req', label: 'request', back: { kind: 'res' }, every: 5 }] },
      },
    ],
  });
})();
