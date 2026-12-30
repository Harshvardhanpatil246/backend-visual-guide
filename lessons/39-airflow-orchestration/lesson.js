/* Lesson 39: Orchestration with Airflow: DAGs, Retries and Backfills (research: notes/research/R4-data-eng.md L8 + notes/research/lessons/39-airflow-orchestration.md) */
(() => {
  // --- the nightly orders DAG: wait for file → extract → transform → load → quality check (y = 30) ---
  const T = (x, color, icon, label, extra) => ({ type: 'box', pos: [x, 30], size: [60, 60, 38], color, icon, label, ...extra });
  const CHAIN = {
    sn: T(-300, 'yellow', 'eye', 'wait for file', { size: [54, 54, 32], sub: 'sensor' }),
    ex: T(-165, 'blue', 'db', 'extract'),
    tr: T(-30, 'accent', 'gear', 'transform'),
    ld: T(105, 'purple', 'arrow', 'load'),
    qc: T(240, 'green', 'check', 'quality check'),
  };
  const CHAIN_LINKS = { c1: { from: 'sn', to: 'ex' }, c2: { from: 'ex', to: 'tr' }, c3: { from: 'tr', to: 'ld' }, c4: { from: 'ld', to: 'qc' } };
  const RUN = (d = 0, every = 7) => [{ path: ['sn', 'ex', 'tr', 'ld', 'qc'], kind: 'job', label: 'run', delay: d, every, speed: 240 }];
  // --- Airflow's parts (top row, y = -130) ---
  const ARCH = {
    sched: { type: 'box', pos: [-230, -130], size: [56, 56, 36], color: 'purple', icon: 'clock', label: 'Scheduler' },
    dbm: { type: 'db', pos: [20, -130], r: 26, h: 44, color: 'blue', label: 'Metadata DB' },
    ui: { type: 'laptop', pos: [260, -130], icon: 'chart', label: 'API server + UI' },
  };
  // --- the timeline of daily data intervals (y = 150) ---
  const DAY = (x, d, color) => ({ type: 'box', pos: [x, 150], size: [110, 44, 8], color, top: d });
  const DAYS = { d26: DAY(-160, 'Dec 26', 'green'), d27: DAY(0, 'Dec 27', 'green'), d28: DAY(160, 'Dec 28', 'accent') };

  BK.lesson({
    id: 'airflow-orchestration',
    summary: 'How an orchestrator like Airflow runs a nightly pipeline: a DAG of tasks in dependency order, one run per data interval, retries on failure, and safe catchup and backfills.',
    minutes: 9,
    pronounce: { XCom: 'X com', TaskFlow: 'Task flow', BashOperator: 'Bash operator', cron: 'cron', up_for_retry: 'up for retry', retry_delay: 'retry delay', start_date: 'start date', Celery: 'Celery' },
    goals: [
      { text: 'Why an orchestrator instead of cron', step: 1 },
      { text: 'DAGs, tasks, operators and sensors', step: 2 },
      { text: 'Scheduler, executor, metadata DB, XCom', step: 3 },
      { text: 'Schedules and the data interval', step: 4 },
      { text: 'Retries and failure handling', step: 5 },
      { text: 'Catchup, backfill and idempotent tasks', step: 6 },
    ],
    steps: [
      {
        short: 'Why not cron', kind: 'why', title: 'Why not just cron?',
        body: [
          'Every night a food delivery company runs four jobs: extract yesterday\'s orders, transform them, load them into the warehouse, and check the result.',
          'With **cron** each script starts at a fixed time and hopes the one before finished. If transform fails at 2 AM, load still runs at 3 AM on bad data, nobody retries, and there is no history. An **orchestrator** like **Apache Airflow** runs tasks in dependency order, retries failures, records every run, and can re-run past days.',
        ],
        blocks: [
          { type: 'compare', left: { title: 'cron', items: ['Fixed times, no dependencies', 'No retries, no history', 'No re-run of past days'] }, right: { title: 'Airflow', items: ['Runs in dependency order', 'Retries, alerts, run history', 'Catchup and backfill'] } },
        ],
        scene: { ents: {
            cron: { type: 'box', pos: [-300, -130], size: [56, 56, 36], color: 'slate', icon: 'clock', label: 'cron' },
            ex: { ...CHAIN.ex, badge: '1:00 AM' }, tr: { ...CHAIN.tr, badge: '2:00 AM', state: 'bad' }, ld: { ...CHAIN.ld, badge: '3:00 AM' }, qc: { ...CHAIN.qc, badge: '4:00 AM' },
            tf: { type: 'tag', of: 'tr', text: 'failed, nobody retries', dy: -50, tone: 'bad' } },
          links: { k1: { from: 'cron', to: 'ex', dashed: true }, k2: { from: 'cron', to: 'tr', dashed: true }, k3: { from: 'cron', to: 'ld', dashed: true }, k4: { from: 'cron', to: 'qc', dashed: true } },
          flows: [
            { path: ['cron', 'ex'], kind: 'job', label: 'start', every: 8 },
            { path: ['cron', 'tr'], kind: 'fail', label: 'start', drop: true, delay: 1.6, every: 8 },
            { path: ['cron', 'ld'], kind: 'fail', label: 'runs anyway', delay: 3.2, every: 8 },
            { path: ['cron', 'qc'], kind: 'job', label: 'start', delay: 4.8, every: 8 }] },
      },
      {
        short: 'DAGs & tasks', kind: 'concept', title: 'DAGs, tasks and operators',
        body: [
          'An Airflow pipeline is a **DAG**, a directed acyclic graph: tasks plus arrows that say what runs first. Acyclic means no loops, so there is always an order to run in. The DAG is written as Python code.',
          'Each **task** comes from an **operator**, a ready-made template such as BashOperator, or from a plain Python function marked `@task` (TaskFlow). A **sensor** is a task that only waits for something, like a file landing in S3.',
        ],
        blocks: [
          { type: 'code', lang: 'python', lines: [
            'from airflow.sdk import dag, task',
            '@dag(schedule="@daily",',
            '     start_date=datetime(2026, 12, 1),',
            '     default_args={"retries": 2})',
            'def orders_nightly():',
            '    rows = transform(extract())',
            '    load(rows) >> quality_check()',
            'orders_nightly()'] },
        ],
        scene: { ents: { cron: null, tf: null, ...CHAIN,
            ac: { type: 'tag', of: 'qc', text: 'no arrow back: acyclic', dy: -30, tone: 'good' } },
          links: CHAIN_LINKS,
          flows: [{ path: ['sn', 'ex'], kind: 'event', label: 'file arrived', every: 7 }, ...RUN(1.4)] },
      },
      {
        short: 'Airflow\'s parts', kind: 'how', title: 'Who runs what: Airflow\'s parts',
        body: [
          'The **DAG processor** parses your DAG files. The **scheduler** decides which tasks are due and hands them to the **executor**, which runs them in its own process or on separate **workers** (Celery or Kubernetes for many workers).',
          'Every task\'s state goes into the **metadata database**, and the **API server** shows it in the web UI. Tasks can pass small values through **XCom**, stored in that database. Big data never goes through XCom: tasks write it to storage and pass only the path.',
        ],
        blocks: [
          { type: 'callout', tone: 'tip', title: 'Orchestrate, do not compute', text: 'Airflow tells Spark or the warehouse what to run and when. The heavy data work happens there, not inside Airflow\'s workers.' },
        ],
        scene: { ents: { ac: null, ...ARCH,
            nx: { type: 'note', pos: [0, 135], text: 'executor: tasks run on workers (Local, Celery, Kubernetes)', size: 'small', tone: 'muted' } },
          links: { a1: { from: 'sched', to: 'dbm' }, a2: { from: 'ui', to: 'dbm' } },
          flows: [
            { path: ['sched', 'ex'], kind: 'job', label: 'queue task', every: 7 },
            { path: ['ex', 'dbm'], kind: 'sql', label: 'state: success', delay: 1.6, every: 7 },
            { path: ['ex', 'tr'], kind: 'token', label: 'XCom: file path', delay: 3, every: 7 },
            { path: ['ui', 'dbm'], kind: 'req', label: 'read', back: { kind: 'res', label: 'states' }, delay: 4.2, every: 7 }] },
      },
      {
        short: 'Data interval', kind: 'how', title: 'Schedules and the data interval',
        body: [
          'A DAG with `schedule="@daily"` gets one run per day. Each run covers a **data interval**: the run for 28 December covers 28 Dec 00:00 to 29 Dec 00:00, and it starts only after that interval ends, just after midnight on the 29th.',
          'The run\'s **logical date** is the start of its interval. Build queries from the interval, never from "now": then each run loads exactly its own day, and re-running it later gives the same result.',
        ],
        blocks: [{ type: 'code', lang: 'sql', lines: [
          '-- extract, for one run',
          'SELECT * FROM orders',
          'WHERE created_at >= :interval_start',
          '  AND created_at <  :interval_end;'] }],
        scene: { ents: { sched: null, dbm: null, ui: null, nx: null, ...DAYS, d28: { ...DAYS.d28, state: 'hl' },
            iv: { type: 'card', pos: [0, -128], title: 'Run for 28 December', icon: 'clock', color: 'accent', lines: ['covers: 28 Dec 00:00 → 29 Dec 00:00', 'starts: just after 29 Dec 00:00'] } },
          flows: [{ path: ['d28', 'ex'], kind: 'event', label: 'interval ended', every: 7 }, ...RUN(1.6)] },
      },
      {
        short: 'Retries', kind: 'how', title: 'Retries and failures',
        body: [
          'Networks blip and APIs time out, so tasks get **retries**. Airflow\'s default is 0; with `retries=2` and the default 5-minute `retry_delay`, a failed task goes to `up_for_retry` and runs again. Only after the last try is it marked `failed`, and a failure callback can alert the team.',
          'Downstream tasks wait: load never runs on top of a failed transform. After fixing the cause, you **clear** the failed task (and its downstream tasks) in the UI, and Airflow runs them again.',
        ],
        blocks: [{ type: 'flow', items: ['running', 'failed try', 'up_for_retry', 'running', 'success'], hl: [2, 4] }],
        scene: { ents: { iv: null, d26: { state: 'dim' }, d27: { state: 'dim' }, d28: { state: 'dim' },
            tr: { badge: 'try 2 of 3', state: 'busy' },
            st: { type: 'card', pos: [0, -128], title: 'transform: task states', icon: 'refresh', color: 'red', lines: ['running → failed → up_for_retry', 'wait 5 min → running → success'] },
            wt: { type: 'tag', of: 'ld', text: 'waits for transform', dy: -30, tone: 'info' } },
          flows: [
            { path: ['ex', 'tr'], kind: 'fail', label: 'try 1', drop: true, every: 8 },
            { path: ['ex', 'tr'], kind: 'ok', label: 'try 2', delay: 2.6, every: 8 },
            { path: ['tr', 'ld', 'qc'], kind: 'ok', label: 'continue', delay: 4.4, every: 8 }] },
      },
      {
        short: 'Catchup & backfill', kind: 'how', title: 'Catchup and backfill',
        body: [
          'Say the DAG starts today, but you need last week too. **Catchup** makes the scheduler create a run for every missed interval since `start_date`. In Airflow 3 it is off by default (`catchup=False`); Airflow 2 had it on.',
          'A **backfill** re-runs chosen past intervals on demand, for example after fixing a bug. Both are safe only if tasks are **idempotent**: each run overwrites its own day instead of appending, so running it twice gives the same result (lesson 40).',
        ],
        blocks: [{ type: 'code', lang: 'bash', lines: [
          'airflow backfill create \\',
          '  --dag-id orders_nightly \\',
          '  --from-date 2026-12-26 \\',
          '  --to-date 2026-12-28'] }],
        scene: { ents: { st: null, wt: null, ...DAYS, d26: { ...DAYS.d26, color: 'teal', state: 'hl' }, d27: { ...DAYS.d27, color: 'teal', state: 'hl' }, d28: { ...DAYS.d28, color: 'teal', state: 'hl' },
            bf: { type: 'card', pos: [0, -128], title: 'Backfill 26 to 28 Dec', icon: 'refresh', color: 'teal', lines: ['3 runs, one per day', 'each overwrites its own day'] },
            ip: { type: 'tag', of: 'ld', text: 'overwrite, not append', dy: -30, tone: 'good' } },
          flows: [
            { path: ['d26', 'ex'], kind: 'event', label: 'Dec 26', every: 7 },
            { path: ['d27', 'ex'], kind: 'event', label: 'Dec 27', delay: 0.8, every: 7 },
            { path: ['d28', 'ex'], kind: 'event', label: 'Dec 28', delay: 1.6, every: 7 },
            ...RUN(2.6)] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['Interviewers ask what Airflow does, why not cron, and how catchup and backfill work. Answer with a real DAG and say why each task is idempotent.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'Airflow is an orchestrator: it runs workflows written in Python as DAGs, executing tasks in dependency order on a schedule, retrying failures, recording every run, and re-running past intervals through catchup and backfill.' },
          { type: 'say', title: '30-second answer', text: 'I write the nightly pipeline as a DAG: a sensor waits for the file, then extract, transform, load and a quality check. The scheduler starts each run after its daily data interval ends, and the executor runs the tasks on workers; states go to the metadata database and the UI. Tasks have retries and a failure alert. Each task reads only its interval and overwrites its own day, so retries and backfills are safe. Data moves through storage, not XCom.' },
          { type: 'qa', items: [
            { q: 'Why not cron?', a: 'cron only starts scripts at fixed times. Airflow adds dependencies, retries, alerts, run history and backfills.' },
            { q: 'Operator vs task vs sensor?', a: 'An operator is a template; a task is one use of it in a DAG; a sensor is a task that waits for an event.' },
            { q: 'When does the daily run for 28 Dec start?', a: 'After its data interval ends: just after 29 Dec 00:00.' },
            { q: 'What is catchup?', a: 'Creating runs for every missed interval since start_date. Off by default in Airflow 3.' }] },
        ],
        scene: { reset: true, ents: { ...ARCH, ...CHAIN, ...DAYS }, links: { ...CHAIN_LINKS, a1: { from: 'sched', to: 'dbm' }, a2: { from: 'ui', to: 'dbm' } },
          flows: [{ path: ['sched', 'sn'], kind: 'job', label: 'start run', every: 8 }, ...RUN(1.2, 8), { path: ['qc', 'dbm'], kind: 'sql', label: 'success', delay: 5.4, every: 8 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['You can now run a pipeline on a schedule and recover from failures. Next: how to load only what changed, and make every re-run safe.'],
        blocks: [{ type: 'checklist', items: [
          'An orchestrator runs tasks in dependency order, retries them, records runs and re-runs the past.',
          'A DAG is tasks plus arrows with no cycles; tasks come from operators, @task functions or sensors.',
          'Scheduler decides, executor and workers run, metadata DB stores state, UI shows it; XCom only for small values.',
          'Each run covers one data interval and starts after it ends; build queries from the interval.',
          'Retries handle blips; catchup (off by default in Airflow 3) and backfill re-run the past, safely only if idempotent.'] }],
        scene: { ents: { tr: { state: 'hl' } }, flows: RUN(0) },
      },
    ],
  });
})();
