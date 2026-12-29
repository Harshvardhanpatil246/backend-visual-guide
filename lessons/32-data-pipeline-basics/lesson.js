/* Lesson 32: Data Pipelines: ETL vs ELT, Batch vs Stream (research: notes/research/R4-data-eng.md, lesson L1) */
(() => {
  // --- the main map: sources (left) -> pipeline pad (staging + transform) -> analytics pad (warehouse) -> dashboard ---
  const SRC = {
    odb: { type: 'db', on: null, pos: [-320, -110], r: 26, h: 46, color: 'blue', label: 'Orders DB' },
    papi: { type: 'cloud', pos: [-320, 5], w: 96, top: '{ JSON }', label: 'Payments API' },
    rev: { type: 'stack', pos: [-320, 118], size: [56, 42], n: 3, color: 'yellow', label: 'Reviews', sub: 'text · photos' },
  };
  const MPAD = { type: 'pad', pos: [-95, 20], size: [125, 125, 12], label: 'Pipeline' };
  const WPAD = { type: 'pad', pos: [210, 20], size: [160, 160, 12], label: 'Analytics (OLAP)' };
  const WH = { type: 'db', on: 'wpad', pos: [165, 30], r: 32, h: 56, color: 'purple', label: 'Warehouse' };
  const DASH = { type: 'laptop', pos: [322, 118], icon: 'chart', label: 'Dashboard' };
  const STG = { type: 'stack', on: 'mpad', pos: [-150, 12], size: [54, 40], n: 3, color: 'sand', label: 'Staging', sub: 'raw copy' };
  const WK = { type: 'box', on: 'mpad', pos: [-40, 12], size: [60, 60, 40], color: 'accent', icon: 'gear', label: 'Transform' };
  const MAP = { ...SRC, mpad: MPAD, wpad: WPAD, wh: WH, dash: DASH, stg: STG, wk: WK };
  const MAP_LINKS = {
    e1: { from: 'odb', to: 'stg' }, e2: { from: 'papi', to: 'stg' }, e3: { from: 'rev', to: 'stg' },
    e4: { from: 'stg', to: 'wk' }, e5: { from: 'wk', to: 'wh' }, e6: { from: 'wh', to: 'dash' },
  };

  BK.lesson({
    id: 'data-pipeline-basics',
    summary: 'How data moves from app databases, APIs and files into a warehouse: the three ETL stages, ETL vs ELT, and batch vs stream.',
    minutes: 8,
    pronounce: { BigQuery: 'Big Query', dbt: 'D B T', UPI: 'U P I', PySpark: 'Pie Spark', updated_at: 'updated at' },
    goals: [
      { text: 'Why analytics needs its own copy of the data', step: 1 },
      { text: 'Structured, semi-structured and unstructured data', step: 2 },
      { text: 'Extract, transform, load: what each stage does', step: 4 },
      { text: 'ETL vs ELT: where the transform runs', step: 5 },
      { text: 'Batch vs stream processing', step: 6 },
      { text: 'The 30-second interview answer', step: 7 },
    ],
    steps: [
      {
        short: 'Why a pipeline', kind: 'why', title: 'Why move data at all?',
        body: [
          'A food delivery app keeps every order in its **app database** (OLTP, from the DBMS course). It is built for many small, fast reads and writes while customers order.',
          'The business also asks big questions, like revenue per city for the whole year. That query scans millions of rows and would slow down ordering. So we copy the data to a **warehouse** built for analytics. A **data pipeline** is the automated process that copies and cleans it.',
        ],
        blocks: [
          { type: 'compare', left: { title: 'App database (OLTP)', items: ['Serves the live app', 'Small, fast reads and writes'] }, right: { title: 'Warehouse (OLAP)', items: ['Serves analysts and dashboards', 'Big scans over history'] } },
        ],
        scene: { ents: {
            apad: { type: 'pad', pos: [-262, 30], size: [140, 140, 12], label: 'App (OLTP)' },
            api: { type: 'server', on: 'apad', pos: [-300, 10], size: [56, 56], units: 2, label: 'Order API' },
            odb: { type: 'db', on: 'apad', pos: [-205, 50], r: 26, h: 46, color: 'blue', label: 'Orders DB' },
            wk: { type: 'box', pos: [-60, 20], size: [60, 60, 40], color: 'accent', icon: 'pipe', label: 'Pipeline' },
            wpad: WPAD, wh: WH, dash: DASH,
            t1: { type: 'tag', of: 'odb', text: 'small, fast writes', dx: 40, dy: -34, tone: 'info' },
            t2: { type: 'tag', of: 'wh', text: 'big scans over history', dx: 0, dy: -34, tone: 'accent' } },
          links: { a1: { from: 'api', to: 'odb' }, p1: { from: 'odb', to: 'wk' }, e5: { from: 'wk', to: 'wh' }, e6: { from: 'wh', to: 'dash' } },
          flows: [
            { path: ['api', 'odb'], kind: 'req', count: 3, gap: 0.4, every: 2.6 },
            { path: ['dash', 'odb'], kind: 'fail', label: '1-year report', drop: true, every: 9, speed: 280 },
            { path: ['odb', 'wk', 'wh'], kind: 'data', label: 'copy rows', delay: 3, every: 9 },
            { path: ['dash', 'wh'], kind: 'sql', label: 'report', back: { kind: 'ok', label: 'fast' }, delay: 5.6, every: 9 }] },
      },
      {
        short: 'Sources', kind: 'concept', title: 'Sources and the three kinds of data',
        body: [
          'Data comes from many **sources**: the app database, partner APIs, files, and events from the mobile app.',
          'It comes in three shapes. **Structured** data has fixed rows and columns, like the orders table. **Semi-structured** data has keys but a flexible shape, like JSON from the payments API. **Unstructured** data has no fixed shape at all: review text, food photos, call recordings.',
        ],
        blocks: [
          { type: 'table', head: ['Type', 'Examples'], rows: [['Structured', 'orders table, CSV'], ['Semi-structured', 'JSON, XML, app events'], ['Unstructured', 'text, images, audio']] },
        ],
        scene: { ents: {
            apad: null, api: null, t1: null, t2: null,
            ...SRC, papi: { ...SRC.papi, state: 'hl' }, rev: { ...SRC.rev, state: 'hl' }, odb: { ...SRC.odb, state: 'hl' },
            mpad: MPAD, wk: { ...WK, state: 'dim' }, wh: { state: 'dim' }, dash: { state: 'dim' },
            g1: { type: 'tag', of: 'odb', text: 'structured', dx: 105, dy: 30, tone: 'good' },
            g2: { type: 'tag', of: 'papi', text: 'semi-structured', dx: 110, dy: 20, tone: 'info' },
            g3: { type: 'tag', of: 'rev', text: 'unstructured', dx: 110, dy: 30, tone: 'accent' } },
          links: { p1: null, e1: { from: 'odb', to: 'wk' }, e2: { from: 'papi', to: 'wk' }, e3: { from: 'rev', to: 'wk' } },
          flows: [
            { path: ['odb', 'wk'], kind: 'sql', label: '101, Pune, 450', every: 5 },
            { path: ['papi', 'wk'], kind: 'event', label: '{"amt": 450}', delay: 1.4, every: 5 },
            { path: ['rev', 'wk'], kind: 'job', label: 'photo.jpg', delay: 2.8, every: 5 }] },
      },
      {
        short: 'Extract', kind: 'how', title: 'Extract: copy the data out of the sources',
        body: [
          '**Extract** reads data from each source: a query on the database, a call to the API, a pickup of new files. It changes nothing in the source.',
          'A **full** extract copies the whole table every run: simple, but slow as data grows. An **incremental** extract copies only rows changed since the last run, using a column like `updated_at` (lesson 40).',
          'The raw copy lands first in a **staging** area, so a failed step can re-run without hitting the source again.',
        ],
        blocks: [{ type: 'code', lang: 'sql', lines: [
          '-- full: every row, every run',
          'SELECT * FROM orders;',
          '-- incremental: only what changed',
          'SELECT * FROM orders',
          'WHERE updated_at > :last_run;'] }],
        scene: { ents: { g1: null, g2: null, g3: null, stg: { ...STG, state: 'hl' }, wk: { state: 'dim' }, wh: { state: 'dim' }, dash: { state: 'dim' },
            ext: { type: 'card', pos: [-122, -84], title: 'Incremental extract', icon: 'db', color: 'blue', lines: ['SELECT * FROM orders', 'WHERE updated_at > :last_run'] } },
          links: { e1: { to: 'stg' }, e2: { to: 'stg' }, e3: { to: 'stg' }, e4: { from: 'stg', to: 'wk' } },
          flows: [
            { path: ['odb', 'stg'], kind: 'sql', label: 'changed rows', every: 4.5 },
            { path: ['papi', 'stg'], kind: 'event', label: 'JSON', delay: 0.9, every: 4.5 },
            { path: ['rev', 'stg'], kind: 'job', label: 'files', delay: 1.8, every: 4.5 }] },
      },
      {
        short: 'Transform & load', kind: 'how', title: 'Transform, then load',
        body: [
          '**Transform** turns raw data into correct, useful tables. The usual jobs: **clean** (fix types, trim spaces, handle nulls), **dedupe** (the same payment arrived twice), **join** (orders with restaurants) and **aggregate** (revenue per city per day).',
          '**Load** writes the result into the warehouse. Dashboards, analysts and ML models then read from there, never from the app database.',
        ],
        blocks: [{ type: 'code', lang: 'python', caption: 'PySpark is taught in lesson 36. Read it as plain steps.', lines: [
          'df = spark.read.json("raw/orders/")',
          'df = (df.dropDuplicates(["order_id"])',
          '  .filter("amount IS NOT NULL")',
          '  .join(restaurants, "restaurant_id"))',
          'rev = df.groupBy("city").sum("amount")',
          'rev.write.mode("overwrite") \\',
          '  .saveAsTable("city_revenue")'] }],
        scene: { ents: { ext: null, wk: { state: 'hl' },
            before: { type: 'card', pos: [-140, -80], title: 'Raw rows', icon: 'list', color: 'yellow', lines: ['101 | pune | 450', '101 | pune | 450  (twice)', '102 | MUMBAI | 300', '103 | Pune | null'] },
            after: { type: 'card', pos: [180, -92], title: 'city_revenue', icon: 'check', color: 'green', lines: ['Pune: 450', 'Mumbai: 300'] } },
          flows: [
            { path: ['stg', 'wk'], kind: 'data', label: 'raw rows', every: 6 },
            { path: ['wk', 'wh'], kind: 'ok', label: 'clean rows', delay: 1.4, every: 6 },
            { path: ['wh', 'dash'], kind: 'res', label: 'chart', delay: 3, every: 6 }] },
      },
      {
        short: 'ETL vs ELT', kind: 'compare', title: 'ETL vs ELT: where the transform runs',
        body: [
          'In **ETL** (extract, transform, load) a separate worker transforms the data before loading, so only clean data reaches the warehouse.',
          'In **ELT** (extract, load, transform) the raw data is loaded first and then transformed inside the warehouse with SQL. Cloud warehouses like Snowflake and BigQuery have cheap, scalable compute, and the raw data stays, so you can re-transform it any time.',
        ],
        blocks: [
          { type: 'compare', left: { title: 'ETL', items: ['Transform on a worker (Python, Spark)', 'Can mask sensitive data before storing'] }, right: { title: 'ELT', items: ['Transform in the warehouse with SQL (**dbt** is the popular tool)', 'Raw data kept for re-runs'] } },
        ],
        scene: { ents: { before: null, after: null,
            wk: { on: 'wpad', pos: [250, -12], size: [56, 56, 40], label: 'Transform', state: 'hl' },
            ld: { type: 'box', on: 'mpad', pos: [-40, 12], size: [60, 60, 40], color: 'slate', icon: 'arrow', label: 'Load only' },
            elt: { type: 'card', pos: [-120, -84], title: 'ELT: transform with SQL', icon: 'db', color: 'purple', lines: ['CREATE TABLE city_revenue AS', 'SELECT city, SUM(amount)', 'FROM raw_orders GROUP BY city'] } },
          links: { e4: { from: 'stg', to: 'ld' }, e7: { from: 'ld', to: 'wh' } },
          flows: [
            { path: ['stg', 'ld', 'wh'], kind: 'data', label: 'raw rows', every: 6.5 },
            { path: ['wh', 'wk'], kind: 'sql', label: 'SQL', back: { kind: 'ok', label: 'clean' }, delay: 2.2, every: 6.5 },
            { path: ['wh', 'dash'], kind: 'res', label: 'chart', delay: 4.4, every: 6.5 }] },
      },
      {
        short: 'Batch vs stream', kind: 'compare', title: 'Batch vs stream: how often data moves',
        body: [
          '**Batch** processing handles data in big chunks on a schedule: every night, load yesterday\'s orders. It is simple and efficient, but the data is hours old.',
          '**Stream** processing handles each event within seconds. A suspicious UPI payment should raise an alert now, not tomorrow. Events usually flow through **Kafka** (lesson 38). Streaming is harder to build and run, so use it only when fresh data matters.',
        ],
        blocks: [
          { type: 'compare', left: { title: 'Batch', items: ['Chunks on a schedule', 'Hours late: daily report'] }, right: { title: 'Stream', items: ['Each event on arrival', 'Seconds late: fraud alert'] } },
          { type: 'callout', tone: 'note', title: 'Lambda architecture', text: 'Runs both: a stream path for quick numbers, a batch path that later recomputes exact ones.' },
        ],
        scene: { reset: true, ents: {
            nb: { type: 'note', pos: [-372, -196], text: 'BATCH: big chunks on a schedule', size: 'small', tone: 'accent', align: 'start' },
            odb: { type: 'db', pos: [-300, -90], r: 26, h: 46, color: 'blue', label: 'Orders DB' },
            bjob: { type: 'box', pos: [-60, -90], size: [60, 60, 40], color: 'accent', icon: 'clock', label: 'Nightly job' },
            wh: { type: 'db', pos: [190, -90], r: 32, h: 56, color: 'purple', label: 'Warehouse' },
            ns: { type: 'note', pos: [-372, 14], text: 'STREAM: every event, in seconds', size: 'small', tone: 'good', align: 'start' },
            upi: { type: 'phone', pos: [-300, 92], label: 'UPI app' },
            kq: { type: 'queue', pos: [-128, 90], items: ['', '', '', '', ''], cell: 18, itemColor: 'purple', label: 'Kafka' },
            sjob: { type: 'box', pos: [52, 90], size: [60, 60, 40], color: 'teal', icon: 'bolt', label: 'Stream job' },
            alert: { type: 'box', pos: [228, 90], size: [56, 56, 40], color: 'red', icon: 'bell', label: 'Fraud alert' },
            tb: { type: 'tag', of: 'bjob', text: 'latency: hours', dx: 0, dy: -24, tone: 'accent' },
            ts: { type: 'tag', of: 'sjob', text: 'latency: seconds', dx: 0, dy: -24, tone: 'good' } },
          links: { b1: { from: 'odb', to: 'bjob' }, b2: { from: 'bjob', to: 'wh' }, s1: { from: 'upi', to: 'kq' }, s2: { from: 'kq', to: 'sjob' }, s3: { from: 'sjob', to: 'alert' } },
          flows: [
            { path: ['odb', 'bjob', 'wh'], kind: 'data', label: '1 day of orders', every: 8, speed: 170 },
            { path: ['upi', 'kq', 'sjob'], kind: 'event', count: 6, gap: 0.5, every: 3.4 },
            { path: ['sjob', 'alert'], kind: 'fail', label: 'alert', delay: 2, every: 3.4 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['Interviewers ask this to check that you can name the stages and the trade-offs. Walk the data from source to dashboard.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'A data pipeline is an automated process that moves data from sources to a destination such as a warehouse or lake, cleaning and reshaping it on the way, either in batches on a schedule or continuously as a stream.' },
          { type: 'say', title: '30-second answer', text: 'I split it into source, ingest, store, transform and serve. Data comes from app databases, APIs and events. Ingestion extracts it, fully or incrementally, into raw storage. The transform cleans, dedupes, joins and aggregates it: on a worker before loading (ETL) or in the warehouse with SQL (ELT). The warehouse serves dashboards and ML, and an orchestrator like Airflow schedules, retries and monitors every step.' },
          { type: 'qa', items: [
            { q: 'What is ETL?', a: 'Extract data from the sources, transform it (clean, dedupe, join, aggregate), and load it into the warehouse.' },
            { q: 'ETL vs ELT?', a: 'ETL transforms on a separate worker before loading. ELT loads raw data first and transforms it inside the warehouse with SQL.' },
            { q: 'Batch vs stream?', a: 'Batch processes chunks on a schedule (minutes to hours of delay). Stream processes each event within seconds.' },
            { q: 'What are the 4 Vs of big data?', a: 'Volume (how much), Velocity (how fast it arrives), Variety (how many formats), Veracity (how trustworthy it is).' }] },
        ],
        scene: { reset: true, ents: { ...MAP,
            sched: { type: 'box', pos: [60, -140], size: [56, 56, 36], color: 'purple', icon: 'clock', label: 'Airflow' },
            n1: { type: 'tag', of: 'odb', num: '1', text: 'source', dx: 0, dy: -16 },
            n2: { type: 'tag', of: 'stg', num: '2', text: 'ingest + store', dx: -30, dy: -36 },
            n3: { type: 'tag', of: 'wk', num: '3', text: 'transform', dx: -10, dy: -36 },
            n4: { type: 'tag', of: 'wh', num: '4', text: 'serve', dx: 0, dy: -30 },
            n5: { type: 'tag', of: 'sched', num: '5', text: 'orchestrate + monitor', dx: 110, dy: 40, tone: 'info' } },
          links: { ...MAP_LINKS, o1: { from: 'sched', to: 'stg', dashed: true }, o2: { from: 'sched', to: 'wk', dashed: true } },
          flows: [
            { path: ['odb', 'stg', 'wk', 'wh', 'dash'], kind: 'data', label: 'orders', every: 8, speed: 280 },
            { path: ['papi', 'stg'], kind: 'event', delay: 0.6, every: 8 },
            { path: ['rev', 'stg'], kind: 'job', delay: 1.2, every: 8 },
            { path: ['sched', 'stg'], kind: 'job', label: 'run', delay: 4, every: 8 },
            { path: ['sched', 'wk'], kind: 'job', label: 'run', delay: 5, every: 8 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['You followed data from the app database to a dashboard. The next lessons zoom into each box: where it is stored, how Spark transforms it, how Kafka streams it, and how Airflow runs it.'],
        blocks: [{ type: 'checklist', items: [
          'A pipeline copies data from sources to a warehouse or lake, so analysis never slows the app.',
          'Structured = fixed columns; semi-structured = JSON with keys; unstructured = text, images, audio.',
          'Extract (full or incremental) → transform (clean, dedupe, join, aggregate) → load.',
          'ETL transforms before loading; ELT loads raw data and transforms with SQL in the warehouse.',
          'Batch = chunks on a schedule, hours late; stream = each event in seconds.'] }],
        scene: { ents: { n1: null, n2: null, n3: null, n4: null, n5: null, wk: { state: 'hl' } },
          flows: [{ path: ['odb', 'stg', 'wk', 'wh', 'dash'], kind: 'data', label: 'orders', every: 7, speed: 280 },
            { path: ['papi', 'stg'], kind: 'event', delay: 0.6, every: 7 },
            { path: ['rev', 'stg'], kind: 'job', delay: 1.2, every: 7 }] },
      },
    ],
  });
})();
