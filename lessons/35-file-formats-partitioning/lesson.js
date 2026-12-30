/* Lesson 35: Row vs Columnar Formats and Partitioning (research: notes/research/R4-data-eng.md, lesson L4) */
(() => {
  // colours = columns: blue id, green city, yellow amount, pink time
  const REC = [{ color: 'blue' }, { color: 'green' }, { color: 'yellow' }, { color: 'pink' }];
  const COL = c => [{ color: c }, { color: c }, { color: c }];
  const ROWCOL = {
    rp: { type: 'pad', pos: [-215, 10], size: [136, 140, 10], label: 'Row file (CSV)' },
    r1: { type: 'queue', on: 'rp', pos: [-175, -13], items: REC, cell: 22 },
    r2: { type: 'queue', on: 'rp', pos: [-215, 10], items: REC, cell: 22 },
    r3: { type: 'queue', on: 'rp', pos: [-255, 33], items: REC, cell: 22 },
    cp: { type: 'pad', pos: [210, 10], size: [110, 186, 10], label: 'Columnar (Parquet)' },
    c1: { type: 'queue', on: 'cp', pos: [270, -24], items: COL('blue'), cell: 22 },
    c2: { type: 'queue', on: 'cp', pos: [230, -1], items: COL('green'), cell: 22 },
    c3: { type: 'queue', on: 'cp', pos: [190, 21], items: COL('yellow'), cell: 22 },
    c4: { type: 'queue', on: 'cp', pos: [150, 44], items: COL('pink'), cell: 22 },
    q: { type: 'laptop', pos: [-5, 128], icon: 'search', label: 'Query', sub: 'SUM(amount)' },
  };
  const READS = [
    { path: ['q', 'r1'], kind: 'data', label: 'whole row', every: 5 },
    { path: ['q', 'r2'], kind: 'data', delay: 0.3, every: 5 },
    { path: ['q', 'r3'], kind: 'data', delay: 0.6, every: 5 },
    { path: ['q', 'c3'], kind: 'ok', label: 'amount only', delay: 2.2, every: 5 }];
  // partition folders (steps 4 and 7)
  const FOLD = (x, label, extra) => ({ type: 'stack', pos: [x, 40], size: [56, 42], n: 3, color: 'sand', top: 'pq', label, ...extra });
  const PARTS = {
    path: { type: 'note', pos: [-330, -70], text: 's3://lake/orders/', size: 'small', tone: 'muted', align: 'start' },
    d1: FOLD(-255, 'date=12-26'), d2: FOLD(-135, 'date=12-27'), d3: FOLD(-15, 'date=12-28'), d4: FOLD(105, 'date=12-29', { color: 'green' }),
    pq: { type: 'laptop', pos: [290, -40], icon: 'search', label: 'Query', sub: 'date = 12-29' },
  };

  BK.lesson({
    id: 'file-formats-partitioning',
    summary: 'Why analytics tables are stored as columnar Parquet files and split into date folders, so a query reads only the columns and folders it needs.',
    minutes: 7,
    pronounce: { Parquet: 'Par-kay', ORC: 'O R C', CSV: 'C S V', Avro: 'Av-ro', partitionBy: 'partition by', order_id: 'order I D', customer_id: 'customer I D' },
    goals: [
      { text: 'Row vs columnar storage', step: 1 },
      { text: 'Why Parquet compresses well and carries its schema', step: 2 },
      { text: 'Avro vs Parquet vs CSV and JSON', step: 3 },
      { text: 'Partitioning and partition pruning', step: 4 },
      { text: 'Choosing a partition column, small files, bucketing', step: 5 },
      { text: 'The 30-second interview answer', step: 6 },
    ],
    steps: [
      {
        short: 'Row vs columnar', kind: 'concept', title: 'Row vs columnar storage',
        body: [
          'A file can store a table in two ways. **Row formats** (CSV, JSON, Avro) keep each record together: order 7, Pune, 450, 9 PM, then the next order. That suits writing one record at a time.',
          '**Columnar formats** (Parquet, ORC) keep each column together: all ids, then all cities, then all amounts. Analytics usually reads a few columns from millions of rows, so a query for total revenue reads only the amount column and skips the rest.',
        ],
        blocks: [
          { type: 'compare', left: { title: 'Row format', items: ['Whole record together', 'Fast to write and append', 'CSV, JSON, Avro'] }, right: { title: 'Columnar format', items: ['Each column together', 'Fast to scan a few columns', 'Parquet, ORC'] } },
        ],
        scene: { ents: { ...ROWCOL, c3: { ...ROWCOL.c3, state: 'hl' },
            legend: { type: 'note', pos: [0, -165], text: 'blue = id · green = city · yellow = amount · pink = time', size: 'small', tone: 'muted' },
            tr: { type: 'tag', of: 'r1', text: 'reads all 4 columns', dy: -30, tone: 'bad' },
            tc: { type: 'tag', of: 'c1', text: 'reads 1 of 4 columns', dy: -30, tone: 'good' } },
          flows: READS },
      },
      {
        short: 'Parquet', kind: 'how', title: 'Why Parquet wins for analytics',
        body: [
          'Values in one column have the same type and often repeat (Pune, Pune, Pune), so a columnar file **compresses** very well. Smaller files mean less disk and network to read.',
          'Parquet also stores the **schema** inside the file: column names and types. A CSV has no types and no built-in compression: is 450 a number or text? Every reader must guess.',
        ],
        blocks: [
          { type: 'table', head: ['', 'CSV', 'Parquet'], rows: [['Layout', 'rows', 'columns'], ['Schema, types', 'none', 'inside the file'], ['Compression', 'none built in', 'per column'], ['Human-readable', 'yes', 'no']] },
        ],
        scene: { ents: { legend: null, tr: null, tc: null,
            c2: { items: [{ t: '×3', color: 'green' }], badge: 'Pune ×3' },
            csv: { type: 'card', pos: [-215, -122], title: 'orders.csv', icon: 'file', color: 'sand', lines: ['7,Pune,450,21:05', '8,Pune,380,21:07'] },
            sch: { type: 'card', pos: [215, -128], title: 'Schema (in the file)', icon: 'list', color: 'green', lines: ['id INT · city STRING', 'amount DECIMAL · time TIMESTAMP'] },
            nt: { type: 'tag', of: 'r3', text: 'text only: no types', dx: -20, dy: 120, tone: 'bad' } },
          flows: READS },
      },
      {
        short: 'Formats', kind: 'compare', title: 'Avro vs Parquet (and CSV, JSON)',
        body: [
          '**Avro** is a compact binary row format that carries its schema. It is good for writing records one by one, so it is common for ingestion and Kafka messages, and it handles schema changes well (lesson 41).',
          '**Parquet** is the default for analytics tables in lakes and lakehouses. **CSV** and **JSON** are for exchanging data with other systems: easy to read, but big and slow to scan.',
        ],
        blocks: [
          { type: 'table', head: ['Format', 'Layout', 'Best for'], rows: [['CSV', 'row, text', 'exchange, spreadsheets'], ['JSON', 'row, text', 'APIs, events'], ['Avro', 'row, binary', 'ingestion, Kafka'], ['Parquet', 'columnar', 'analytics tables'], ['ORC', 'columnar', 'analytics (Hive world)']] },
        ],
        scene: { reset: true, ents: {
            csv: { type: 'stack', pos: [-280, 50], size: [52, 40], n: 3, color: 'sand', top: 'csv', label: 'CSV', sub: 'row, text' },
            json: { type: 'stack', pos: [-140, 50], size: [52, 40], n: 3, color: 'blue', top: 'json', label: 'JSON', sub: 'row, text' },
            avro: { type: 'stack', pos: [0, 50], size: [52, 40], n: 3, color: 'purple', top: 'avro', label: 'Avro', sub: 'row, binary', state: 'hl' },
            pq: { type: 'stack', pos: [140, 50], size: [52, 40], n: 3, color: 'green', top: 'pq', label: 'Parquet', sub: 'columnar', state: 'hl' },
            orc: { type: 'stack', pos: [280, 50], size: [52, 40], n: 3, color: 'teal', top: 'orc', label: 'ORC', sub: 'columnar' },
            kafka: { type: 'queue', pos: [-40, -110], items: ['', '', '', ''], cell: 20, itemColor: 'purple', label: 'Kafka' },
            spark: { type: 'laptop', pos: [240, -110], icon: 'chart', label: 'Spark / SQL' } },
          links: { f1: { from: 'kafka', to: 'avro' }, f2: { from: 'pq', to: 'spark' } },
          flows: [
            { path: ['kafka', 'avro'], kind: 'event', count: 3, gap: 0.45, labels: ['event', 'event', 'event'], every: 5 },
            { path: ['spark', 'pq'], kind: 'sql', label: 'scan', back: { kind: 'ok', label: 'fast' }, delay: 2, every: 5 }] },
      },
      {
        short: 'Partitioning', kind: 'how', title: 'Partitioning: skip whole folders',
        body: [
          '**Partitioning** splits a table into folders by the value of a column, usually the date: `orders/date=2026-12-29/`. Each folder holds that day\'s Parquet files.',
          'When a query filters on that column, the engine opens only the matching folder and skips the rest. This is **partition pruning**: a query for today\'s revenue reads one folder out of years of data.',
        ],
        blocks: [
          { type: 'code', lang: 'python', lines: ['(orders.write', '   .partitionBy("order_date")', '   .parquet("s3://lake/orders/"))'] },
          { type: 'code', lang: 'sql', lines: ['SELECT SUM(amount) FROM orders', "WHERE order_date = '2026-12-29';", '-- reads 1 folder, skips the rest'] },
          { type: 'callout', tone: 'real', text: 'Same idea as an index in the DBMS course: skip the data you do not need.' },
        ],
        scene: { reset: true, ents: { ...PARTS,
            d1: { ...PARTS.d1, state: 'off' }, d2: { ...PARTS.d2, state: 'off' }, d3: { ...PARTS.d3, state: 'off' }, d4: { ...PARTS.d4, state: 'hl' },
            sk: { type: 'tag', of: 'd2', text: 'skipped', dy: -30, tone: 'bad' },
            pr: { type: 'tag', of: 'd4', text: 'partition pruning', dy: -30, tone: 'good' } },
          links: { p1: { from: 'pq', to: 'd4' } },
          flows: [{ path: ['pq', 'd4'], kind: 'sql', label: 'date = 12-29', back: { kind: 'ok', label: '1 folder' }, every: 5 }] },
      },
      {
        short: 'Pick the column', kind: 'tradeoff', title: 'Choosing the partition column',
        body: [
          'Partition by a column that most queries filter on and that has a modest number of values, like date or country. Each folder should still hold big files.',
          'Partition by something too fine, like order_id, and you get millions of tiny files: listing and opening them costs more than reading the data. This is the **small files problem**.',
          '**Bucketing** is a different trick: hash a column like customer_id into a fixed number of files, which speeds up joins on it.',
        ],
        blocks: [
          { type: 'compare', left: { title: 'Good partition column', items: ['Used in WHERE filters', 'Few values: date, country'] }, right: { title: 'Bad partition column', items: ['Rarely filtered', 'Millions of values: order_id'] } },
        ],
        scene: { reset: true, ents: {
            job: { type: 'box', pos: [-20, -125], size: [60, 60, 36], color: 'accent', icon: 'gear', label: 'Spark job' },
            nb: { type: 'note', pos: [-235, -85], text: 'partitionBy("order_id")', size: 'small', tone: 'bad' },
            ...Object.fromEntries([[-290, 30], [-245, 5], [-200, 30], [-290, 80], [-245, 55], [-200, 80], [-155, 55], [-245, 105], [-155, 5]].map((p, i) => [`s${i}`, { type: 'stack', pos: p, size: [24, 18], n: 1, color: 'red' }])),
            ng: { type: 'note', pos: [210, -85], text: 'partitionBy("order_date")', size: 'small', tone: 'good' },
            g1: { type: 'stack', pos: [100, 50], size: [56, 42], n: 3, color: 'green', top: 'pq', label: 'date=12-27' },
            g2: { type: 'stack', pos: [210, 50], size: [56, 42], n: 3, color: 'green', top: 'pq', label: 'date=12-28' },
            g3: { type: 'stack', pos: [320, 50], size: [56, 42], n: 3, color: 'green', top: 'pq', label: 'date=12-29' },
            tb: { type: 'tag', of: 's7', text: 'millions of tiny files', dy: 30, tone: 'bad' },
            tg: { type: 'tag', of: 'g2', text: 'few big files', dy: -30, tone: 'good' } },
          flows: [
            { path: ['job', 's1'], kind: 'job', label: 'open each file', every: 5.5 },
            ...['s0', 's2', 's4', 's6', 's8'].map((t, i) => ({ path: ['job', t], kind: 'job', delay: 0.3 + i * 0.25, every: 5.5 })),
            { path: ['job', 'g2'], kind: 'ok', label: 'read', delay: 0.5, every: 5.5 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['Interviewers ask why Parquet beats CSV and what partitioning buys you. Tie both answers to one idea: read less data.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'Columnar formats like Parquet store each column together, so analytical queries read only the columns they need and compress better. Partitioning splits a table into folders by a column such as date, so filtered queries skip whole folders.' },
          { type: 'say', title: '30-second answer', text: 'For analytics I store tables as Parquet: columnar, compressed, schema inside, so a revenue query reads only the amount column. For Kafka and ingestion I use Avro, a binary row format with a schema. I partition big tables by date, since most queries filter on date, so the engine prunes other folders. I avoid high-cardinality partition columns, which cause the small files problem.' },
          { type: 'qa', items: [
            { q: 'Parquet vs CSV?', a: 'Parquet is columnar, compressed and typed (schema inside). CSV is row-based plain text with no types: easy to read but big and slow to scan.' },
            { q: 'Avro vs Parquet?', a: 'Avro is a row format, good for writing records and Kafka. Parquet is columnar, good for analytical reads.' },
            { q: 'What is partition pruning?', a: 'Skipping partition folders that cannot match the query filter, so only the needed folders are read.' }] },
        ],
        scene: { reset: true, ents: ROWCOL, flows: READS },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['Columnar files skip columns; partitions skip folders. Together they make a query on years of data read only a small slice.'],
        blocks: [{ type: 'checklist', items: [
          'Row formats (CSV, JSON, Avro) keep records together: good for writes and streams.',
          'Columnar formats (Parquet, ORC) keep columns together: good for analytics scans.',
          'Parquet compresses well and stores its schema; CSV has neither.',
          'Partition by a commonly filtered, low-cardinality column (date) for partition pruning.',
          'Too-fine partitions cause the small files problem; bucketing hashes a column into N files.'] }],
        scene: { reset: true, ents: { ...PARTS, d1: { ...PARTS.d1, state: 'off' }, d2: { ...PARTS.d2, state: 'off' }, d3: { ...PARTS.d3, state: 'off' }, d4: { ...PARTS.d4, state: 'hl' } },
          links: { p1: { from: 'pq', to: 'd4' } },
          flows: [{ path: ['pq', 'd4'], kind: 'sql', label: 'date = 12-29', back: { kind: 'ok', label: '1 folder' }, every: 5 }] },
      },
    ],
  });
})();
