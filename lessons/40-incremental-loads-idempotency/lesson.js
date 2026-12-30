/* Lesson 40: Incremental Loads, CDC and Idempotent Re-Runs (research: notes/research/R4-data-eng.md L9 + notes/research/lessons/40-incremental-loads-idempotency.md) */
(() => {
  // --- batch lane (y = -40): UPI database → hourly load job → warehouse ---
  const BATCH = {
    src: { type: 'db', pos: [-300, -40], r: 23, h: 40, color: 'blue', label: 'UPI DB', sub: 'PostgreSQL' },
    job: { type: 'box', pos: [-60, -40], size: [60, 60, 40], color: 'accent', icon: 'clock', label: 'Hourly load' },
    wh: { type: 'db', pos: [200, -40], r: 30, h: 52, color: 'purple', label: 'Warehouse', sub: 'txns table' },
  };
  const BATCH_LINKS = { b1: { from: 'src', to: 'job' }, b2: { from: 'job', to: 'wh' } };
  // --- CDC lane (y = 100): database log → Debezium → Kafka → warehouse ---
  const CDC = {
    wal: { type: 'queue', pos: [-300, 100], items: ['D', 'U', 'I'], cell: 22, itemColor: 'yellow', label: 'WAL / binlog' },
    dbz: { type: 'box', pos: [-120, 100], size: [56, 56, 36], color: 'teal', icon: 'eye', label: 'Debezium' },
    kq: { type: 'queue', pos: [60, 100], items: ['', '', '', ''], cell: 20, itemColor: 'purple', label: 'Kafka topic' },
  };
  const CDC_LINKS = { c0: { from: 'src', to: 'wal', dashed: true }, c1: { from: 'wal', to: 'dbz' }, c2: { from: 'dbz', to: 'kq' }, c3: { from: 'kq', to: 'wh' } };
  const NO_CDC = { wal: null, dbz: null, kq: null };
  const TABLE = (title, lines, color, pos = [215, 172]) => ({ type: 'card', pos, title, icon: 'list', color, lines });

  BK.lesson({
    id: 'incremental-loads-idempotency',
    summary: 'Load only what changed, with a watermark or change data capture, and write it so that retries, backfills and duplicate events never count a payment twice.',
    minutes: 9,
    pronounce: { UPI: 'U P I', Debezium: 'Dee-bee-zium', WAL: 'wall', binlog: 'bin log', updated_at: 'updated at', txn_id: 'transaction I D', ROW_NUMBER: 'row number', upsert: 'up-sert' },
    goals: [
      { text: 'Full vs incremental loads', step: 1 },
      { text: 'Watermarks, their gaps, late-arriving rows', step: 2 },
      { text: 'Change data capture from the database log', step: 3 },
      { text: 'Why re-runs create duplicates', step: 4 },
      { text: 'Idempotent writes: MERGE, partition overwrite', step: 5 },
      { text: 'Exactly-once results on at-least-once delivery', step: 6 },
    ],
    steps: [
      {
        short: 'Full vs incremental', kind: 'concept', title: 'Full vs incremental loads',
        body: [
          'A UPI app records millions of payments a day, and the warehouse must be updated every hour. A **full load** copies the whole transactions table each time: simple and always consistent, but slower and costlier as the table grows.',
          'An **incremental load** copies only rows that are new or changed since the last run. It is fast and cheap, but it must know exactly what changed, and it must never count a payment twice.',
        ],
        blocks: [
          { type: 'compare', left: { title: 'Full load', items: ['Copy everything', 'Simple, always consistent', 'Fine for small tables'] }, right: { title: 'Incremental load', items: ['Copy only what changed', 'Fast and cheap at scale', 'Needs a watermark or CDC'] } },
        ],
        scene: { ents: { ...BATCH,
            plan: { type: 'card', pos: [-60, -125], title: 'Every hour', icon: 'clock', color: 'accent', lines: ['full: reload every row', 'incremental: only new + changed'] } },
          links: BATCH_LINKS,
          flows: [
            { path: ['src', 'job', 'wh'], kind: 'data', label: 'full: all rows', speed: 110, every: 9 },
            { path: ['src', 'job', 'wh'], kind: 'ok', label: 'last hour only', delay: 5, speed: 320, every: 9 }] },
      },
      {
        short: 'Watermark', kind: 'how', title: 'Watermarks: remember where you stopped',
        body: [
          'The simplest incremental load keeps a **watermark** (high-water mark): the latest `updated_at` already loaded. Each run reads rows changed after it, loads them, and saves the new watermark only after the load succeeds.',
          'Two gaps. A row deleted in the source just disappears, so the query never sees the delete. And a row can commit late with an older timestamp; re-reading a small overlap window and merging on the key catches such **late-arriving** rows.',
        ],
        blocks: [{ type: 'code', lang: 'sql', lines: [
          'SELECT * FROM transactions',
          'WHERE updated_at >  :last_watermark',
          '  AND updated_at <= :run_end;',
          '-- after success: save :run_end'] }],
        scene: { ents: { job: { badge: 'last 10:00', state: 'hl' },
            plan: { title: 'Watermark (high-water mark)', lines: ['saved: last = 10:00', 'read: updated_at > 10:00'] },
            del: { type: 'tag', of: 'src', text: 'deleted rows: never seen', dx: 20, dy: -34, tone: 'bad' } },
          flows: [
            { path: ['src', 'job', 'wh'], kind: 'ok', label: 'rows since 10:00', every: 7 },
            { path: ['wh', 'job'], kind: 'token', label: 'save 11:00', delay: 3.2, every: 7 }] },
      },
      {
        short: 'CDC', kind: 'how', title: 'CDC: read the database\'s own change log',
        body: [
          'Every database writes each change to a log before applying it: the **WAL** in PostgreSQL, the **binlog** in MySQL. **Change data capture** (CDC) reads that log instead of querying the table.',
          '**Debezium** is the common tool: a connector reads the log and publishes every insert, update and delete as an event, by default to one Kafka topic per table. It captures deletes and old values, avoids the load of constant polling, and needs no `updated_at` column.',
        ],
        blocks: [
          { type: 'compare', left: { title: 'Query-based', items: ['Polls for changed rows', 'Misses hard deletes'] }, right: { title: 'Log-based (Debezium)', items: ['Reads the WAL or binlog', 'Sees deletes too'] } },
        ],
        scene: { ents: { del: null, plan: null, job: { state: 'dim' }, ...CDC, dbz: { ...CDC.dbz, state: 'hl' },
            cap: { type: 'tag', of: 'wal', text: 'every change, deletes too', dx: 60, dy: 150, tone: 'good' } },
          links: CDC_LINKS,
          flows: [
            { path: ['src', 'wal'], kind: 'sql', label: 'commit', every: 7 },
            { path: ['wal', 'dbz', 'kq', 'wh'], kind: 'event', count: 3, gap: 0.6, labels: ['INSERT T9', 'UPDATE T4', 'DELETE T2'], delay: 1, every: 7 }] },
      },
      {
        short: 'Duplicates', kind: 'problem', title: 'Why duplicates happen',
        body: [
          'Pipelines re-run data all the time: a task times out and retries, an engineer clears a failed run, a backfill reloads last week, a Kafka consumer restarts and reads events again (lessons 23, 38 and 39).',
          'If the load is a plain `INSERT`, every re-run appends the same transactions again. The 10 to 11 AM batch lands twice and the hourly revenue doubles. Nothing failed loudly; the numbers are simply wrong.',
        ],
        blocks: [{ type: 'callout', tone: 'mistake', text: 'Plain INSERT plus retries means double counting. Assume every load will run more than once.' }],
        scene: { ents: { cap: null, ...NO_CDC, job: { badge: 'retry', state: 'busy' }, wh: { state: 'bad' },
            tb: TABLE('txns (plain INSERT)', ['T1   450', 'T2   120', 'T1   450   again!', 'T2   120   again!', 'SUM  1140   wrong'], 'red') },
          flows: [
            { path: ['src', 'job', 'wh'], kind: 'data', label: 'batch 10-11', every: 7 },
            { path: ['job', 'wh'], kind: 'fail', label: 'same batch again', delay: 3, every: 7 }] },
      },
      {
        short: 'Idempotent writes', kind: 'how', title: 'Idempotent writes: same result on every re-run',
        body: [
          'Make the load **idempotent**: running it twice leaves the table exactly as running it once. Three common ways:',
          '**MERGE (upsert)** on the transaction id: update if it exists, insert if not. **Overwrite the run\'s own partition**: the 10 to 11 AM run replaces only that hour. **Insert only new ids.** First remove duplicates inside the batch (ROW_NUMBER, DBMS course).',
        ],
        blocks: [
          { type: 'code', lang: 'sql', lines: [
            'MERGE INTO txns t',
            'USING batch b',
            '  ON t.txn_id = b.txn_id',
            'WHEN MATCHED THEN UPDATE SET *',
            'WHEN NOT MATCHED THEN INSERT *;'] },
          { type: 'callout', tone: 'tip', text: 'Spark: write with `option("partitionOverwriteMode", "dynamic")` to replace only the partitions you write. The default, static, first deletes every matching partition.' },
        ],
        scene: { ents: { job: { badge: 'retry' }, wh: { state: 'good' },
            tb: TABLE('txns (MERGE on txn_id)', ['T1   450', 'T2   120', 'SUM  570   same after re-run'], 'green') },
          flows: [
            { path: ['src', 'job', 'wh'], kind: 'data', label: 'batch 10-11', every: 7 },
            { path: ['job', 'wh'], kind: 'ok', label: 'again: no change', delay: 3, every: 7 }] },
      },
      {
        short: 'Exactly-once', kind: 'concept', title: 'Exactly-once results on at-least-once delivery',
        body: [
          'Kafka and most queues deliver **at least once**: no event is lost, but some arrive twice. True exactly-once delivery all the way into a warehouse is hard to guarantee. Kafka\'s idempotent producer and transactions stop duplicates inside Kafka, not in your warehouse.',
          'So data engineers aim for exactly-once **results**: accept repeats and make the sink idempotent with MERGE on the event id. Backfills become safe too: each hourly run simply overwrites its own hour.',
        ],
        blocks: [{ type: 'formula', text: 'at-least-once delivery + idempotent sink = exactly-once results', note: 'Delivery semantics: lesson 23. Kafka offsets and replay: lesson 38.' }],
        scene: { ents: { ...CDC, job: { state: 'dim' },
            tb: TABLE('txns', ['T7   300   stored once'], 'green', [270, 160]),
            al: { type: 'tag', of: 'kq', text: 'at-least-once: may resend', dx: -40, dy: 148, tone: 'accent' } },
          links: CDC_LINKS,
          flows: [
            { path: ['wal', 'dbz', 'kq'], kind: 'event', label: 'T7', every: 7 },
            { path: ['kq', 'wh'], kind: 'event', count: 2, gap: 0.8, labels: ['T7', 'T7 again'], delay: 2.2, every: 7 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['Interviewers ask how you load only new data and how you stop duplicates. Name the method, its gaps, and how a re-run stays safe.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'An incremental load copies only new or changed rows, found with a watermark or with change data capture from the database log. An idempotent load gives the same result however many times it runs, using MERGE on a key or overwriting the run\'s partition.' },
          { type: 'say', title: '30-second answer', text: 'For hourly UPI transactions I load rows after the last watermark plus a small overlap, and save the watermark after success. For deletes or low latency I use CDC with Debezium into Kafka. Retries, backfills and at-least-once delivery mean a batch may arrive twice, so I dedupe the batch and MERGE on txn_id, or overwrite the hour\'s partition: exactly-once results.' },
          { type: 'qa', items: [
            { q: 'Full vs incremental load?', a: 'Full reloads everything each run: simple but slow at scale. Incremental loads only new or changed rows since the last run.' },
            { q: 'Why CDC instead of a watermark?', a: 'CDC reads the database log, so it sees deletes and every intermediate change, with low delay and no updated_at column.' },
            { q: 'How do you make a load idempotent?', a: 'MERGE/upsert on a unique key, overwrite the run\'s own partition, or insert only ids not yet loaded, after deduping the batch.' },
            { q: 'How do you remove duplicates?', a: 'Keep one row per natural key (ROW_NUMBER over the key, newest first), and prevent new ones with idempotent writes.' }] },
        ],
        scene: { reset: true, ents: { ...BATCH, ...CDC, tb: TABLE('txns', ['T1  450', 'T2  120', 'T7  300'], 'green', [270, 165]) }, links: { ...BATCH_LINKS, ...CDC_LINKS },
          flows: [
            { path: ['src', 'job', 'wh'], kind: 'ok', label: 'hourly MERGE', every: 8 },
            { path: ['wal', 'dbz', 'kq', 'wh'], kind: 'event', label: 'change event', delay: 3, every: 8 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['Every load will run more than once. Design for it, and your numbers stay right. Next: checking that the data itself is correct.'],
        blocks: [{ type: 'checklist', items: [
          'Full load = copy everything; incremental = only new or changed rows since the last run.',
          'Watermark: read after the saved updated_at, save the new one after success; it misses deletes.',
          'CDC (Debezium) reads the WAL or binlog and streams inserts, updates and deletes into Kafka.',
          'Retries, backfills and at-least-once delivery re-send data; plain INSERT double counts.',
          'Dedupe the batch, then MERGE on the key or overwrite the run\'s partition: exactly-once results.'] }],
        scene: { ents: { wh: { state: 'good' } },
          flows: [
            { path: ['src', 'job', 'wh'], kind: 'ok', label: 'hourly MERGE', every: 8 },
            { path: ['wal', 'dbz', 'kq', 'wh'], kind: 'event', label: 'change event', delay: 3, every: 8 }] },
      },
    ],
  });
})();
