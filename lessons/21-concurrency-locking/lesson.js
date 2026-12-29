/* Lesson 21: Two Requests, One Row: Optimistic vs Pessimistic Locking (research: notes/research/R3-scale-design.md, lesson L6) */
(() => {
  // two users -> two servers -> one database row
  const BASE = {
    ca: { type: 'laptop', pos: [-320, -60], label: 'Asha' },
    cb: { type: 'laptop', pos: [-320, 95], label: 'Rahul' },
    sa: { type: 'server', pos: [-120, -60], size: [60, 60], units: 2, label: 'Server A' },
    sb: { type: 'server', pos: [-120, 95], size: [60, 60], units: 2, label: 'Server B' },
    db: { type: 'db', pos: [110, 15], r: 34, label: 'PostgreSQL' },
  };
  const LINKS = { la: { from: 'ca', to: 'sa' }, lb: { from: 'cb', to: 'sb' }, da: { from: 'sa', to: 'db' }, db: { from: 'sb', to: 'db' } };
  const ROW = { type: 'card', pos: [280, 10], title: 'trips row 12', icon: 'db', color: 'blue', lines: ['seats_left = 1', 'version = 7'] };
  const A = ['ca', 'sa', 'db'], B = ['cb', 'sb', 'db'];

  BK.lesson({
    id: 'concurrency-locking',
    summary: 'Two requests read the same row, both decide, both write: one update is lost. Lock first, check a version, or let one atomic statement decide.',
    minutes: 8,
    pronounce: { PostgreSQL: 'Postgres', NX: 'N X' },
    goals: [
      { text: 'How a race causes a lost update (double booking)', step: 1 },
      { text: 'Pessimistic locking with SELECT FOR UPDATE', step: 2 },
      { text: 'Optimistic locking with a version column', step: 3 },
      { text: 'When to use which, and the atomic-update shortcut', step: 5 },
      { text: 'What a distributed lock is', step: 6 },
    ],
    steps: [
      {
        short: 'Lost update', kind: 'problem', title: 'Two users, one seat: the lost update',
        body: [
          'Asha and Rahul tap Book on the last seat of a bus at the same moment. Their requests land on two servers. Each server reads the row, sees one seat left, and writes zero plus a booking.',
          'Both succeed, and the seat is sold twice. The second write silently overwrote the first. This race is called a **lost update**. It happens whenever code reads, checks, then writes, and another request slips in between.',
        ],
        blocks: [
          { type: 'table', head: ['Time', 'Server A (Asha)', 'Server B (Rahul)'], rows: [['1', 'reads: 1 left', ''], ['2', '', 'reads: 1 left'], ['3', 'writes 0, books', ''], ['4', '', 'writes 0, books']] },
          { type: 'callout', tone: 'note', text: 'Race conditions and mutexes are in the OS course. Here the shared thing is a database row, and the two "threads" are requests on different servers.' },
        ],
        scene: { ents: { ...BASE, row: { ...ROW, color: 'red', lines: ['seats_left = 0', 'booked by: Asha AND Rahul'] },
            t1: { type: 'tag', of: 'db', text: 'sold twice', tone: 'bad', dx: 0, dy: -30 } },
          links: LINKS,
          flows: [{ path: A, kind: 'req', label: 'read: 1 left', back: { kind: 'ok', label: 'booked' }, every: 6 },
            { path: B, kind: 'req', label: 'read: 1 left', back: { kind: 'ok', label: 'booked' }, delay: 0.3, every: 6 }] },
      },
      {
        short: 'Pessimistic', kind: 'how', title: 'Pessimistic locking: lock the row first',
        body: [
          '**Pessimistic locking** assumes a clash will happen, so it locks first. Inside a transaction, `SELECT ... FOR UPDATE` locks the row. Rahul\'s request asks for the same row and **waits** until Asha\'s transaction commits. Then he reads zero seats left and gets a clean "sold out".',
          'Safe and simple. The price: waiting requests hold connections, and two transactions that lock rows in opposite order can **deadlock**.',
        ],
        blocks: [{ type: 'code', lang: 'sql', lines: [
          'BEGIN;',
          'SELECT seats_left FROM trips',
          '  WHERE id = 12 FOR UPDATE;',
          '-- app checks seats_left > 0',
          'UPDATE trips SET seats_left = 0',
          '  WHERE id = 12;',
          'COMMIT;  -- releases the lock'] }],
        scene: { ents: { t1: null, row: { ...ROW, icon: 'lock', color: 'yellow', title: 'row 12: locked by A' },
            db: { state: 'hl' },
            t2: { type: 'tag', of: 'sb', text: 'waits for the lock', tone: 'info', dx: 90, dy: 20 } },
          flows: [{ path: A, kind: 'auth', label: 'FOR UPDATE', back: { kind: 'ok', label: 'booked' }, every: 7 },
            { path: B, kind: 'job', label: 'FOR UPDATE', hold: 2.6, back: { kind: 'fail', label: 'sold out' }, delay: 0.4, every: 7 }] },
      },
      {
        short: 'Optimistic', kind: 'how', title: 'Optimistic locking: check a version when you write',
        body: [
          '**Optimistic locking** assumes clashes are rare, so it does not lock. Each row has a `version` number. Read the row with its version. When you write, add a condition: only if the version is still the one you read, and bump it.',
          'If someone else wrote first, your update changes **0 rows**. Then retry with fresh data, or tell the user with `409 Conflict`.',
        ],
        blocks: [{ type: 'code', lang: 'sql', lines: [
          'UPDATE trips',
          'SET seats_left = 0, version = 8',
          'WHERE id = 12 AND version = 7;',
          '-- 1 row updated: you won',
          '-- 0 rows: someone was first → 409'] }],
        scene: { ents: { t2: null, row: { ...ROW, color: 'green', title: 'row 12', lines: ['seats_left = 0', 'version = 7 → 8'] },
            t3: { type: 'tag', of: 'sb', text: '0 rows → 409 Conflict', tone: 'bad', dx: 100, dy: 20 } },
          flows: [{ path: A, kind: 'data', label: 'WHERE v = 7', back: { kind: 'ok', label: '1 row' }, every: 7 },
            { path: B, kind: 'data', label: 'WHERE v = 7', back: { kind: 'fail', label: '0 rows: 409' }, delay: 2.2, every: 7 }] },
      },
      {
        short: 'Which one', kind: 'tradeoff', title: 'Which one to use',
        body: [
          'Use **pessimistic** locking when clashes are frequent and a retry is costly: the last seats of a popular show, a busy wallet.',
          'Use **optimistic** locking when clashes are rare: editing a profile, changing an order note. It never blocks, and the rare loser simply retries. Under heavy contention it wastes work, because most attempts fail and retry.',
        ],
        blocks: [{ type: 'compare',
          left: { title: 'Pessimistic (lock first)', items: ['Many clashes on the same row', 'Others wait; risk of deadlock', 'SELECT ... FOR UPDATE'] },
          right: { title: 'Optimistic (version check)', items: ['Clashes are rare', 'No waiting; the loser retries or gets 409', 'version column in the WHERE'] } }],
        scene: { ents: { t3: null, row: { ...ROW, icon: 'lock', color: 'yellow', title: 'trip 12 (hot)', lines: ['many buyers', 'lock first'] },
            row2: { type: 'card', pos: [280, 125], title: 'profile 7 (calm)', icon: 'check', color: 'green', lines: ['rare edits', 'version check'] } },
          flows: [{ path: A, kind: 'req', count: 3, gap: 0.3, labels: ['book'], every: 4 },
            { path: B, kind: 'req', count: 3, gap: 0.3, labels: ['book'], delay: 0.2, every: 4 },
            { path: B, kind: 'data', label: 'edit profile', delay: 2.4, every: 8 }] },
      },
      {
        short: 'Atomic update', kind: 'how', title: 'Often simplest: let one statement decide',
        body: [
          'Many races need no explicit lock. Let the database check and write in **one atomic statement**: decrement the seats only where seats are still left. If it changes 0 rows, the trip is full.',
          'For rules like "one booking per seat", add a **unique constraint**. The second insert fails whatever the code does, and you return 409. The database enforces it, so it holds even across many servers.',
        ],
        blocks: [
          { type: 'code', lang: 'sql', lines: [
            'UPDATE trips',
            'SET seats_left = seats_left - 1',
            'WHERE id = 12 AND seats_left > 0;',
            '-- 0 rows updated = sold out'] },
          { type: 'code', lang: 'sql', lines: ['ALTER TABLE bookings', '  ADD UNIQUE (trip_id, seat_no);'] },
        ],
        scene: { ents: { row2: null, row: { ...ROW, icon: 'check', color: 'green', title: 'row 12', lines: ['seats_left = 0', 'one booking only'] },
            db: { state: 'good' },
            t4: { type: 'tag', of: 'db', text: 'check + write in one step', tone: 'good', dx: 0, dy: -30 } },
          flows: [{ path: A, kind: 'sql', label: 'left - 1', back: { kind: 'ok', label: '1 row' }, every: 6 },
            { path: B, kind: 'sql', label: 'left - 1', back: { kind: 'fail', label: '0 rows: full' }, delay: 0.4, every: 6 }] },
      },
      {
        short: 'Distributed lock', kind: 'depth', title: 'When it is not a row: a distributed lock',
        body: [
          'Sometimes the shared thing is not one row: only one server may run the nightly report, or call a payment provider for the same order. Servers do not share memory, so they agree through a shared store. That is a **distributed lock**.',
          'In Redis, `SET` with `NX` succeeds for only one caller. The expiry makes sure a crashed holder cannot block everyone forever. Know the idea; production-grade locks have more edge cases.',
        ],
        blocks: [{ type: 'code', lang: 'bash', caption: '`NX`: only if the key does not exist. `EX 30`: it expires after 30 seconds.', lines: [
          'SET lock:report owner-A NX EX 30',
          '# OK   -> A holds the lock',
          '# nil  -> someone else has it'] }],
        scene: { ents: { t4: null, db: { state: 'dim' }, row: { state: 'dim' },
            redis: { type: 'cache', pos: [110, -150], r: 30, label: 'Redis', sub: 'lock:report', state: 'hl' },
            t5: { type: 'tag', of: 'redis', text: 'one owner, expires in 30 s', tone: 'info', dx: 165, dy: 10 } },
          links: { ra: { from: 'sa', to: 'redis' }, rb: { from: 'sb', to: 'redis' } },
          flows: [{ path: ['sa', 'redis'], kind: 'auth', label: 'SET NX', back: { kind: 'ok', label: 'OK' }, every: 6 },
            { path: ['sb', 'redis'], kind: 'auth', label: 'SET NX', back: { kind: 'fail', label: 'nil' }, delay: 0.5, every: 6 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['Booking, payments and inventory questions all hide this race. Name it, then give the fix that fits the contention.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'Pessimistic locking locks a row before changing it, so others wait. Optimistic locking does not lock; it checks a version on write and fails or retries if someone changed the row first.' },
          { type: 'say', title: '30-second answer', text: 'When two requests read, check and write the same row, one update can be lost, like a seat sold twice. With many clashes I lock first using SELECT FOR UPDATE in a transaction, keeping it short to avoid deadlocks. With rare clashes I use a version column and update only where the version matches; zero rows means retry or 409. Often a single conditional UPDATE or a unique constraint is enough. Across servers, for non-database work, a Redis lock with NX and an expiry.' },
          { type: 'qa', items: [
            { q: 'Optimistic vs pessimistic?', a: 'Pessimistic locks first (others wait); optimistic checks a version on write (loser retries). Pick by how often clashes happen.' },
            { q: 'How do you stop double booking?', a: 'An atomic conditional UPDATE or SELECT FOR UPDATE, plus a unique constraint on (trip, seat).' },
            { q: 'Why does a distributed lock need an expiry?', a: 'So a server that crashes while holding it cannot block everyone forever.' }] },
        ],
        scene: { ents: { t5: null, redis: { state: null }, db: { state: 'hl' }, row: { state: null } },
          flows: [{ path: A, kind: 'sql', label: 'left - 1', back: { kind: 'ok', label: 'booked' }, every: 6 },
            { path: B, kind: 'sql', label: 'left - 1', back: { kind: 'fail', label: 'sold out' }, delay: 0.4, every: 6 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['A race needs only two requests and one row. Decide who wins inside the database, not in two separate servers.'],
        blocks: [{ type: 'checklist', items: [
          'Read, check, write from two requests at once loses an update.',
          'Pessimistic: SELECT ... FOR UPDATE; others wait (watch for deadlocks).',
          'Optimistic: version column in the WHERE; 0 rows means retry or 409.',
          'Often enough: one conditional UPDATE, or a unique constraint.',
          'Across servers for non-database work: a Redis lock with NX and an expiry.'] }],
        scene: { ents: { db: { state: 'good' } },
          flows: [{ path: A, kind: 'sql', label: 'book', back: { kind: 'ok', label: 'booked' }, every: 6 },
            { path: B, kind: 'sql', label: 'book', back: { kind: 'fail', label: '409' }, delay: 0.4, every: 6 }] },
      },
    ],
  });
})();
