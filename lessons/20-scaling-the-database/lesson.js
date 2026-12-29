/* Lesson 20: Scaling the Database: Replicas and Sharding (research: notes/research/R3-scale-design.md, lesson L5) */
(() => {
  // replicas picture: API on the left, primary at the top, two replicas below and right
  const REP = {
    api: { type: 'server', pos: [-270, 15], size: [64, 64], units: 3, label: 'API servers', sub: '3 copies' },
    primary: { type: 'db', pos: [-30, -95], r: 34, label: 'Primary', sub: 'all writes' },
    r1: { type: 'db', pos: [-30, 125], r: 30, label: 'Replica 1', sub: 'reads' },
    r2: { type: 'db', pos: [205, 15], r: 30, label: 'Replica 2', sub: 'reads' },
  };
  const REP_LINKS = {
    w: { from: 'api', to: 'primary' }, l1: { from: 'api', to: 'r1' }, l2: { from: 'api', to: 'r2' },
    c1: { from: 'primary', to: 'r1', dashed: true, anim: true, color: 'purple' },
    c2: { from: 'primary', to: 'r2', dashed: true, anim: true, color: 'purple' },
  };
  // shards picture: API -> shard router -> shards on a diagonal row
  const SH = {
    api: { type: 'server', pos: [-285, 45], size: [64, 64], units: 3, label: 'API servers', sub: '3 copies' },
    router: { type: 'box', pos: [-120, 45], size: [58, 58, 30], color: 'purple', icon: 'hash', label: 'Shard router', sub: 'user_id % N' },
    s0: { type: 'db', pos: [20, 115], r: 28, label: 'Shard 0' },
    s1: { type: 'db', pos: [120, 55], r: 28, label: 'Shard 1' },
    s2: { type: 'db', pos: [220, -5], r: 28, label: 'Shard 2' },
  };
  const SH_LINKS = { a: { from: 'api', to: 'router' }, x0: { from: 'router', to: 's0' }, x1: { from: 'router', to: 's1' }, x2: { from: 'router', to: 's2' } };

  BK.lesson({
    id: 'scaling-the-database',
    summary: 'When one database cannot keep up: copy it for reads with replicas, live with replication lag, and split it with sharding when writes or size outgrow one machine.',
    minutes: 9,
    pronounce: { CAP: 'cap' },
    goals: [
      { text: 'The order: cache, then replicas, then shards', step: 1 },
      { text: 'Read replicas and replication lag', step: 3 },
      { text: 'Strong vs eventual consistency, per feature', step: 4 },
      { text: 'Sharding and choosing a shard key', step: 5 },
      { text: 'Why consistent hashing exists', step: 6 },
    ],
    steps: [
      {
        short: 'The last bottleneck', kind: 'why', title: 'One database cannot keep up',
        body: [
          'You scaled the API servers out and added a cache. But every write and every cache miss still lands on **one** database. It is the last single bottleneck.',
          'The usual order of fixes: first cache hot reads, then add **read replicas** for more read capacity, and only when writes or data size outgrow one machine, **shard**. Each step adds complexity, so do not jump ahead.',
        ],
        blocks: [
          { type: 'layers', items: [{ title: '1. Cache', sub: 'lessons 17 and 18' }, { title: '2. Read replicas', sub: 'more reads', hl: true }, { title: '3. Sharding', sub: 'more writes and storage' }] },
          { type: 'callout', tone: 'note', text: 'How replication and partitioning work inside the database is in the DBMS course. Here: what your backend must do about them.' },
        ],
        scene: { ents: { api: REP.api, primary: { ...REP.primary, label: 'Database', sub: 'reads + writes', state: 'bad', badge: 'CPU 95%' } },
          links: { w: REP_LINKS.w },
          flows: [{ path: ['api', 'primary'], kind: 'req', count: 5, gap: 0.25, labels: ['read'], every: 3.4 },
            { path: ['api', 'primary'], kind: 'data', count: 2, gap: 0.4, labels: ['write'], delay: 1.6, every: 3.4 }] },
      },
      {
        short: 'Read replicas', kind: 'how', title: 'Read replicas: one primary for writes, copies for reads',
        body: [
          'Keep one **primary** database that takes every write. It streams its changes to one or more **replicas**, read-only copies of the same data.',
          'Most apps read far more than they write, so sending reads to replicas multiplies read capacity. The app, or its ORM, routes each query: writes to the primary, reads to a replica.',
        ],
        blocks: [{ type: 'code', lang: 'python', caption: 'Two connection pools: one per role.', lines: [
          'def get_order(oid):      # read',
          '    return replica.get(oid)',
          '',
          'def place_order(order):  # write',
          '    primary.insert(order)'] }],
        scene: { ents: { primary: { ...REP.primary, state: 'hl' }, r1: REP.r1, r2: REP.r2 },
          links: REP_LINKS,
          flows: [{ path: ['api', 'primary'], kind: 'data', label: 'INSERT', back: { kind: 'ok' }, every: 6 },
            { path: ['primary', 'r1'], kind: 'event', label: 'copy', delay: 1.6, every: 6 },
            { path: ['primary', 'r2'], kind: 'event', label: 'copy', delay: 1.6, every: 6 },
            { path: ['api', 'r1'], kind: 'req', label: 'SELECT', back: { kind: 'res' }, delay: 0.5, every: 3 },
            { path: ['api', 'r2'], kind: 'req', label: 'SELECT', back: { kind: 'res' }, delay: 1.8, every: 3 }] },
      },
      {
        short: 'Replication lag', kind: 'problem', title: 'Replication lag: the replica is a little behind',
        body: [
          'Replicas are usually updated **asynchronously**: the primary confirms the write first and copies it a moment later. That delay is **replication lag**. It is normally small, but it grows under heavy load and with more replicas.',
          'The classic bug: Asha renames her shop, the page reloads, the read goes to a replica that has not caught up, and she sees the old name. The fix is **read-your-writes**: for a short time after a user writes, send that user\'s reads to the primary.',
        ],
        blocks: [{ type: 'callout', tone: 'tip', text: 'Read-your-writes: remember "user 7 wrote at 10:02:05" and route their reads to the primary for a few seconds.' }],
        scene: { ents: { r1: { state: 'bad', badge: '2 s behind' },
            card: { type: 'card', pos: [205, -135], title: 'Asha renames her shop', icon: 'clock', color: 'red', lines: ['primary:   "Asha Sweets"', 'replica 1: "Asha Stores"  (old)'] } },
          flows: [{ path: ['api', 'primary'], kind: 'data', label: 'UPDATE name', back: { kind: 'ok', label: 'saved' }, every: 8 },
            { path: ['primary', 'r1'], kind: 'event', label: 'copying…', speed: 55, delay: 1.5, every: 8 },
            { path: ['api', 'r1'], kind: 'req', label: 'SELECT name', back: { kind: 'fail', label: 'old name' }, delay: 3, every: 8 }] },
      },
      {
        short: 'Strong vs eventual', kind: 'tradeoff', title: 'Strong or eventual consistency, per feature',
        body: [
          '**Strong consistency**: every read sees the latest write. **Eventual consistency**: reads may be briefly old, but all copies agree soon. You do not choose once for the whole app; you choose per feature.',
          'A wallet balance or a seat booking must be exact, so read it from the primary. A like count or a list of reviews can be a second old, so a replica is fine.',
        ],
        blocks: [
          { type: 'table', head: ['Feature', 'Read from'], rows: [['Wallet balance, seat booking', 'primary (strong)'], ['Like count, reviews, feed', 'replica (eventual)']] },
          { type: 'callout', tone: 'note', text: '**CAP** (DBMS course) in one line: when the network splits, a distributed database must choose consistency or availability. **Failover**: if the primary dies, a replica is promoted to be the new primary.' },
        ],
        scene: { ents: { card: null, primary: { ...REP.primary, state: 'hl' },
            t1: { type: 'tag', of: 'primary', text: 'balance: exact (strong)', tone: 'info', dx: 150, dy: -10 },
            t2: { type: 'tag', of: 'r2', text: 'likes: a bit old is fine', tone: 'good', dx: 40, dy: -36 } },
          flows: [{ path: ['api', 'primary'], kind: 'req', label: 'GET balance', back: { kind: 'ok', label: '₹1,240' }, every: 6 },
            { path: ['api', 'r2'], kind: 'req', label: 'GET likes', back: { kind: 'data', label: '1.2k' }, delay: 3, every: 6 }] },
      },
      {
        short: 'Sharding', kind: 'how', title: 'Sharding: split the data across databases',
        body: [
          'When writes or data size outgrow one primary, **shard**: split the rows across several databases. A **shard key**, such as `user_id`, decides where each row lives, for example `user_id % 3`.',
          'Each shard holds a third of the users and takes a third of the writes. Pick the key with care. A bad key makes one **hot shard** take most of the traffic, and a query that needs every shard, like a report across all users, becomes slow and complex.',
        ],
        blocks: [{ type: 'compare',
          left: { title: 'Good shard key', items: ['Spreads rows and traffic evenly', 'Most queries need one shard', 'Example: user_id for a user\'s orders'] },
          right: { title: 'Bad shard key', items: ['Country: one hot shard for India', 'Created date: all new writes hit one shard', 'Forces queries across all shards'] } }],
        scene: { reset: true, ents: { ...SH, router: { ...SH.router, state: 'hl' },
            keys: { type: 'card', pos: [-215, -110], title: 'shard = user_id % 3', icon: 'hash', color: 'purple', lines: ['user 9 → 9 % 3 = 0', 'user 7 → 7 % 3 = 1', 'user 5 → 5 % 3 = 2'] } },
          links: SH_LINKS,
          flows: [{ path: ['api', 'router', 's0'], kind: 'req', label: 'user 9', back: { kind: 'res' }, every: 6 },
            { path: ['api', 'router', 's1'], kind: 'req', label: 'user 7', back: { kind: 'res' }, delay: 2, every: 6 },
            { path: ['api', 'router', 's2'], kind: 'req', label: 'user 5', back: { kind: 'res' }, delay: 4, every: 6 }] },
      },
      {
        short: 'Adding a shard', kind: 'depth', title: 'Adding a shard: modulo vs consistent hashing',
        body: [
          'With `user_id % N`, going from 3 shards to 4 changes the shard of about three keys in every four. Almost all the data has to move.',
          '**Consistent hashing** places shards and keys on a ring; each key belongs to the next shard around the ring. A new shard takes over only its own slice, so only about one key in N moves. You rarely need the details in an interview: know that it exists and why.',
        ],
        blocks: [{ type: 'compare',
          left: { title: 'user_id % N', items: ['3 → 4 shards: about 3 in 4 keys move', 'Simple to understand'] },
          right: { title: 'Consistent hashing', items: ['3 → 4 shards: about 1 in 4 keys move', 'Used by many distributed stores and caches'] } }],
        scene: { ents: { keys: null, router: { state: null, sub: 'hash ring' },
            s3: { type: 'db', pos: [320, -65], r: 28, label: 'Shard 3', sub: 'new', state: 'hl' },
            m1: { type: 'meter', pos: [-215, -175], w: 170, value: 0.75, color: 'red', top: '% N: about 75% of keys move' },
            m2: { type: 'meter', pos: [-215, -115], w: 170, value: 0.25, color: 'green', top: 'Ring: about 25% move' } },
          links: { x3: { from: 'router', to: 's3' } },
          flows: [{ path: ['s2', 's3'], kind: 'event', label: 'its slice', every: 4 },
            { path: ['api', 'router', 's3'], kind: 'req', label: 'user 12', back: { kind: 'res' }, delay: 1.6, every: 4 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['Replication and sharding are asked on more than half of the system design lists. Keep the two apart: replicas copy, shards split.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'Replication copies the same data to several databases, so reads scale and a copy can take over if the primary fails. Sharding splits the data across databases by a key, so writes and storage scale.' },
          { type: 'say', title: '30-second answer', text: 'I scale a database in steps. First a cache. Then read replicas: the primary takes writes and copies them asynchronously to replicas that serve reads, so I handle replication lag, for example by reading a user\'s own writes from the primary. Exact data like balances is read from the primary; the rest can be eventually consistent. When writes or data size outgrow one machine, I shard by a key such as user_id, avoiding hot shards and cross-shard queries, and consistent hashing keeps data movement small when shards are added.' },
          { type: 'qa', items: [
            { q: 'Replication vs sharding?', a: 'Replication: full copies, scales reads and gives failover. Sharding: each database holds a part, scales writes and storage.' },
            { q: 'What is replication lag?', a: 'The delay before a write on the primary reaches a replica; reads there can return old data meanwhile.' },
            { q: 'How do you pick a shard key?', a: 'One that spreads data and traffic evenly and keeps most queries on one shard, such as user_id.' }] },
        ],
        scene: { ents: { m1: null, m2: null, s3: { state: null, sub: null } },
          flows: [{ path: ['api', 'router', 's0'], kind: 'req', label: 'user 9', back: { kind: 'res' }, every: 6 },
            { path: ['api', 'router', 's1'], kind: 'req', label: 'user 7', back: { kind: 'res' }, delay: 1.5, every: 6 },
            { path: ['api', 'router', 's3'], kind: 'req', label: 'user 12', back: { kind: 'res' }, delay: 3, every: 6 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['Scale the database last and in steps: copies for reads, splits for writes, and always know which reads must be exact.'],
        blocks: [{ type: 'checklist', items: [
          'Order: cache, then read replicas, then sharding.',
          'Primary takes writes; replicas serve reads and lag a little behind.',
          'Read-your-writes: send a user\'s reads to the primary right after they write.',
          'Strong for balances and bookings; eventual is fine for likes and feeds.',
          'Shard by a key that spreads load; consistent hashing moves fewer keys.'] }],
        scene: { ents: { router: { state: 'hl' } },
          flows: [{ path: ['api', 'router', 's2'], kind: 'req', label: 'user 5', back: { kind: 'res' }, every: 5 },
            { path: ['api', 'router', 's3'], kind: 'req', label: 'user 12', back: { kind: 'res' }, delay: 2.5, every: 5 }] },
      },
    ],
  });
})();
