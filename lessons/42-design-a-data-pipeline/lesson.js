/* Lesson 42: Design Walk-Through: a Data Pipeline (research: notes/research/R4-data-eng.md L11 + notes/research/lessons/42-design-a-data-pipeline.md) */
(() => {
  // --- the full map: sources (left), Kafka + CDC, the lake layers (middle row), stream leg (top), consumers (right) ---
  const SRC = {
    app: { type: 'phone', pos: [-345, -110], label: 'Web + app', sub: 'clickstream' },
    odb: { type: 'db', pos: [-345, 50], r: 22, h: 40, color: 'blue', label: 'Orders DB' },
  };
  const USE = {
    live: { type: 'laptop', pos: [140, -165], icon: 'bolt', label: 'Live view', sub: 'every minute' },
    ml: { type: 'chip', pos: [330, -85], size: [54, 54], icon: 'brain', label: 'ML features' },
    dash: { type: 'laptop', pos: [330, 50], icon: 'chart', label: 'Daily dashboard' },
  };
  const INGEST = {
    dbz: { type: 'box', pos: [-225, 50], size: [44, 44, 30], color: 'teal', icon: 'eye', label: 'CDC' },
    kq: { type: 'queue', pos: [-200, -60], items: ['', '', '', ''], cell: 18, itemColor: 'purple', label: 'Kafka' },
    br: { type: 'stack', pos: [-75, 50], size: [46, 34], n: 3, color: 'accent', label: 'Bronze', sub: 'raw' },
  };
  const LAKE = {
    sv: { type: 'db', pos: [45, 50], r: 22, h: 38, color: 'slate', label: 'Silver', sub: 'clean' },
    gd: { type: 'db', pos: [165, 50], r: 22, h: 38, color: 'yellow', label: 'Gold', sub: 'star schema' },
  };
  const AF = { af: { type: 'box', pos: [45, 175], size: [50, 50, 32], color: 'purple', icon: 'clock', label: 'Airflow', sub: 'nightly DAG' } };
  const SJ = { sj: { type: 'box', pos: [-45, -165], size: [50, 50, 34], color: 'teal', icon: 'bolt', label: 'Streaming job' } };
  const L_IN = { i1: { from: 'app', to: 'kq' }, i2: { from: 'odb', to: 'dbz' }, i3: { from: 'dbz', to: 'kq' }, i4: { from: 'kq', to: 'br' } };
  const L_LAKE = { k1: { from: 'br', to: 'sv' }, k2: { from: 'sv', to: 'gd' }, k3: { from: 'gd', to: 'dash' }, k4: { from: 'gd', to: 'ml' } };
  const L_AF = { a1: { from: 'af', to: 'sv', dashed: true }, a2: { from: 'af', to: 'gd', dashed: true }, a3: { from: 'af', to: 'br', dashed: true } };
  const L_SJ = { s1: { from: 'kq', to: 'sj' }, s2: { from: 'sj', to: 'live' } };
  const FULL = { ...SRC, ...USE, ...INGEST, ...LAKE, ...AF, ...SJ };
  const FULL_LINKS = { ...L_IN, ...L_LAKE, ...L_AF, ...L_SJ };
  const ALL_FLOWS = [
    { path: ['app', 'kq'], kind: 'event', count: 3, gap: 0.4, every: 8 },
    { path: ['odb', 'dbz', 'kq'], kind: 'sql', label: 'change', delay: 0.6, every: 8 },
    { path: ['kq', 'sj', 'live'], kind: 'event', label: 'per minute', delay: 1.6, every: 8 },
    { path: ['kq', 'br', 'sv', 'gd', 'dash'], kind: 'data', label: 'nightly', delay: 2.4, every: 8, speed: 260 },
    { path: ['gd', 'ml'], kind: 'ok', label: 'features', delay: 5.6, every: 8 }];

  BK.lesson({
    id: 'design-a-data-pipeline',
    summary: 'A repeatable answer to "design a data pipeline": clarify, ingest, store, transform, orchestrate and check, then serve and monitor, shown on an e-commerce clickstream and orders pipeline.',
    minutes: 10,
    pronounce: { Debezium: 'Dee-bee-zium', CDC: 'C D C', fact_orders: 'fact orders', fact_page_views: 'fact page views', dim_customer: 'dim customer', SCD: 'S C D' },
    goals: [
      { text: 'Clarify and estimate volume', step: 1 },
      { text: 'Ingest: Kafka and CDC', step: 2 },
      { text: 'Store: medallion lakehouse', step: 3 },
      { text: 'Transform: Spark, star schema', step: 4 },
      { text: 'Orchestrate, check, monitor', step: 5 },
      { text: 'Serve: batch plus a live stream', step: 6 },
    ],
    steps: [
      {
        short: 'Clarify', kind: 'concept', title: 'Start with questions, not boxes',
        body: [
          'The prompt: design a pipeline for an e-commerce site that feeds a daily sales dashboard and a live orders view. Do not draw boxes yet. Ask first: what are the sources, how much data, how fresh must it be, and who reads it?',
          'Then estimate out loud. The numbers pick the tools: a hundred million small click events a day needs a log like Kafka, while one lakh orders a day is small enough for CDC.',
        ],
        blocks: [
          { type: 'flow', items: ['Clarify', 'Ingest', 'Store', 'Transform', 'Orchestrate + check', 'Serve + monitor'], hl: [0] },
          { type: 'callout', tone: 'tip', text: 'The numbers on the stage are assumptions. In an interview, say your assumptions and ask if they are right.' },
        ],
        scene: { ents: { ...SRC, ...USE,
            est: { type: 'card', pos: [-80, 15], title: 'Clarify + estimate (assumed)', icon: 'search', color: 'yellow', lines: ['2 M users × 50 events a day', '= 100 M events ≈ 100 GB/day raw', '≈ 1,160 events/s on average', 'orders: 1 lakh a day (small)', 'dashboard by 8 AM; live: ~1 min'] } },
          flows: [
            { path: ['app', 'est'], kind: 'event', label: 'how many?', every: 7 },
            { path: ['odb', 'est'], kind: 'sql', label: 'how many?', delay: 1, every: 7 },
            { path: ['est', 'live'], kind: 'req', label: 'how fresh?', delay: 2.4, every: 7 },
            { path: ['est', 'dash'], kind: 'req', label: 'who reads?', delay: 3.4, every: 7 }] },
      },
      {
        short: 'Ingest', kind: 'how', title: 'Ingest: every source into one place',
        body: [
          'Click events are many and small, so the web and app servers send them to a **Kafka** topic (lesson 38). Orders live in PostgreSQL; **CDC** with Debezium streams every insert, update and delete into Kafka as well (lesson 40).',
          'Everything lands first, unchanged, in the **bronze** layer of the lake. Keeping the raw data means any later step can be fixed and re-run from it.',
        ],
        blocks: [{ type: 'table', head: ['Source', 'Ingest with', 'Why'], rows: [['clickstream', 'Kafka', 'huge volume, real time'], ['orders DB', 'CDC (Debezium)', 'sees updates and deletes'], ['product catalogue', 'daily batch extract', 'changes rarely']] }],
        scene: { ents: { est: null, ...INGEST, br: { ...INGEST.br, state: 'hl' } },
          links: L_IN,
          flows: [
            { path: ['app', 'kq'], kind: 'event', count: 4, gap: 0.35, labels: ['click', 'view', 'cart', 'click'], every: 7 },
            { path: ['odb', 'dbz', 'kq'], kind: 'sql', label: 'order update', delay: 1.4, every: 7 },
            { path: ['kq', 'br'], kind: 'data', label: 'raw events', delay: 3, every: 7 }] },
      },
      {
        short: 'Store', kind: 'how', title: 'Store: a lakehouse in medallion layers',
        body: [
          'Keep the data in a lakehouse (lesson 33): files in cheap object storage, as Delta tables with ACID writes. **Bronze** keeps raw events, **silver** holds cleaned and deduplicated tables, **gold** holds the business tables the dashboard reads.',
          'Underneath it is Parquet, and big tables are partitioned by event date (lesson 35), because almost every query and every nightly run asks for a date range.',
        ],
        blocks: [{ type: 'layers', items: [{ title: 'Gold', sub: 'star schema, daily revenue, funnel' }, { title: 'Silver', sub: 'clean, deduped, partitioned by date', hl: true }, { title: 'Bronze', sub: 'raw events as they arrived' }] }],
        scene: { ents: { ...LAKE, sv: { ...LAKE.sv, state: 'hl' },
            lay: { type: 'card', pos: [45, -40], title: 'Lake layout', icon: 'layers', color: 'blue', lines: ['silver/clicks/date=2026-12-28/', 'silver/clicks/date=2026-12-29/'] } },
          links: { ...L_IN, ...L_LAKE },
          flows: [{ path: ['kq', 'br', 'sv', 'gd'], kind: 'data', label: 'by date', every: 7, speed: 240 }] },
      },
      {
        short: 'Transform & model', kind: 'how', title: 'Transform and model',
        body: [
          'Spark jobs (lessons 36 and 37) turn bronze into silver: parse the JSON, drop duplicate event ids, fix types, and join page views to orders, broadcasting the small product table.',
          'Silver becomes gold as a **star schema** (lesson 34): fact_orders and fact_page_views, with dimensions for customer (SCD Type 2), product and date. Every write is idempotent: overwrite the day\'s partition or MERGE on the key (lesson 40), so re-runs never double count.',
        ],
        blocks: [{ type: 'table', head: ['Gold table', 'Grain or note'], rows: [['fact_orders', 'one row per order'], ['fact_page_views', 'one row per page view'], ['dim_customer', 'SCD Type 2'], ['dim_product, dim_date', 'descriptions']] }],
        scene: { ents: { lay: null, sv: { state: null }, gd: { state: 'hl' },
            t1: { type: 'tag', of: 'sv', text: 'dedupe event_id', dx: -40, dy: -60, tone: 'info' },
            t2: { type: 'tag', of: 'gd', text: 'MERGE / overwrite day', dx: -10, dy: 140, tone: 'good' } },
          flows: [
            { path: ['br', 'sv'], kind: 'data', label: 'clean + dedupe', every: 7 },
            { path: ['sv', 'gd'], kind: 'ok', label: 'star schema', delay: 2, every: 7 },
            { path: ['sv', 'gd'], kind: 'ok', label: 're-run: same', delay: 4, every: 7 }] },
      },
      {
        short: 'Orchestrate & check', kind: 'how', title: 'Orchestrate, check and monitor',
        body: [
          'An **Airflow** DAG runs the batch side every night (lesson 39). Each run processes one day\'s data interval, with retries and a failure alert, and backfills are safe because the writes are idempotent.',
          'Quality checks gate the publish (lesson 41): not-null and unique keys, row counts against last week, freshness. Then monitor the pipeline itself: data freshness, volumes, Kafka consumer lag, job duration and cost.',
        ],
        blocks: [{ type: 'flow', items: ['wait for data', 'bronze → silver', 'silver → gold', 'quality checks', 'publish'], hl: [3] }],
        scene: { ents: { t1: null, t2: null, gd: { state: null }, ...AF, af: { ...AF.af, state: 'hl' },
            qg: { type: 'tag', of: 'gd', text: 'checks before publish', dy: -30, tone: 'accent' } },
          links: L_AF,
          flows: [
            { path: ['af', 'br'], kind: 'job', label: 'run 01:00', every: 8 },
            { path: ['af', 'sv'], kind: 'job', delay: 1.2, every: 8 },
            { path: ['af', 'gd'], kind: 'job', label: 'check', delay: 2.4, every: 8 },
            { path: ['gd', 'dash'], kind: 'ok', label: 'publish', delay: 4, every: 8 }] },
      },
      {
        short: 'Serve & stream', kind: 'tradeoff', title: 'Serve: a daily dashboard and a live view',
        body: [
          'The daily dashboard reads gold, ready by 8 AM. ML teams read silver and gold features.',
          'The live orders view needs about a minute, not a day, so a separate **streaming** job reads the same Kafka topic (Spark Structured Streaming, small micro-batches) and updates a small table. Batch for exact numbers plus a stream for fresh ones is the Lambda pattern (lesson 32). Stream only what truly needs freshness: it costs more to build and run.',
        ],
        blocks: [{ type: 'table', head: ['Consumer', 'Freshness', 'Path'], rows: [['daily dashboard', 'by 8 AM', 'Airflow batch → gold'], ['live orders view', '~1 minute', 'Kafka → streaming job'], ['ML features', 'daily', 'silver and gold']] }],
        scene: { ents: { qg: null, af: { state: 'dim' }, ...SJ, live: { state: 'hl' }, dash: { state: 'hl' } },
          links: L_SJ,
          flows: [
            { path: ['kq', 'sj', 'live'], kind: 'event', count: 3, gap: 0.5, labels: ['orders', 'orders', 'orders'], every: 6 },
            { path: ['gd', 'dash'], kind: 'ok', label: 'daily', delay: 2, every: 6 },
            { path: ['gd', 'ml'], kind: 'ok', label: 'features', delay: 3, every: 6 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['Design a data pipeline is the closing question of many data engineering rounds. Walk the six parts in order, say your assumptions, and end with the trade-offs.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'Designing a data pipeline means choosing how each source is ingested, stored, transformed, orchestrated, checked and served, so every consumer gets correct data as fresh as it needs, at an acceptable cost.' },
          { type: 'say', title: '30-second answer', text: 'I clarify sources, volume, freshness and consumers, and estimate: a hundred million click events and one lakh orders a day. Clicks go to Kafka and orders arrive by CDC; everything lands raw in bronze. Spark builds deduplicated silver tables and a gold star schema, partitioned by date, with idempotent writes. Airflow runs it nightly with quality checks before publishing; a streaming job on the same topic feeds the live view. I monitor freshness, volume and lag.' },
          { type: 'qa', items: [
            { q: 'What do you ask first?', a: 'Sources, volume and growth, required freshness, and who consumes the data and how.' },
            { q: 'Batch or streaming here?', a: 'Batch for the daily dashboard (simpler, cheaper, exact); streaming only for the live view that needs minute-level freshness.' },
            { q: 'How do you make it reliable?', a: 'Raw data kept in bronze, idempotent writes, retries, quality checks before publish, and alerts on freshness, volume and lag.' }] },
        ],
        scene: { reset: true, ents: FULL, links: FULL_LINKS, flows: ALL_FLOWS },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['This one picture reuses every lesson in the module. Practise saying it with a different app each time: food delivery, ride sharing, UPI payments.'],
        blocks: [{ type: 'checklist', items: [
          'Clarify sources, volume, freshness and consumers; state your estimates and assumptions.',
          'Ingest events through Kafka and database changes through CDC; land everything raw in bronze.',
          'Store as a medallion lakehouse in Parquet/Delta, partitioned by date.',
          'Transform with Spark or SQL into a star schema, with idempotent writes; Airflow runs it with quality checks.',
          'Serve batch for exact daily numbers and a stream only where freshness matters; monitor freshness, volume, lag and cost.'] }],
        scene: { ents: { gd: { state: 'hl' }, kq: { state: 'hl' } }, flows: ALL_FLOWS },
      },
    ],
  });
})();
