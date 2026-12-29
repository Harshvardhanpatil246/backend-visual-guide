/* Lesson 18: Stale Caches: Write Strategies, Eviction and Invalidation (research: notes/research/R3-scale-design.md, lesson L3) */
(() => {
  // the usual picture: clients -> API -> Redis (top right) and the database (bottom right)
  const BASE = {
    cpad: { type: 'pad', pos: [-300, 30], size: [100, 120, 12], label: 'Clients' },
    c1: { type: 'laptop', on: 'cpad', pos: [-312, 5], label: 'Asha' },
    c2: { type: 'phone', on: 'cpad', pos: [-266, 62], label: 'App' },
    api: { type: 'server', pos: [-60, 30], size: [64, 64], units: 3, label: 'API server' },
    redis: { type: 'cache', pos: [130, -80], r: 32, label: 'Redis' },
    db: { type: 'db', pos: [130, 115], r: 32, label: 'Database' },
  };
  const LINKS = { k1: { from: 'c1', to: 'api' }, k2: { from: 'c2', to: 'api' }, rc: { from: 'api', to: 'redis' }, q: { from: 'api', to: 'db' } };

  // two lanes for the write strategies (step 3)
  const LANES = {
    n1: { type: 'note', pos: [-372, -150], text: 'Write-through', align: 'start', tone: 'info' },
    a1: { type: 'box', pos: [-200, -80], size: [56, 56, 34], color: 'accent', icon: 'code', label: 'App' },
    r1: { type: 'cache', pos: [0, -80], r: 28, label: 'Cache' },
    d1: { type: 'db', pos: [200, -80], r: 28, h: 48, label: 'Database' },
    n2: { type: 'note', pos: [-372, 40], text: 'Write-back', align: 'start', tone: 'accent' },
    a2: { type: 'box', pos: [-200, 105], size: [56, 56, 34], color: 'accent', icon: 'code', label: 'App' },
    r2: { type: 'cache', pos: [0, 105], r: 28, label: 'Cache' },
    d2: { type: 'db', pos: [200, 105], r: 28, h: 48, label: 'Database' },
  };
  const LANE_LINKS = { w1: { from: 'a1', to: 'r1' }, w2: { from: 'r1', to: 'd1' }, w3: { from: 'a2', to: 'r2' }, w4: { from: 'r2', to: 'd2', dashed: true, anim: true } };

  BK.lesson({
    id: 'cache-writes-invalidation',
    summary: 'A cache is a copy, and copies go stale or fill up. Learn invalidation, write-through vs write-back, eviction, and how to stop a cache stampede.',
    minutes: 9,
    pronounce: { Redis: 'reddis', TTL: 'T T L', TTLs: 'T T Ls' },
    goals: [
      { text: 'Why cached data goes stale, and invalidation on write', step: 2 },
      { text: 'Write-through vs write-back', step: 3 },
      { text: 'Eviction when memory is full: LRU vs LFU', step: 4 },
      { text: 'Cache stampede and how to stop it', step: 6 },
      { text: 'The 30-second interview answer', step: 7 },
    ],
    steps: [
      {
        short: 'Stale read', kind: 'problem', title: 'The stale read: the cache still has the old value',
        body: [
          'Asha changes her email. The API writes the new email to the database, but Redis still holds her old profile under `user:7`.',
          'Her next read is a cache hit, so she sees the old email for as long as the key lives. The cache is a copy, and nobody told the copy that the data changed. Every cache needs a plan for this.',
        ],
        blocks: [{ type: 'callout', tone: 'mistake', text: 'Caching with only a long TTL and no plan for writes: users see their own changes "not saved" and report it as a bug.' }],
        scene: { ents: { ...BASE,
            cOld: { type: 'card', pos: [290, -105], title: 'Redis user:7', icon: 'bolt', color: 'red', lines: ['email: old@mail.in'] },
            cNew: { type: 'card', pos: [290, 85], title: 'Database user 7', icon: 'db', color: 'green', lines: ['email: new@mail.in'] },
            t1: { type: 'tag', of: 'redis', text: 'stale copy', tone: 'bad', dx: -10, dy: -30 } },
          links: LINKS,
          flows: [{ path: ['c1', 'api', 'db'], kind: 'req', label: 'PUT email', back: { kind: 'ok', label: 'saved' }, every: 8.5 },
            { path: ['c1', 'api', 'redis'], kind: 'req', label: 'GET profile', back: { kind: 'fail', label: 'old email' }, delay: 4.2, every: 8.5 }] },
      },
      {
        short: 'Invalidate', kind: 'how', title: 'Invalidate on write: update the database, then delete the key',
        body: [
          'The simplest fix: on every write, first update the database, then **delete** the cached key. That is called **cache invalidation**.',
          'The next read is a miss, so cache-aside loads the new value from the database and fills the cache again. Deleting is simpler and safer than trying to update the copy in place.',
          'Keep the TTL as well: if some code path forgets to delete, the old value still dies on its own.',
        ],
        blocks: [{ type: 'code', lang: 'python', lines: [
          'def update_email(uid, email):',
          '    # 1. write the source of truth',
          '    db.update_user(uid, email=email)',
          '    # 2. drop the old copy',
          '    redis.delete(f"user:{uid}")'] }],
        scene: { ents: { t1: null,
            cOld: { title: 'Redis user:7', color: 'green', lines: ['deleted, then refilled'] },
            redis: { state: 'hl' } },
          flows: [{ path: ['c1', 'api', 'db'], kind: 'req', label: '1 UPDATE', back: { kind: 'ok' }, every: 10 },
            { path: ['api', 'redis'], kind: 'event', label: '2 DEL user:7', delay: 3, every: 10 },
            { path: ['c1', 'api', 'redis'], kind: 'req', label: '3 GET', back: { kind: 'fail', label: 'miss' }, delay: 5, every: 10 },
            { path: ['api', 'db'], kind: 'sql', label: 'SELECT', back: { kind: 'data', label: 'new email' }, delay: 7.4, every: 10 }] },
      },
      {
        short: 'Through vs back', kind: 'compare', title: 'Write-through vs write-back',
        body: [
          '**Write-through**: every write goes to the cache and to the database before the reply. Reads are always fresh, but each write is slower.',
          '**Write-back**, also called write-behind: the write goes only to the cache and the reply comes back at once. The database is updated later, often in batches. Writes are very fast, but if the cache crashes before it saves, those writes are **lost**.',
          'Use write-back only for data you can afford to lose a little of, like view counts.',
        ],
        blocks: [{ type: 'table', head: ['Strategy', 'Writes', 'Risk'], rows: [
          ['Write-through', 'slower', 'none extra: reads always fresh'],
          ['Write-back', 'fastest', 'writes lost if the cache crashes']] }],
        scene: { reset: true, ents: { ...LANES,
            a1: { ...LANES.a1, badge: 'slower' }, a2: { ...LANES.a2, badge: 'fast' },
            t2: { type: 'tag', of: 'd1', text: 'reply after both', tone: 'info', dx: 0, dy: -30 },
            t3: { type: 'tag', of: 'r2', text: 'crash here = writes lost', tone: 'bad', dx: 20, dy: -34 } },
          links: LANE_LINKS,
          flows: [{ path: ['a1', 'r1', 'd1'], kind: 'data', label: 'write', back: { kind: 'ok', label: 'saved' }, every: 6 },
            { path: ['a2', 'r2'], kind: 'data', label: 'write', back: { kind: 'ok', label: 'saved' }, every: 6 },
            { path: ['r2', 'd2'], kind: 'data', label: 'later, batch', delay: 3, every: 6 }] },
      },
      {
        short: 'Eviction', kind: 'how', title: 'When memory is full: eviction',
        body: [
          'A cache lives in RAM, and RAM runs out. When Redis reaches its memory limit, it must **evict**, or remove, keys to make room.',
          '**LRU**, least recently used, removes the key that has not been read for the longest time. **LFU**, least frequently used, removes the key read the fewest times. LRU fits most apps; LFU is better when a few keys stay popular for a long time.',
        ],
        blocks: [
          { type: 'compare', left: { title: 'LRU', items: ['Evicts the key unused the longest', 'Good default for most apps'] }, right: { title: 'LFU', items: ['Evicts the key used the least', 'Keeps long-term favourites'] } },
          { type: 'callout', tone: 'warning', text: 'Redis setting `maxmemory-policy allkeys-lru` is a good default. With `noeviction`, Redis returns errors on writes when memory is full. Same idea as page replacement in the OS course.' },
        ],
        scene: { reset: true, ents: { ...BASE, redis: { ...BASE.redis, state: 'hl', badge: 'RAM full' },
            mem: { type: 'meter', pos: [300, 15], w: 120, value: 1, color: 'red', top: 'Memory 100%' },
            lru: { type: 'card', pos: [290, -125], title: 'Keys by last read', icon: 'clock', color: 'yellow', lines: ['menu:42 · 1 s ago', 'user:7 · 9 s ago', 'feed:3 · 2 min ago', 'menu:9 · 3 h ago ← evict'] } },
          links: LINKS,
          flows: [{ path: ['c1', 'api', 'redis'], kind: 'data', label: 'SET user:8', every: 5 },
            { path: ['redis', 'lru'], kind: 'fail', label: 'evict menu:9', drop: true, delay: 1.8, every: 5 }] },
      },
      {
        short: 'Stampede', kind: 'problem', title: 'Cache stampede: a hot key expires',
        body: [
          'The home page menu `menu:42` is read thousands of times a second. Its TTL runs out. In that same moment, every request misses, and every one of them goes to the database to rebuild the same value.',
          'The database is flooded with identical queries and slows down or falls over. This is a **cache stampede**, also called the thundering herd. Many keys expiring at the same time cause the same flood.',
        ],
        blocks: [{ type: 'callout', tone: 'insight', text: 'The busier the key, the bigger the herd. That is why the most popular data is the most dangerous to let expire.' }],
        scene: { ents: { mem: null, lru: null, redis: { badge: 'expired' },
            db: { state: 'bad', badge: 'overload' },
            t4: { type: 'tag', of: 'redis', text: 'menu:42 expired', tone: 'bad', dx: 40, dy: -40 } },
          flows: [{ path: ['c1', 'api', 'redis'], kind: 'fail', count: 4, gap: 0.25, labels: ['miss'], every: 4.4 },
            { path: ['c2', 'api', 'redis'], kind: 'fail', count: 3, gap: 0.25, labels: ['miss'], delay: 0.3, every: 4.4 },
            { path: ['api', 'db'], kind: 'sql', count: 7, gap: 0.18, labels: ['SELECT'], delay: 1.6, every: 4.4 }] },
      },
      {
        short: 'Stop the herd', kind: 'how', title: 'Stop the herd: one rebuilder and jittered TTLs',
        body: [
          'Let only **one** request rebuild the value. The first one that misses takes a short lock in Redis. It reads the database and refills the key. The others wait a moment and then read the fresh value, or are served the old one meanwhile.',
          'Also add **jitter** to TTLs: a few random seconds each, so many keys do not expire together. Very hot keys can be refreshed just before they expire.',
        ],
        blocks: [{ type: 'steps', items: [
          'First miss takes a lock: `SET lock:menu:42 1 NX EX 10`',
          'Only that request queries the database and refills `menu:42`',
          'Everyone else waits briefly, then reads the cache',
          'TTL = 300 s + random 0–60 s, so keys expire at different times'] }],
        scene: { ents: { t4: null, redis: { state: 'hl', badge: 'lock' },
            db: { state: 'good' },
            t5: { type: 'tag', of: 'redis', text: 'one rebuilder holds the lock', tone: 'good', dx: 40, dy: -40 },
            t6: { type: 'tag', of: 'api', text: 'others wait', tone: 'info', dx: 0, dy: -30 } },
          flows: [{ path: ['c1', 'api'], kind: 'job', count: 4, gap: 0.25, labels: ['wait'], hold: 1.4, every: 6 },
            { path: ['api', 'redis'], kind: 'auth', label: 'SET lock NX', delay: 0.6, every: 6 },
            { path: ['api', 'db'], kind: 'sql', label: '1 SELECT', back: { kind: 'data' }, delay: 1.6, every: 6 },
            { path: ['api', 'redis'], kind: 'data', label: 'SET menu:42', delay: 3.6, every: 6 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['When you mention a cache, expect the follow-up: how do you keep it correct? Answer with invalidation, the write strategy, eviction, and the stampede fix.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'Cache invalidation means removing or updating a cached copy when the source data changes, so readers do not see stale values.' },
          { type: 'say', title: '30-second answer', text: 'I use cache-aside: on a write I update the database and then delete the key, and every key also has a TTL as a safety net. Write-through keeps the cache always fresh at the cost of slower writes; write-back is fastest but can lose data if the cache crashes. When memory is full, Redis evicts keys, usually by LRU. For hot keys I prevent a stampede with a lock so only one request rebuilds, plus jitter on TTLs.' },
          { type: 'qa', items: [
            { q: 'Write-through vs write-back?', a: 'Write-through writes cache and database before replying: fresh, slower writes. Write-back writes the cache now and the database later: fastest, but data can be lost.' },
            { q: 'LRU vs LFU?', a: 'LRU evicts the key unused the longest; LFU evicts the key used the least.' },
            { q: 'What is a cache stampede?', a: 'A hot key expires and many requests rebuild it from the database at once. Fix with a lock (one rebuilder) and TTL jitter.' }] },
        ],
        scene: { ents: { t5: null, t6: null, redis: { state: 'hl' } },
          flows: [{ path: ['c1', 'api', 'db'], kind: 'req', label: 'UPDATE', back: { kind: 'ok' }, every: 7 },
            { path: ['api', 'redis'], kind: 'event', label: 'DEL key', delay: 2.6, every: 7 },
            { path: ['c2', 'api', 'redis'], kind: 'req', label: 'GET', back: { kind: 'ok', label: 'fresh' }, delay: 4.4, every: 7 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['A cache is fast only if it is also correct. Pick how writes reach it, how it frees memory, and how it survives a hot key expiring.'],
        blocks: [{ type: 'checklist', items: [
          'On a write: update the database, then delete the key. Keep a TTL as a safety net.',
          'Write-through: fresh reads, slower writes. Write-back: fastest, can lose data.',
          'Full memory means eviction: LRU (least recently used) or LFU (least frequently used).',
          'A hot key expiring can stampede the database.',
          'Stop it with one rebuilder (a lock) and random jitter on TTLs.'] }],
        scene: { ents: { redis: { state: 'good' }, db: { state: 'good' } },
          flows: [{ path: ['c1', 'api', 'redis'], kind: 'req', label: 'read', back: { kind: 'ok', label: 'hit' }, every: 5 },
            { path: ['c2', 'api', 'db'], kind: 'req', label: 'write', back: { kind: 'ok' }, delay: 2.5, every: 5 }] },
      },
    ],
  });
})();
