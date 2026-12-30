/* Lesson 37: Spark Shuffle and Data Skew (research: notes/research/R4-data-eng.md L6 + notes/research/lessons/37-spark-shuffle-skew.md) */
(() => {
  // cube colours = city keys: green Pune, blue Mumbai, purple Delhi
  const G = { color: 'green' }, B = { color: 'blue' }, V = { color: 'purple' };
  const S = (t, c = 'green') => ({ t, color: c });
  const X = [-230, 0, 230];
  const PAD = (y, label) => ({ type: 'pad', pos: [0, y], size: [100, 100, 10], label });
  const TRAY = (pad, x, y, items, extra) => ({ type: 'queue', on: pad, pos: [x, y], items, cell: 18, ...extra });
  // two rows: stage 1 (input partitions, top) and stage 2 (after the shuffle, bottom)
  const ROWS = (top, bottom, labels = ['P1', 'P2', 'P3']) => ({
    a1: { ...PAD(-75, 'P1'), pos: [X[0], -75] }, a2: { ...PAD(-75, 'P2'), pos: [X[1], -75] }, a3: { ...PAD(-75, 'P3'), pos: [X[2], -75] },
    t1: TRAY('a1', X[0] + 12, -74, top[0]), t2: TRAY('a2', X[1] + 12, -74, top[1]), t3: TRAY('a3', X[2] + 12, -74, top[2]),
    b1: { ...PAD(105, labels[0]), pos: [X[0], 105] }, b2: { ...PAD(105, labels[1]), pos: [X[1], 105] }, b3: { ...PAD(105, labels[2]), pos: [X[2], 105] },
    u1: TRAY('b1', X[0] + 12, 106, bottom[0]), u2: TRAY('b2', X[1] + 12, 106, bottom[1]), u3: TRAY('b3', X[2] + 12, 106, bottom[2]),
  });
  const LANES = { l1: { from: 't1', to: 'u1', dashed: true }, l2: { from: 't2', to: 'u2', dashed: true }, l3: { from: 't3', to: 'u3', dashed: true } };
  const MIXED = [[G, B, V], [B, V, G], [V, G, B]];
  const GROUPED = [[G, G, G], [B, B, B], [V, V, V]];
  const CITY = ['Pune', 'Mumbai', 'Delhi'];
  // the shuffle: every top partition sends each colour to its own bottom partition
  const KIND = ['ok', 'req', 'event'];
  const SHUFFLE = (d = 0) => [1, 2, 3].flatMap(i => [1, 2, 3].map(j => ({
    path: [`t${i}`, `u${j}`], kind: KIND[j - 1], label: i === j ? CITY[j - 1] : undefined, delay: d + (i - 1) * 0.35 + (j - 1) * 0.12, every: 6.5 })));
  const NOTE1 = { type: 'note', pos: [-372, -190], text: 'Stage 1: input partitions', size: 'small', tone: 'muted', align: 'start' };

  BK.lesson({
    id: 'spark-shuffle-skew',
    summary: 'Why groupBy and join move data between machines (the shuffle), how one hot key makes one task do all the work (skew), and the fixes: broadcast, salting, AQE, repartition and coalesce.',
    minutes: 9,
    pronounce: { groupBy: 'group by', withColumn: 'with column', orderBy: 'order by', reduceByKey: 'reduce by key', groupByKey: 'group by key', AQE: 'A Q E', customer_id: 'customer I D', coalesce: 'co-a-lesce' },
    goals: [
      { text: 'Narrow vs wide transformations', step: 1 },
      { text: 'What a shuffle is and why it is expensive', step: 2 },
      { text: 'Data skew: spot it in the Spark UI', step: 3 },
      { text: 'Fixes: broadcast join, salting, AQE', step: 5 },
      { text: 'repartition vs coalesce, and cache', step: 6 },
      { text: 'The 30-second interview answer', step: 7 },
    ],
    steps: [
      {
        short: 'Narrow vs wide', kind: 'concept', title: 'Narrow vs wide transformations',
        body: [
          'Lesson 36 showed that each task works on one partition. Some transformations need only that partition: `filter`, `select`, `withColumn`. These are **narrow**: every row stays on its machine, so they are fast.',
          'Others need rows from many partitions: `groupBy`, `join`, `distinct`, `orderBy`. All rows with the same key must meet in one place, so data crosses the network. These are **wide**, and each one starts a new **stage**.',
        ],
        blocks: [
          { type: 'compare', left: { title: 'Narrow', items: ['filter, select, withColumn', 'Rows stay on their machine', 'Same stage'] }, right: { title: 'Wide', items: ['groupBy, join, distinct', 'Rows move between machines', 'New stage (shuffle)'] } },
        ],
        scene: { ents: { ...ROWS(MIXED, [[G, B], [B, V], [V, G]]), n1: NOTE1,
            n2: { type: 'note', pos: [-372, 18], text: 'Stage 2: output partitions', size: 'small', tone: 'muted', align: 'start' },
            tn: { type: 'tag', of: 't1', text: 'narrow: same lane', dy: -20, tone: 'good' },
            tw: { type: 'tag', of: 't3', text: 'wide: crosses lanes', dy: -20, tone: 'accent' } },
          links: LANES,
          flows: [
            ...[1, 2, 3].map(i => ({ path: [`t${i}`, `u${i}`], kind: 'ok', label: i === 1 ? 'filter' : undefined, delay: (i - 1) * 0.2, every: 7 })),
            ...[[1, 2], [1, 3], [2, 1], [2, 3], [3, 1], [3, 2]].map(([i, j], k) => ({ path: [`t${i}`, `u${j}`], kind: 'data', label: k === 0 ? 'groupBy' : undefined, delay: 3.2 + k * 0.15, every: 7 }))] },
      },
      {
        short: 'The shuffle', kind: 'how', title: 'The shuffle: why wide is expensive',
        body: [
          'A wide transformation triggers a **shuffle**. Every task writes its rows to local files, sorted by target partition, and each task of the next stage fetches its piece from every executor over the network.',
          'That costs disk writes, serialization and network transfer, so the shuffle is often the slowest part of a job. For DataFrames, the number of partitions after a shuffle is `spark.sql.shuffle.partitions`, 200 by default.',
        ],
        blocks: [
          { type: 'code', lang: 'python', lines: [
            'by_city = (orders',
            '  .filter("amount > 0")   # narrow',
            '  .groupBy("city")        # shuffle',
            '  .sum("amount"))'] },
          { type: 'callout', tone: 'tip', text: 'With RDDs, prefer `reduceByKey` over `groupByKey`: it adds values inside each partition before the shuffle. DataFrame `groupBy().agg()` does this for you.' },
        ],
        scene: { ents: { tn: null, tw: null,
            u1: { items: GROUPED[0] }, u2: { items: GROUPED[1] }, u3: { items: GROUPED[2] },
            b1: { label: 'Pune' }, b2: { label: 'Mumbai' }, b3: { label: 'Delhi' },
            n2: { text: 'Stage 2: rows grouped by city' },
            ts: { type: 'tag', of: 't2', text: 'disk → network → disk', dy: -30, tone: 'accent' } },
          flows: SHUFFLE() },
      },
      {
        short: 'Data skew', kind: 'problem', title: 'Data skew: one key, one slow task',
        body: [
          'A shuffle sends all rows of one key to one partition. If one key is much bigger than the rest, like one huge city, one top seller, or millions of rows with a null customer_id, that partition is huge. This is **data skew**.',
          'One task gets most of the work while the others finish and sit idle. The stage waits for the slowest task, which may spill to disk or run out of memory.',
          'Spot it in the Spark UI: one task\'s duration and shuffle read are far above the median.',
        ],
        blocks: [
          { type: 'callout', tone: 'tip', title: 'Find the hot keys', text: '`df.groupBy("city").count().orderBy("count", ascending=False).show(5)`' },
        ],
        scene: { ents: { ts: null, n2: null,
            t1: { items: [G, G, B] }, t2: { items: [G, G, V] }, t3: { items: [G, G, G] },
            u1: { items: [G, G, G, G, G, G, G], state: 'bad' }, u2: { items: [B], state: 'dim' }, u3: { items: [V], state: 'dim' },
            hot: { type: 'tag', of: 'u1', text: 'one huge task: spills, OOM', dx: -40, dy: -10, tone: 'bad' },
            i2: { type: 'tag', of: 'u2', text: 'idle', dy: -30 },
            i3: { type: 'tag', of: 'u3', text: 'idle', dy: -30 } },
          flows: [
            { path: ['t1', 'u1'], kind: 'ok', count: 2, gap: 0.4, labels: ['Pune', 'Pune'], every: 6 },
            { path: ['t2', 'u1'], kind: 'ok', count: 2, gap: 0.4, delay: 0.5, every: 6 },
            { path: ['t3', 'u1'], kind: 'ok', count: 3, gap: 0.4, delay: 1, every: 6 },
            { path: ['t1', 'u2'], kind: 'req', delay: 0.3, every: 6 },
            { path: ['t2', 'u3'], kind: 'event', delay: 0.8, every: 6 }] },
      },
      {
        short: 'Broadcast join', kind: 'how', title: 'Broadcast join: do not shuffle the big table',
        body: [
          'A normal join of two big tables is a **sort-merge join**: both sides are shuffled by the join key. But if one side is small, like a restaurants table, Spark can copy it to every executor instead. Each task joins its own partition of orders locally, and the big table never moves.',
          'Spark does this automatically for tables under `spark.sql.autoBroadcastJoinThreshold`, 10 MB by default, and you can force it with `broadcast()`. With no shuffle by key, skew on the join key disappears too.',
        ],
        blocks: [
          { type: 'code', lang: 'python', lines: [
            'from pyspark.sql import functions as F',
            'out = orders.join(F.broadcast(rest),',
            '                  "restaurant_id")'] },
          { type: 'callout', tone: 'warning', text: 'Broadcast only small data: every executor keeps a full copy in memory. A **broadcast variable** (`sc.broadcast`) does the same for a plain value, like a lookup dict.' },
        ],
        scene: { ents: { hot: null, i2: null, i3: null, u1: null, u2: null, u3: null, b1: null, b2: null, b3: null,
            n1: { text: 'Big orders table: stays where it is' },
            rest: { type: 'stack', pos: [0, 115], size: [50, 38], n: 2, color: 'teal', top: 'rest', label: 'restaurants', sub: 'small table', state: 'hl' },
            tb: { type: 'tag', of: 'rest', text: 'under 10 MB: auto broadcast', dy: -30, tone: 'info' },
            tj: { type: 'tag', of: 't2', text: 'join here, no shuffle', dy: -30, tone: 'good' } },
          flows: [1, 2, 3].map(i => ({ path: ['rest', `t${i}`], kind: 'token', label: i === 1 ? 'copy' : undefined, delay: (i - 1) * 0.3, every: 5 })) },
      },
      {
        short: 'Salting & AQE', kind: 'how', title: 'Salting, and letting AQE split skew',
        body: [
          'When both sides are big, **salt** the hot key. Give every row of the big table a random salt from 0 to N−1, copy each row of the other table N times with salts 0 to N−1, and join on key plus salt. The hot key is now spread over N tasks.',
          'Since Spark 3.2, **Adaptive Query Execution** (AQE) is on by default. After a shuffle it looks at the real partition sizes and splits a skewed partition of a sort-merge join on its own.',
        ],
        blocks: [
          { type: 'code', lang: 'python', lines: [
            'salt = (F.rand() * 8).cast("int")',
            'big = big.withColumn("salt", salt)',
            'small = small.crossJoin(',
            '  spark.range(8).toDF("salt"))',
            'out = big.join(small,',
            '  ["city", "salt"])'] },
          { type: 'callout', tone: 'note', title: 'When AQE acts', text: 'Skewed = over 5× the median partition and over 256 MB. Try AQE first; salt if it is not enough.' },
        ],
        scene: { ents: { rest: null, tb: null, tj: null,
            n1: { text: 'Stage 1: input partitions' },
            ...(() => { const r = ROWS([[S('0'), S('1'), B], [S('2'), S('0'), V], [S('1'), S('2'), B]], [[S('0'), S('0'), B], [S('1'), S('1'), V], [S('2'), S('2'), B]], ['P1', 'P2', 'P3']);
              return { b1: r.b1, b2: r.b2, b3: r.b3, u1: r.u1, u2: r.u2, u3: r.u3, t1: { items: r.t1.items }, t2: { items: r.t2.items }, t3: { items: r.t3.items } }; })(),
            sp: { type: 'tag', of: 'u2', text: 'Pune spread over 3 tasks', dy: -30, tone: 'good' } },
          links: LANES,
          flows: [
            { path: ['t1', 'u1'], kind: 'ok', label: 'Pune#0', every: 6 },
            { path: ['t1', 'u2'], kind: 'ok', label: 'Pune#1', delay: 0.4, every: 6 },
            { path: ['t2', 'u3'], kind: 'ok', label: 'Pune#2', delay: 0.8, every: 6 },
            { path: ['t2', 'u1'], kind: 'ok', delay: 1.2, every: 6 },
            { path: ['t3', 'u2'], kind: 'ok', delay: 1.6, every: 6 },
            { path: ['t3', 'u3'], kind: 'ok', delay: 2, every: 6 }] },
      },
      {
        short: 'repartition vs coalesce', kind: 'compare', title: 'repartition vs coalesce',
        body: [
          '`repartition(n)` reshuffles all rows into n even partitions, more or fewer. It is a full shuffle, so use it to raise parallelism or to spread rows by a column before a heavy step.',
          '`coalesce(n)` only lowers the count, by merging neighbouring partitions without a shuffle. Use it after a big filter, or before writing, to get fewer and bigger files. Avoid `coalesce(1)` on big data: the work before it then runs as a single task too.',
        ],
        blocks: [
          { type: 'compare', left: { title: 'repartition(n)', items: ['Full shuffle', 'Up or down, even sizes', 'Before heavy steps'] }, right: { title: 'coalesce(n)', items: ['No shuffle', 'Only down, may be uneven', 'Before writing files'] } },
          { type: 'callout', tone: 'tip', title: 'Reusing a DataFrame?', text: '`cache()` keeps it after the first action (DataFrame default: memory and disk). `persist(level)` lets you choose the level.' },
        ],
        scene: { ents: { sp: null,
            t1: { items: [G, B] }, t2: { items: [V, G] }, t3: { items: [B, V] },
            u1: { items: [G, B, V, G], state: 'hl' }, u2: null, u3: { items: [B, V], state: 'hl' }, b2: { state: 'off' },
            tc: { type: 'tag', of: 'b2', text: 'merged, no shuffle', dy: -30, tone: 'good' },
            nc: { type: 'note', pos: [0, 190], text: 'coalesce(2): 3 partitions become 2', size: 'small', tone: 'good' } },
          links: { l4: { from: 't2', to: 'u1', dashed: true } },
          flows: [
            { path: ['t1', 'u1'], kind: 'ok', label: 'coalesce', every: 5 },
            { path: ['t2', 'u1'], kind: 'ok', delay: 0.4, every: 5 },
            { path: ['t3', 'u3'], kind: 'ok', delay: 0.8, every: 5 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['Shuffle, skew and repartition versus coalesce are asked on almost every Spark list. Explain the cost first, then how you find and fix skew in a real job.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'A shuffle moves data between partitions so rows with the same key meet; groupBy and join cause it, and it costs disk, serialization and network I/O. Skew is when one key holds far more rows than the rest, so one task does most of the work.' },
          { type: 'say', title: '30-second answer', text: 'Narrow transformations like filter stay inside a partition; wide ones like groupBy and join shuffle data and start a new stage. When a job is slow I compare the slowest task with the median in the Spark UI. If one task is huge, it is skew: I check for null keys, broadcast the small table, rely on AQE skew join, or salt the hot key. I use repartition for an even full shuffle and coalesce to merge partitions before writing.' },
          { type: 'qa', items: [
            { q: 'repartition vs coalesce?', a: 'repartition does a full shuffle and can raise or lower the count evenly. coalesce only lowers it by merging partitions, without a shuffle.' },
            { q: 'What is a broadcast join?', a: 'The small table is copied to every executor, so the big table is joined in place with no shuffle. Automatic under 10 MB by default.' },
            { q: 'How do you fix data skew?', a: 'Handle null keys, broadcast the small side, let AQE split skewed partitions, or salt the hot key.' },
            { q: 'cache vs persist?', a: 'cache() uses the default storage level; persist(level) lets you choose memory, disk or both.' }] },
        ],
        scene: { reset: true, ents: { ...ROWS(MIXED, GROUPED, CITY), n1: NOTE1 }, links: LANES, flows: SHUFFLE() },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['Most slow Spark jobs come down to the shuffle and skew. Next you will see how events stream in through Kafka.'],
        blocks: [{ type: 'checklist', items: [
          'Narrow (filter, select) stays in a partition; wide (groupBy, join) shuffles and starts a new stage.',
          'A shuffle costs disk, serialization and network; DataFrames use 200 shuffle partitions by default.',
          'Skew = one hot key in one partition: one slow task; find it in the Spark UI.',
          'Fixes: handle null keys, broadcast the small table (auto under 10 MB), AQE skew join, salting.',
          'repartition = full shuffle, up or down; coalesce = merge without shuffle, only down.'] }],
        scene: { ents: { u1: { state: 'hl' }, u2: { state: 'hl' }, u3: { state: 'hl' } }, flows: SHUFFLE() },
      },
    ],
  });
})();
