/* Lesson 17: Caching: Serve Hot Reads from Memory (research: notes/research/R3-scale-design.md, lesson L2) */
(() => {
  const BASE = {
    cpad: { type: 'pad', pos: [-300, 30], size: [100, 120, 12], label: 'Clients' },
    c1: { type: 'laptop', on: 'cpad', pos: [-312, 5], label: 'Browser' },
    c2: { type: 'phone', on: 'cpad', pos: [-266, 62], label: 'App' },
    api: { type: 'server', pos: [-40, 30], size: [64, 64], units: 3, label: 'API server' },
    db: { type: 'db', pos: [165, 120], r: 32, label: 'Database', sub: 'on disk' },
  };
  const LINKS = { k1: { from: 'c1', to: 'api' }, k2: { from: 'c2', to: 'api' }, q: { from: 'api', to: 'db' } };
  const REDIS = { type: 'cache', pos: [165, -70], r: 32, label: 'Redis', sub: 'in RAM' };

  BK.lesson({
    id: 'caching-cache-aside',
    summary: 'Keep a copy of often-read data in fast memory so most reads skip the database. Cache-aside is the pattern you will use and explain most.',
    minutes: 8,
    pronounce: { Redis: 'reddis', Memcached: 'mem cached', TTL: 'T T L', RAM: 'ram' },
    goals: [
      { text: 'Why caching makes reads fast and cheap', step: 1 },
      { text: 'Where caches live: browser, CDN, app cache', step: 2 },
      { text: 'Cache-aside: hit, miss, fill, and the hit rate', step: 3 },
      { text: 'Keys and TTL; what not to cache', step: 5 },
      { text: 'Redis beyond caching, and Redis vs Memcached', step: 6 },
    ],
    steps: [
      {
        short: 'Same read again', kind: 'why', title: 'Every read goes to the database',
        body: [
          'At lunch time, thousands of users open the same restaurant menu. Each request makes the API run the same query on the database, which reads from disk and answers again and again.',
          'The database becomes the bottleneck. But the menu changes maybe once a day. Why not keep a copy of the answer in **memory**, where reading is far faster than a database query?',
        ],
        blocks: [{ type: 'callout', tone: 'insight', text: 'A **cache** is a fast copy of data that is read often. It does not replace the database: the database stays the source of truth.' }],
        scene: { ents: { ...BASE, db: { ...BASE.db, state: 'busy', badge: 'busy' },
            log: { type: 'card', pos: [160, -95], title: 'Database query log', icon: 'db', lines: ['SELECT * FROM menu WHERE id=42', 'SELECT * FROM menu WHERE id=42', 'SELECT * FROM menu WHERE id=42'] } },
          links: LINKS,
          flows: [{ path: ['c1', 'api', 'db'], kind: 'req', label: 'GET /menu/42', back: { kind: 'res', label: 'menu' }, every: 4.6 },
            { path: ['c2', 'api', 'db'], kind: 'req', label: 'GET /menu/42', back: { kind: 'res', label: 'menu' }, delay: 1.5, every: 4.6 },
            { path: ['api', 'db'], kind: 'sql', label: 'SELECT', count: 3, gap: 0.5, delay: 3, every: 4.6 }] },
      },
      {
        short: 'Where caches live', kind: 'concept', title: 'Caches at every layer',
        body: [
          'Data can be cached at several places on its way to the user. The **browser** keeps files it has already downloaded. A **CDN** keeps images, scripts and styles on servers close to the users.',
          'Inside your backend, an **app cache** such as Redis keeps query results and API answers in RAM, shared by all your servers. The **database** stays the source of truth.',
        ],
        blocks: [
          { type: 'layers', items: [{ title: 'Browser cache', sub: 'files it already has' }, { title: 'CDN', sub: 'images, JS, CSS near the user' }, { title: 'App cache (Redis)', sub: 'query results, API answers', hl: true }, { title: 'Database', sub: 'the source of truth' }] },
          { type: 'callout', tone: 'note', text: 'How a CDN reaches users is in the CN course. Here you only decide what goes there: static files, not per-user data.' },
        ],
        scene: { ents: { log: null, db: { state: null, badge: null },
            cdn: { type: 'cloud', pos: [-160, -105], w: 120, label: 'CDN', sub: 'static files near users' },
            redis: { ...REDIS, state: 'hl' } },
          links: { cd: { from: 'c1', to: 'cdn', dashed: true }, rc: { from: 'api', to: 'redis' } },
          flows: [{ path: ['c1', 'cdn'], kind: 'data', label: 'logo.png', back: { kind: 'ok', label: 'from CDN' }, every: 5.6 },
            { path: ['c2', 'api', 'redis'], kind: 'req', label: 'GET /menu/42', back: { kind: 'ok', label: 'from Redis' }, delay: 2.4, every: 5.6 }] },
      },
      {
        short: 'Cache-aside', kind: 'how', title: 'Cache-aside: check, miss, fill',
        body: [
          '**Cache-aside**, also called lazy loading, is the default pattern. To read, the app first asks the cache. If the key is there, that is a **hit**: answer from memory.',
          'If not, that is a **miss**: read the database, store a copy in the cache, then answer. The next read of the same key is a hit.',
          'The share of reads served from the cache is the **hit rate**. A few popular items get most reads, so even a small cache serves most of them.',
        ],
        blocks: [{ type: 'code', lang: 'python', caption: 'The app talks to both stores; the cache never calls the database itself.', lines: [
          'def get_menu(rid):',
          '    key = f"menu:{rid}"',
          '    hit = redis.get(key)',
          '    if hit: return loads(hit)  # hit',
          '    menu = db.fetch_menu(rid)  # miss',
          '    redis.set(key, dumps(menu),',
          '              ex=300)          # fill',
          '    return menu'] }],
        scene: { ents: { cdn: null, redis: { state: null },
            hr: { type: 'meter', pos: [300, 10], w: 120, value: 0.9, color: 'green', top: 'Hit rate 90%' } },
          flows: [{ path: ['c1', 'api', 'redis'], kind: 'req', label: 'GET menu:42', back: { kind: 'ok', label: 'hit' }, every: 9.5 },
            { path: ['api', 'redis'], kind: 'req', label: 'GET menu:7', back: { kind: 'fail', label: 'miss' }, delay: 3.4, every: 9.5 },
            { path: ['api', 'db'], kind: 'sql', label: 'SELECT', back: { kind: 'data', label: 'menu 7' }, delay: 5.2, every: 9.5 },
            { path: ['api', 'redis'], kind: 'data', label: 'SET menu:7', delay: 7.6, every: 9.5 }] },
      },
      {
        short: 'Keys and TTL', kind: 'how', title: 'Good keys and a time to live',
        body: [
          'Name keys so they are easy to find and delete: the type, then the id, like `menu:42` or `user:7:profile`. The same input must always build the same key.',
          'Give every key a **TTL**, a time to live. When it runs out, Redis deletes the key, and the next read is a miss that loads fresh data. The TTL is a safety net: if you forget to update the cache, old data still cannot live forever.',
        ],
        blocks: [{ type: 'code', lang: 'python', caption: '`ex=300`: the key expires after 300 seconds.', lines: [
          'redis.set("menu:42", data, ex=300)',
          'redis.ttl("menu:42")  # seconds left'] },
          { type: 'callout', tone: 'tip', text: 'Short TTL = fresher data but more misses. Long TTL = more hits but older data. Pick per type of data.' }],
        scene: { ents: { hr: null,
            keys: { type: 'card', pos: [30, -110], title: 'Keys in Redis', icon: 'key', color: 'yellow', lines: ['menu:42         TTL 240 s', 'user:7:profile  TTL 45 s', 'menu:9          expired'] },
            redis: { state: 'hl' },
            t1: { type: 'tag', of: 'redis', text: 'expired → next read is a miss', tone: 'info', dx: 60, dy: -30 } },
          flows: [{ path: ['api', 'redis'], kind: 'req', label: 'GET menu:9', back: { kind: 'fail', label: 'expired' }, every: 8 },
            { path: ['api', 'db'], kind: 'sql', label: 'SELECT', back: { kind: 'data', label: 'fresh' }, delay: 2.2, every: 8 },
            { path: ['api', 'redis'], kind: 'data', label: 'SET EX 300', delay: 4.6, every: 8 }] },
      },
      {
        short: 'What to cache', kind: 'tradeoff', title: 'What to cache, and what not to',
        body: [
          'Cache data that is read often, changes rarely, and is fine a few seconds old: menus, product pages, a profile, a slow report.',
          'Do not cache what must always be exact, like a wallet balance or stock at checkout: read those from the database. Data that changes on almost every read is not worth caching either.',
          'Costly computed results are great to cache: an LLM answer or an embedding for the same input, keyed by a hash of that input.',
        ],
        blocks: [{ type: 'compare',
          left: { title: 'Cache it', items: ['Menus, product pages', 'Profiles, settings', 'Slow reports', 'LLM answers for the same prompt'] },
          right: { title: 'Read the database', items: ['Wallet balance', 'Stock at checkout', 'Data that changes on every read'] } }],
        scene: { ents: { keys: null, t1: null, redis: { state: 'good' },
            t2: { type: 'tag', of: 'redis', text: 'menus · products · LLM answers', tone: 'good', dx: 60, dy: -30 },
            t3: { type: 'tag', of: 'db', text: 'balance: always exact', tone: 'info', dx: 40, dy: -30 } },
          flows: [{ path: ['c1', 'api', 'redis'], kind: 'req', label: 'GET /menu/42', back: { kind: 'ok', label: 'hit' }, every: 7 },
            { path: ['c2', 'api', 'db'], kind: 'req', label: 'GET /wallet', back: { kind: 'data', label: '₹1,240' }, delay: 3.4, every: 7 }] },
      },
      {
        short: 'More than a cache', kind: 'concept', title: 'Redis is more than a cache',
        body: [
          'Redis is an in-memory data store. Because every server can reach it and it is fast, backends also use it for **sessions** (lesson 16), **rate-limit counters** (lesson 26) and **leaderboards**, which use its sorted sets.',
          '**Memcached** is the simpler choice: a plain key-value cache. Redis adds data structures such as lists, sets, sorted sets and hashes, and it can save its data to disk.',
        ],
        blocks: [{ type: 'compare',
          left: { title: 'Redis', items: ['Strings, lists, sets, sorted sets, hashes', 'Can save to disk', 'Cache, sessions, counters, leaderboards'] },
          right: { title: 'Memcached', items: ['Plain key-value strings', 'Memory only', 'A simple, fast cache'] } }],
        scene: { ents: { t2: null, t3: null, redis: { state: 'hl' }, db: { state: 'dim' },
            u1: { type: 'tag', of: 'redis', text: 'sessions', num: '1', dx: -150, dy: -40 },
            u2: { type: 'tag', of: 'redis', text: 'rate-limit counters', num: '2', dx: 30, dy: -62 },
            u3: { type: 'tag', of: 'redis', text: 'leaderboard', num: '3', dx: 130, dy: -10 } },
          flows: [{ path: ['api', 'redis'], kind: 'auth', label: 'GET sess:7f', every: 6 },
            { path: ['api', 'redis'], kind: 'token', label: 'INCR rate:asha', delay: 2, every: 6 },
            { path: ['api', 'redis'], kind: 'event', label: 'ZADD top', delay: 4, every: 6 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['Caching is the most asked system design topic. Say what it is, where it lives, the read pattern, and the price: data that can be stale.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'A cache is a fast, usually in-memory copy of data that is read often, so most reads skip the slower database. The database stays the source of truth.' },
          { type: 'say', title: '30-second answer', text: 'I cache at several layers: the browser and a CDN for static files, and Redis in the backend for hot query results. I use cache-aside: read the cache first; on a miss, read the database, fill the cache with a TTL, and return. Keys are named by type and id. I cache data that is read often and can be slightly stale, and never values that must be exact, like a balance.' },
          { type: 'qa', items: [
            { q: 'What is cache-aside?', a: 'The app checks the cache; on a miss it reads the database and writes the result into the cache. Also called lazy loading.' },
            { q: 'Why Redis and not a dictionary in each server?', a: 'With many servers, each local copy differs and is lost on restart. One shared Redis gives every server the same cache.' },
            { q: 'Redis vs Memcached?', a: 'Memcached is a plain key-value cache. Redis adds data structures and persistence, so it also serves sessions, counters and leaderboards.' }] },
        ],
        scene: { ents: { u1: null, u2: null, u3: null, db: { state: null } },
          flows: [{ path: ['c1', 'api', 'redis'], kind: 'req', label: 'GET menu:42', back: { kind: 'ok', label: 'hit' }, every: 8 },
            { path: ['c2', 'api', 'redis'], kind: 'req', label: 'GET menu:7', back: { kind: 'fail', label: 'miss' }, delay: 3, every: 8 },
            { path: ['api', 'db'], kind: 'sql', label: 'SELECT', back: { kind: 'data' }, delay: 4.8, every: 8 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['A cache trades a little freshness for a lot of speed. The next lesson handles the hard part: keeping that copy correct when data changes.'],
        blocks: [{ type: 'checklist', items: [
          'A cache is a fast copy; the database stays the source of truth.',
          'Layers: browser, CDN for static files, Redis for hot data, then the database.',
          'Cache-aside: read the cache, on a miss read the database and fill the cache.',
          'Name keys by type and id, and give every key a TTL.',
          'Cache what is read often and may be slightly old; never exact values like balances.'] }],
        scene: { ents: { redis: { state: 'hl' } },
          flows: [{ path: ['c1', 'api', 'redis'], kind: 'req', label: 'read', back: { kind: 'ok', label: 'hit' }, every: 5 },
            { path: ['c2', 'api', 'redis'], kind: 'req', label: 'read', back: { kind: 'ok', label: 'hit' }, delay: 2.5, every: 5 }] },
      },
    ],
  });
})();
