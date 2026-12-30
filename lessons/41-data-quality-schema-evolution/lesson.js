/* Lesson 41: Data Quality Checks and Schema Evolution (research: notes/research/R4-data-eng.md L10 + notes/research/lessons/41-data-quality-schema-evolution.md) */
(() => {
  // --- the orders pipeline along y = 0: source → bronze → silver → gold → dashboard, gates between ---
  const G = x => ({ type: 'box', pos: [x, 0], size: [24, 56, 36], color: 'yellow', icon: 'shield' });
  const LINE = {
    src: { type: 'db', pos: [-345, 0], r: 22, h: 40, color: 'blue', label: 'Orders DB' },
    br: { type: 'stack', pos: [-215, 0], size: [48, 36], n: 3, color: 'accent', label: 'Bronze', sub: 'raw' },
    sv: { type: 'db', pos: [-45, 0], r: 24, h: 40, color: 'slate', label: 'Silver', sub: 'clean' },
    gd: { type: 'db', pos: [125, 0], r: 24, h: 40, color: 'yellow', label: 'Gold', sub: 'revenue' },
    dash: { type: 'laptop', pos: [300, 0], icon: 'chart', label: 'Dashboard' },
  };
  const LINE_LINKS = { l1: { from: 'src', to: 'br' }, l2: { from: 'br', to: 'sv' }, l3: { from: 'sv', to: 'gd' }, l4: { from: 'gd', to: 'dash' } };
  const GATES = { g1: G(-130), g2: G(40), g3: G(212) };
  const GATE_LINKS = { l2: null, l3: null, l4: null,
    m1: { from: 'br', to: 'g1' }, m2: { from: 'g1', to: 'sv' }, m3: { from: 'sv', to: 'g2' }, m4: { from: 'g2', to: 'gd' }, m5: { from: 'gd', to: 'g3' }, m6: { from: 'g3', to: 'dash' } };
  const GOOD = (d = 0) => [{ path: ['src', 'br', 'g1', 'sv', 'g2', 'gd', 'g3', 'dash'], kind: 'ok', label: 'good rows', delay: d, every: 7, speed: 260 }];
  // --- schema view (steps 5-6): producer app → registry → Kafka → consumer → Delta table ---
  const SCHEMA = {
    app: { type: 'server', pos: [-320, 20], size: [56, 56], units: 2, label: 'Order service', sub: 'producer' },
    reg: { type: 'chip', pos: [-150, 20], size: [62, 62], icon: 'check', label: 'Schema registry' },
    kq: { type: 'queue', pos: [10, 20], items: ['', '', ''], cell: 20, itemColor: 'purple', label: 'Kafka topic' },
    job: { type: 'box', pos: [160, 20], size: [56, 56, 36], color: 'accent', icon: 'gear', label: 'Spark job' },
    tbl: { type: 'db', pos: [300, 20], r: 26, h: 44, color: 'green', label: 'orders (Delta)' },
  };
  const SCHEMA_LINKS = { s1: { from: 'app', to: 'reg' }, s2: { from: 'reg', to: 'kq' }, s3: { from: 'kq', to: 'job' }, s4: { from: 'job', to: 'tbl' } };

  BK.lesson({
    id: 'data-quality-schema-evolution',
    summary: 'Never trust incoming data: test it at every layer, decide what happens to bad rows, and let schemas change without breaking the jobs and dashboards that read them.',
    minutes: 9,
    pronounce: { dbt: 'D B T', not_null: 'not null', accepted_values: 'accepted values', mergeSchema: 'merge schema', overwriteSchema: 'overwrite schema', Avro: 'Av-ro', PII: 'P I I', GDPR: 'G D P R', restaurant_id: 'restaurant I D', order_id: 'order I D' },
    goals: [
      { text: 'What goes wrong with incoming data', step: 1 },
      { text: 'The core checks interviewers expect', step: 2 },
      { text: 'Tests as code: dbt tests, Great Expectations', step: 3 },
      { text: 'Where to check; fail vs quarantine', step: 4 },
      { text: 'Safe vs breaking schema changes', step: 5 },
      { text: 'Schema registry, Avro defaults, Delta mergeSchema', step: 6 },
    ],
    steps: [
      {
        short: 'What goes wrong', kind: 'problem', title: 'Bad data fails silently',
        body: [
          'A pipeline can run green every night and still publish wrong numbers. Orders arrive with a null amount, the same order twice, a negative price, a city typed three ways, or yesterday\'s file never arrives at all.',
          'Nothing crashes. The revenue dashboard is simply wrong, and someone in finance finds out a week later. So a data engineer never trusts incoming data: every layer checks it before the next layer uses it.',
        ],
        blocks: [{ type: 'table', head: ['Problem', 'Example'], rows: [['missing value', 'amount is null'], ['duplicate', 'order 9001 twice'], ['out of range', 'amount = -450'], ['late or missing load', 'no file for 28 Dec']] }],
        scene: { ents: { ...LINE, dash: { ...LINE.dash, state: 'bad' },
            bad: { type: 'card', pos: [-130, -110], title: 'Incoming orders', icon: 'list', color: 'red', lines: ['9001  Pune   450', '9001  Pune   450   twice', '9002  pune   null', '9003  PUNE   -450'] },
            wr: { type: 'tag', of: 'dash', text: 'wrong revenue', dy: -30, tone: 'bad' } },
          links: LINE_LINKS,
          flows: [
            { path: ['src', 'br', 'sv', 'gd', 'dash'], kind: 'ok', label: 'rows', every: 7, speed: 260 },
            { path: ['src', 'br', 'sv', 'gd', 'dash'], kind: 'fail', label: 'bad rows', delay: 1.6, every: 7, speed: 260 }] },
      },
      {
        short: 'The checks', kind: 'concept', title: 'The checks every pipeline needs',
        body: [
          'A handful of checks catches most problems. **Completeness**: key columns are not null. **Uniqueness**: no duplicate order ids. **Validity**: values in range or from an allowed list. **Consistency**: every restaurant id exists in the restaurants table.',
          'Two checks look at the whole load: **volume** (today\'s row count is close to yesterday\'s) and **freshness** (the newest order is recent). A missing file passes every row check, because there are no rows.',
        ],
        blocks: [{ type: 'table', head: ['Check', 'Orders example'], rows: [['not null', 'order_id, amount'], ['unique', 'order_id'], ['range / allowed values', '0 < amount; status in list'], ['referential', 'restaurant_id exists'], ['volume, freshness', 'rows ≈ yesterday; data is today\'s']] }],
        scene: { ents: { bad: null, wr: null, dash: { state: null }, ...GATES, g1: { ...GATES.g1, state: 'hl' },
            ck: { type: 'card', pos: [-130, -110], title: 'Checks at this gate', icon: 'shield', color: 'yellow', lines: ['not null · unique · range', 'referential · volume · fresh'] } },
          links: GATE_LINKS,
          flows: [...GOOD(0), { path: ['src', 'br', 'g1'], kind: 'fail', label: 'amount null', drop: true, delay: 2, every: 7 }] },
      },
      {
        short: 'Tests as code', kind: 'how', title: 'Write the checks as tests',
        body: [
          'Checks are written as code and run on every load, like unit tests for data. In **dbt**, a test is a SQL query that selects the rows breaking a rule; zero rows returned means it passes. Four tests come built in: `not_null`, `unique`, `accepted_values` and `relationships`.',
          '**Great Expectations** does the same in Python, with expectations such as `expect_column_values_to_not_be_null`. In Airflow, these tests are the quality-check task in the DAG (lesson 39).',
        ],
        blocks: [{ type: 'code', lang: 'bash', caption: 'dbt schema file (YAML)', lines: [
          'columns:',
          '  - name: order_id',
          '    data_tests: [unique, not_null]',
          '  - name: restaurant_id',
          '    data_tests:',
          '      - relationships:',
          '          to: ref(\'restaurants\')',
          '          field: id'] }],
        scene: { ents: { ck: null, g1: { state: null }, g2: { state: 'hl' },
            tq: { type: 'card', pos: [40, -112], title: 'dbt test: unique order_id', icon: 'code', color: 'yellow', lines: ['SELECT order_id FROM silver', 'GROUP BY 1 HAVING COUNT(*) > 1', '-> 0 rows = pass'] } },
          flows: [...GOOD(0), { path: ['sv', 'g2'], kind: 'fail', label: '9001 twice', drop: true, delay: 2.2, every: 7 }] },
      },
      {
        short: 'Fail or quarantine', kind: 'how', title: 'Where to check, and what to do with bad rows',
        body: [
          'Check at each layer: at ingest (did the file arrive, does the schema match?), after transform (are the rows valid?), and before publishing gold (do totals reconcile?).',
          'Then decide per check. A serious failure, like duplicate keys in gold, **fails the run**: the dashboard keeps yesterday\'s good numbers. A few bad rows go to a **quarantine** table for review, the rest continues, and an alert fires. Some checks only **warn**.',
        ],
        blocks: [
          { type: 'compare', left: { title: 'Fail the run', items: ['Wrong totals, duplicate keys', 'Nothing bad is published'] }, right: { title: 'Quarantine + alert', items: ['A few invalid rows', 'Good rows still flow'] } },
          { type: 'callout', tone: 'note', text: 'Sensitive fields (phone, UPI id) also get rules here: mask or drop personal data before it reaches analysts.' },
        ],
        scene: { ents: { tq: null, g2: { state: null }, g1: { state: 'hl' }, g3: { state: 'hl' },
            q: { type: 'stack', pos: [-130, 130], size: [50, 38], n: 3, color: 'red', label: 'Quarantine', sub: 'bad rows' },
            al: { type: 'box', pos: [125, 130], size: [50, 50, 34], color: 'red', icon: 'bell', label: 'Alert' },
            tf: { type: 'tag', of: 'g3', text: 'fail: do not publish', dx: 20, dy: -36, tone: 'bad' } },
          links: { q1: { from: 'g1', to: 'q', dashed: true }, q2: { from: 'q', to: 'al', dashed: true } },
          flows: [
            ...GOOD(0),
            { path: ['br', 'g1', 'q'], kind: 'fail', label: 'bad row', delay: 1.2, every: 7 },
            { path: ['q', 'al'], kind: 'fail', label: 'alert', delay: 2.6, every: 7 }] },
      },
      {
        short: 'Schema changes', kind: 'concept', title: 'Schema changes: safe or breaking',
        body: [
          'Sources change shape. The app team adds a `tip` column, renames `amount` to `total`, or turns an id from a number into text. This is **schema evolution**, and when it happens without warning it is called **schema drift**.',
          'Adding a column that may be null, or has a default, is usually **safe**: old readers ignore it. Renaming, dropping or changing a type is **breaking**: every job and dashboard that reads the old column fails or, worse, gets nulls.',
        ],
        blocks: [{ type: 'table', head: ['Change', 'Effect on readers'], rows: [['add nullable column', 'safe'], ['rename column', 'breaking'], ['drop column', 'breaking'], ['change type', 'breaking (unless widening, e.g. int to long)']] }],
        scene: { reset: true, ents: { ...SCHEMA, reg: null,
            v1: { type: 'card', pos: [-250, -110], title: 'v1', icon: 'list', color: 'slate', lines: ['order_id  INT', 'amount    DECIMAL'] },
            v2: { type: 'card', pos: [0, -110], title: 'v2: add tip', icon: 'check', color: 'green', lines: ['order_id, amount', '+ tip DECIMAL (nullable)'] },
            v3: { type: 'card', pos: [245, -110], title: 'v3: rename', icon: 'x', color: 'red', lines: ['order_id', 'amount -> total'] },
            br3: { type: 'tag', of: 'job', text: 'reads amount: breaks', dy: -32, tone: 'bad' } },
          links: { s1: { from: 'app', to: 'kq' }, s3: { from: 'kq', to: 'job' }, s4: { from: 'job', to: 'tbl' } },
          flows: [
            { path: ['app', 'kq', 'job', 'tbl'], kind: 'ok', label: 'v2 event', every: 7 },
            { path: ['app', 'kq', 'job'], kind: 'fail', label: 'v3 event', drop: true, delay: 3, every: 7 }] },
      },
      {
        short: 'Evolve safely', kind: 'how', title: 'Tools that let schemas evolve safely',
        body: [
          '**Avro** stores the writer\'s schema with the data; a reader with a newer schema fills a missing field from its **default** (lesson 35). A **schema registry** checks each new schema version before producers may use it; its default mode, **backward**, accepts adding optional fields and rejects breaking changes.',
          '**Delta Lake** enforces the table schema on every write. To accept a new column, write with `mergeSchema`. Renames and type changes need a deliberate table rewrite.',
        ],
        blocks: [
          { type: 'code', lang: 'python', lines: [
            '(df.write.format("delta")',
            '   .mode("append")',
            '   .option("mergeSchema", "true")',
            '   .save("s3://lake/orders"))'] },
          { type: 'callout', tone: 'tip', title: 'Data contract', text: 'Schema and quality rules agreed with the producing team, checked before a change ships.' },
        ],
        scene: { reset: true, ents: { ...SCHEMA, reg: { ...SCHEMA.reg, state: 'hl' },
            ok2: { type: 'tag', of: 'reg', text: 'v2 accepted · v3 rejected', dy: -34, tone: 'good' },
            ms: { type: 'tag', of: 'tbl', text: 'mergeSchema: + tip', dy: -30, tone: 'info' } },
          links: SCHEMA_LINKS,
          flows: [
            { path: ['app', 'reg'], kind: 'fail', label: 'v3 schema', drop: true, every: 7 },
            { path: ['app', 'reg', 'kq', 'job', 'tbl'], kind: 'ok', label: 'v2 event', delay: 2.2, every: 7 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['How do you ensure data quality is among the most asked data engineering questions. Name concrete checks, where they run, and what happens on failure; then cover schema changes.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'Data quality means data is complete, unique, valid, consistent and fresh enough for its use. Schema evolution is changing a dataset\'s structure over time without breaking the systems that read it.' },
          { type: 'say', title: '30-second answer', text: 'I check at ingest, after transform and before publishing: not-null and unique keys, value ranges and allowed lists, referential integrity, row counts against yesterday and freshness, written as dbt tests or Great Expectations and run as a task in the DAG. Serious failures stop the run so bad numbers never publish; a few bad rows go to quarantine with an alert. For schemas I allow additive changes, use Avro with a registry and Delta mergeSchema, and treat renames as breaking.' },
          { type: 'qa', items: [
            { q: 'How do you handle missing values?', a: 'Find them with not-null checks. Then reject or quarantine the row if the field is required, fill a default if one is defined, or keep the null and flag it.' },
            { q: 'How do you detect schema drift?', a: 'Compare each incoming schema with the expected one at ingest (or let a registry or Delta reject it) and alert before the data moves on.' },
            { q: 'What is data lineage?', a: 'A record of where each dataset comes from and which jobs transform it, so you can trace a bad number back to its source.' }] },
        ],
        scene: { reset: true, ents: { ...LINE, ...GATES,
            q: { type: 'stack', pos: [-130, 130], size: [50, 38], n: 3, color: 'red', label: 'Quarantine', sub: 'bad rows' },
            al: { type: 'box', pos: [125, 130], size: [50, 50, 34], color: 'red', icon: 'bell', label: 'Alert' } },
          links: { ...LINE_LINKS, ...GATE_LINKS, q1: { from: 'g1', to: 'q', dashed: true }, q2: { from: 'q', to: 'al', dashed: true } },
          flows: [...GOOD(0), { path: ['br', 'g1', 'q'], kind: 'fail', label: 'bad row', delay: 1.2, every: 7 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['Checked data and controlled schema changes are what make a pipeline trustworthy. Next: put every piece together in one pipeline design.'],
        blocks: [{ type: 'checklist', items: [
          'Bad data fails silently: nulls, duplicates, out-of-range values, late or missing loads.',
          'Core checks: not null, unique, range or allowed values, referential, volume, freshness.',
          'Write them as tests (dbt, Great Expectations) and run them as a task in every DAG run.',
          'Check at ingest, after transform, before publish; fail the run for serious issues, quarantine bad rows.',
          'Additive changes are safe; renames, drops and type changes break readers; use Avro defaults, a registry, Delta mergeSchema.'] }],
        scene: { ents: { g1: { state: 'hl' }, g2: { state: 'hl' }, g3: { state: 'hl' } }, flows: GOOD(0) },
      },
    ],
  });
})();
