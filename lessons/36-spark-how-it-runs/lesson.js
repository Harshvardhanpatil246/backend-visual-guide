/* Lesson 36: How Spark Runs a Job (research: notes/research/R4-data-eng.md, lesson L5) */
(() => {
  // --- the cluster: driver (left), cluster manager (top), three executors (bottom row) ---
  const EX = (n, x) => ({
    [`e${n}`]: { type: 'pad', pos: [x, 85], size: [100, 100, 10], label: `Executor ${n}` },
    [`p${n}`]: { type: 'stack', on: `e${n}`, pos: [x - 18, 78], size: [40, 30], n: 3, color: 'yellow', top: `P${n}` },
  });
  const TASK = (n, x) => ({ [`t${n}`]: { type: 'box', on: `e${n}`, pos: [x + 28, 98], size: [30, 30, 24], color: 'accent', icon: 'gear' } });
  const CLUSTER = {
    driver: { type: 'box', pos: [-300, -60], size: [70, 70, 44], color: 'purple', icon: 'code', label: 'Driver', sub: 'your program + plan' },
    cm: { type: 'box', pos: [40, -135], size: [60, 60, 38], color: 'slate', icon: 'server', label: 'Cluster manager', sub: 'YARN / Kubernetes' },
    ...EX(1, -90), ...EX(2, 85), ...EX(3, 260),
  };
  const TASKS = { ...TASK(1, -90), ...TASK(2, 85), ...TASK(3, 260) };
  const CL_LINKS = { c1: { from: 'driver', to: 'cm' }, c2: { from: 'cm', to: 'e1', dashed: true }, c3: { from: 'cm', to: 'e2', dashed: true }, c4: { from: 'cm', to: 'e3', dashed: true } };
  const RUN = (d = 0) => [1, 2, 3].map(n => ({ path: ['driver', `t${n}`], kind: 'job', label: n === 1 ? 'task' : undefined, delay: d + (n - 1) * 0.35, every: 6 }));

  BK.lesson({
    id: 'spark-how-it-runs',
    summary: 'How Spark splits big data into partitions, runs them in parallel on executors, waits lazily for an action, and recovers lost work from lineage.',
    minutes: 9,
    pronounce: { PySpark: 'Pie Spark', HDFS: 'H D F S', YARN: 'yarn', MapReduce: 'Map Reduce', RDD: 'R D D', RDDs: 'R D Ds', Catalyst: 'Catalyst', groupBy: 'group by' },
    goals: [
      { text: 'Why Spark exists, and how it differs from Hadoop MapReduce', step: 2 },
      { text: 'Driver, cluster manager, executors, partitions', step: 3 },
      { text: 'Transformations vs actions: lazy evaluation', step: 4 },
      { text: 'Jobs, stages, tasks and fault tolerance by lineage', step: 5 },
      { text: 'RDD vs DataFrame vs Dataset', step: 6 },
      { text: 'The 30-second interview answer', step: 7 },
    ],
    steps: [
      {
        short: 'Why Spark', kind: 'why', title: 'Why Spark: data bigger than one machine',
        body: [
          'A year of clickstream from an e-commerce site does not fit in one computer\'s memory, and one CPU would take far too long to scan it.',
          '**Apache Spark** splits the data into **partitions** and processes them in parallel on a **cluster** of machines. It is popular because it keeps data in memory, runs SQL, batch and streaming jobs in one engine, and has a Python API called PySpark.',
        ],
        blocks: [{ type: 'flow', items: ['Big data', 'Split into partitions', 'Process in parallel', 'Combine results'], hl: [1, 2] }],
        scene: { ents: {
            big: { type: 'stack', pos: [-290, 45], size: [80, 60], n: 5, color: 'blue', top: 'clicks', label: 'A year of clicks', sub: 'too big for one machine' },
            one: { type: 'server', pos: [40, -135], size: [60, 60], units: 3, label: 'One machine', state: 'bad' },
            oom: { type: 'tag', of: 'one', text: 'out of memory', dx: 120, dy: 20, tone: 'bad' },
            ...EX(1, -90), ...EX(2, 85), ...EX(3, 260),
            p1: { ...EX(1, -90).p1, state: 'hl' }, p2: { ...EX(2, 85).p2, state: 'hl' }, p3: { ...EX(3, 260).p3, state: 'hl' } },
          flows: [
            { path: ['big', 'one'], kind: 'fail', label: 'all of it', drop: true, every: 7 },
            { path: ['big', 'p1'], kind: 'data', label: 'part 1', delay: 2.2, every: 7 },
            { path: ['big', 'p2'], kind: 'data', label: 'part 2', delay: 2.6, every: 7 },
            { path: ['big', 'p3'], kind: 'data', label: 'part 3', delay: 3, every: 7 }] },
      },
      {
        short: 'Hadoop vs Spark', kind: 'compare', title: 'Before Spark: Hadoop and MapReduce',
        body: [
          '**Hadoop** came first. **HDFS** stores huge files as blocks spread across machines, **YARN** hands out CPU and memory, and **MapReduce** runs the work in two phases: map, then reduce.',
          'MapReduce writes every intermediate result to disk, so a job with many steps spends much of its time on disk. Spark keeps intermediate data in memory, which makes multi-step jobs much faster. Spark can still read HDFS and run on YARN.',
        ],
        blocks: [
          { type: 'compare', left: { title: 'MapReduce', items: ['Disk between every step', 'Only map and reduce phases'] }, right: { title: 'Spark', items: ['Memory between steps', 'Rich API: SQL, DataFrames'] } },
        ],
        scene: { reset: true, ents: {
            nm: { type: 'note', pos: [-372, -190], text: 'MapReduce: writes to disk between steps', size: 'small', tone: 'bad', align: 'start' },
            h1: { type: 'db', pos: [-300, -90], r: 22, h: 36, color: 'blue', label: 'HDFS' },
            mp: { type: 'box', pos: [-150, -90], size: [56, 56, 36], color: 'accent', icon: 'gear', label: 'Map' },
            dk: { type: 'db', pos: [0, -90], r: 20, h: 30, color: 'slate', label: 'Disk' },
            rd: { type: 'box', pos: [150, -90], size: [56, 56, 36], color: 'accent', icon: 'gear', label: 'Reduce' },
            h2: { type: 'db', pos: [300, -90], r: 22, h: 36, color: 'blue', label: 'HDFS' },
            ns: { type: 'note', pos: [-372, 12], text: 'Spark: keeps data in memory between steps', size: 'small', tone: 'good', align: 'start' },
            s1: { type: 'db', pos: [-300, 95], r: 22, h: 36, color: 'blue', label: 'HDFS / S3' },
            sa: { type: 'box', pos: [-150, 95], size: [56, 56, 36], color: 'teal', icon: 'gear', label: 'Step 1' },
            mem: { type: 'cache', pos: [0, 95], r: 26, label: 'Memory' },
            sb: { type: 'box', pos: [150, 95], size: [56, 56, 36], color: 'teal', icon: 'gear', label: 'Step 2' },
            s2: { type: 'db', pos: [300, 95], r: 22, h: 36, color: 'green', label: 'Result' } },
          links: { m1: { from: 'h1', to: 'mp' }, m2: { from: 'mp', to: 'dk' }, m3: { from: 'dk', to: 'rd' }, m4: { from: 'rd', to: 'h2' },
            k1: { from: 's1', to: 'sa' }, k2: { from: 'sa', to: 'mem' }, k3: { from: 'mem', to: 'sb' }, k4: { from: 'sb', to: 's2' } },
          flows: [
            { path: ['h1', 'mp', 'dk', 'rd', 'h2'], kind: 'data', label: 'disk, disk…', speed: 110, every: 8 },
            { path: ['s1', 'sa', 'mem', 'sb', 's2'], kind: 'ok', label: 'in memory', speed: 320, every: 3 }] },
      },
      {
        short: 'Driver & executors', kind: 'concept', title: 'Driver, cluster manager, executors',
        body: [
          'Your program runs in the **driver**. It builds the plan and splits the work into **tasks**. The **cluster manager** (YARN or Kubernetes) gives it machines, and on them Spark starts **executors**: worker processes (OS course) that run tasks and hold data.',
          'Each task processes one **partition**, a chunk of the rows, on one core. So the number of partitions sets how much runs in parallel: three partitions, three tasks at once.',
        ],
        blocks: [
          { type: 'table', head: ['Part', 'Job'], rows: [['Driver', 'plans, schedules tasks'], ['Cluster manager', 'hands out machines'], ['Executor', 'runs tasks, keeps data'], ['Task', 'work for one partition']] },
        ],
        scene: { reset: true, ents: { ...CLUSTER, ...TASKS, driver: { ...CLUSTER.driver, state: 'hl' },
            tp: { type: 'tag', of: 'p2', text: 'one task per partition', dx: 0, dy: -40, tone: 'accent' } },
          links: CL_LINKS,
          flows: [
            { path: ['driver', 'cm'], kind: 'req', label: '3 executors?', every: 7 },
            { path: ['cm', 'e1'], kind: 'job', label: 'start', delay: 1.4, every: 7 },
            { path: ['cm', 'e2'], kind: 'job', delay: 1.6, every: 7 },
            { path: ['cm', 'e3'], kind: 'job', delay: 1.8, every: 7 },
            ...RUN(3.4).map(f => ({ ...f, every: 7 }))] },
      },
      {
        short: 'Lazy evaluation', kind: 'how', title: 'Transformations vs actions: lazy evaluation',
        body: [
          '**Transformations** like `filter`, `select` and `groupBy` describe a new dataset. Spark does not run them yet; the driver only adds a step to the plan. This is **lazy evaluation**.',
          '**Actions** like `count`, `collect` and `write` need a real result, so they make Spark run the whole plan. Being lazy lets Spark see all the steps first and optimize them together, for example reading only the columns you use.',
        ],
        blocks: [
          { type: 'code', lang: 'python', lines: [
            'df = spark.read.parquet("clicks/")',
            'p = df.filter("city = \'Pune\'")  # lazy',
            'a = p.select("amount")          # lazy',
            'a.count()      # action: runs the plan'] },
          { type: 'callout', tone: 'warning', text: '`collect()` pulls every row into the driver. On big data it can crash the driver; write the result out instead.' },
        ],
        scene: { ents: { tp: null, driver: { state: 'hl' }, cm: { state: 'dim' },
            plan: { type: 'card', pos: [-130, -10], title: 'Driver plan (lazy)', icon: 'list', color: 'purple', lines: ['1 read clicks', '2 filter city = Pune', '3 select amount', '4 count()  → run now'] } },
          flows: [
            { path: ['plan', 'driver'], kind: 'event', count: 3, gap: 0.6, labels: ['filter', 'select', 'count()'], every: 7 },
            ...RUN(3.2).map(f => ({ ...f, every: 7 }))] },
      },
      {
        short: 'Stages & lineage', kind: 'how', title: 'Jobs, stages, tasks and lineage',
        body: [
          'When an action runs, the driver turns the plan into a **DAG** (a graph of steps) and submits a **job**. The job is cut into **stages** wherever data must move between machines (the shuffle, lesson 37), and each stage runs one **task** per partition.',
          'The DAG is also the **lineage**: the recipe for every partition. If an executor dies, Spark re-runs only the lost tasks on another executor, instead of keeping copies of the data.',
        ],
        blocks: [
          { type: 'flow', items: ['Action', 'Job', 'Stages', 'Tasks'], hl: [2, 3] },
          { type: 'callout', tone: 'note', title: 'Catalyst', text: 'For DataFrames and SQL, the Catalyst optimizer rewrites the plan first, for example pushing filters down and dropping unused columns.' },
        ],
        scene: { ents: { cm: { state: 'dim' },
            plan: { title: 'count() → job 1', icon: 'layers', color: 'accent', lines: ['stage 1: read + filter, 3 tasks', 'stage 2: starts after a shuffle', 'lineage: how each P was built'] },
            e2: { state: 'off' }, p2: { state: 'off' }, t2: { state: 'off' },
            lost: { type: 'tag', of: 't2', text: 'executor lost', dx: 0, dy: -50, tone: 'bad' },
            redo: { type: 'tag', of: 't3', text: 'recompute P2', dx: 0, dy: -50, tone: 'good' } },
          flows: [
            { path: ['driver', 't1'], kind: 'job', label: 'task', every: 6 },
            { path: ['driver', 't2'], kind: 'fail', label: 'task', drop: true, delay: 0.4, every: 6 },
            { path: ['driver', 't3'], kind: 'ok', label: 'redo P2', delay: 2.4, every: 6 }] },
      },
      {
        short: 'RDD vs DataFrame', kind: 'compare', title: 'RDD vs DataFrame (vs Dataset)',
        body: [
          'An **RDD** is Spark\'s original, low-level API: a distributed collection of plain objects. Spark cannot see inside your functions, so it cannot optimize them.',
          'A **DataFrame** is a table with named columns and a schema, like a SQL table. Catalyst optimizes it, so it is usually faster and shorter to write: use DataFrames or Spark SQL by default. A **Dataset** is a typed DataFrame, available only in Scala and Java.',
        ],
        blocks: [
          { type: 'compare', left: { title: 'RDD', items: ['Objects, no schema', 'No optimizer', 'Rarely needed today'] }, right: { title: 'DataFrame', items: ['Named columns + schema', 'Optimized by Catalyst', 'The default choice'] } },
        ],
        scene: { reset: true, ents: {
            rddc: { type: 'card', pos: [-190, -70], title: 'RDD', icon: 'code', color: 'slate', lines: ['rdd.map(lambda o: o[2])', 'plain objects, no schema', 'runs exactly as written'] },
            dfc: { type: 'card', pos: [190, -70], title: 'DataFrame', icon: 'list', color: 'blue', lines: ['df.select("amount")', 'named columns + schema', 'plan can be optimized'] },
            rx: { type: 'box', pos: [-190, 90], size: [64, 64, 38], color: 'slate', icon: 'code', label: 'Your functions', sub: 'a black box to Spark' },
            cat: { type: 'chip', pos: [190, 90], size: [70, 70], label: 'Catalyst', sub: 'rewrites the plan', state: 'hl' } },
          links: { r1: { from: 'rddc', to: 'rx' }, r2: { from: 'dfc', to: 'cat' } },
          flows: [
            { path: ['rddc', 'rx'], kind: 'job', label: 'run as-is', every: 5 },
            { path: ['dfc', 'cat'], kind: 'sql', label: 'plan', back: { kind: 'ok', label: 'better plan' }, delay: 1.5, every: 5 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['Spark architecture and lazy evaluation are asked on most Spark lists. Walk from the driver to the tasks, then mention lineage.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'Spark is a distributed engine that splits data into partitions and processes them in parallel across a cluster, keeping intermediate data in memory. The driver builds a lazy plan, and actions trigger jobs that run as tasks on executors.' },
          { type: 'say', title: '30-second answer', text: 'The driver runs my program and builds a plan. Transformations like filter are lazy; an action like count or write triggers a job. The job is split into stages at shuffles, and each stage runs one task per partition on executors that the cluster manager provides. If an executor fails, Spark recomputes the lost partitions from lineage. Unlike MapReduce it keeps data in memory, and I use DataFrames so Catalyst can optimize the plan.' },
          { type: 'qa', items: [
            { q: 'Transformation vs action?', a: 'A transformation (filter, select, groupBy) only adds a step to the plan. An action (count, collect, write) runs the plan and returns or saves a result.' },
            { q: 'Driver vs executor?', a: 'The driver runs your program, builds the plan and schedules tasks. Executors are processes on worker machines that run the tasks and hold data.' },
            { q: 'How is Spark fault tolerant?', a: 'Through lineage: it knows how each partition was computed, so it re-runs only the lost tasks on another executor.' }] },
        ],
        scene: { reset: true, ents: { ...CLUSTER, ...TASKS,
            i1: { type: 'tag', of: 'driver', num: '1', text: 'plans', dy: -30 },
            i2: { type: 'tag', of: 'cm', num: '2', text: 'gives machines', dx: 140, dy: 30 },
            i3: { type: 'tag', of: 't3', num: '3', text: 'run tasks', dx: 0, dy: -50 } },
          links: CL_LINKS, flows: RUN(0) },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['You know how one Spark job runs. Next: what happens when rows with the same key must meet on one machine, the shuffle.'],
        blocks: [{ type: 'checklist', items: [
          'Spark splits data into partitions and processes them in parallel, keeping data in memory.',
          'MapReduce writes to disk between steps; HDFS stores, YARN allocates resources.',
          'Driver plans and schedules; cluster manager gives machines; executors run one task per partition.',
          'Transformations are lazy; actions (count, collect, write) trigger a job → stages → tasks.',
          'Lost partitions are recomputed from lineage. Prefer DataFrames: Catalyst optimizes them.'] }],
        scene: { ents: { i1: null, i2: null, i3: null, p1: { state: 'hl' }, p2: { state: 'hl' }, p3: { state: 'hl' } }, flows: RUN(0) },
      },
    ],
  });
})();
