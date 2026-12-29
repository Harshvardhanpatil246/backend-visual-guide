/* Lesson 33: Data Warehouse vs Data Lake vs Lakehouse (research: notes/research/R4-data-eng.md, lesson L2) */
(() => {
  // --- sources (left), warehouse row (top), lake row (bottom) ---
  const SRC = {
    odb: { type: 'db', pos: [-320, -105], r: 24, h: 42, color: 'blue', label: 'Orders DB' },
    evt: { type: 'cloud', pos: [-320, 0], w: 90, top: '{ JSON }', label: 'App events' },
    img: { type: 'stack', pos: [-320, 110], size: [50, 38], n: 3, color: 'pink', top: 'jpg', label: 'Photos' },
  };
  const WROW = {
    gate: { type: 'box', pos: [-120, -80], size: [44, 70, 40], color: 'yellow', icon: 'shield', label: 'Schema check' },
    wpad: { type: 'pad', pos: [140, -70], size: [140, 140, 12], label: 'Warehouse' },
    wh: { type: 'db', on: 'wpad', pos: [130, -64], r: 30, h: 52, color: 'purple', label: 'Clean tables' },
    bi: { type: 'laptop', pos: [315, 5], icon: 'chart', label: 'BI / SQL' },
  };
  const LAKE = {
    lpad: { type: 'pad', pos: [100, 115], size: [150, 150, 12], color: 'blue', label: 'Data lake (S3)' },
    f1: { type: 'stack', on: 'lpad', pos: [55, 100], size: [36, 28], n: 2, color: 'blue', top: 'json' },
    f2: { type: 'stack', on: 'lpad', pos: [105, 128], size: [36, 28], n: 2, color: 'yellow', top: 'csv' },
    f3: { type: 'stack', on: 'lpad', pos: [155, 100], size: [36, 28], n: 2, color: 'pink', top: 'jpg' },
    f4: { type: 'stack', on: 'lpad', pos: [105, 75], size: [36, 28], n: 2, color: 'teal', top: 'log' },
    ml: { type: 'laptop', pos: [315, 135], icon: 'brain', label: 'ML notebook' },
  };
  // --- medallion map (steps 5, 7, 8) ---
  const MED = {
    odb: { type: 'db', pos: [-330, -60], r: 24, h: 42, color: 'blue', label: 'Orders DB' },
    evt: { type: 'cloud', pos: [-330, 62], w: 90, top: '{ JSON }', label: 'App events' },
    bp: { type: 'pad', pos: [-165, 15], size: [96, 96, 12], color: 'accent', label: 'Bronze' },
    bs: { type: 'stack', on: 'bp', pos: [-165, 12], size: [46, 34], n: 3, color: 'accent', label: 'Raw' },
    sp: { type: 'pad', pos: [10, 15], size: [96, 96, 12], color: 'slate', label: 'Silver' },
    sd: { type: 'db', on: 'sp', pos: [10, 12], r: 24, h: 40, color: 'slate', label: 'Clean' },
    gp: { type: 'pad', pos: [185, 15], size: [96, 96, 12], color: 'yellow', label: 'Gold' },
    gd: { type: 'db', on: 'gp', pos: [185, 12], r: 24, h: 40, color: 'yellow', label: 'city_revenue' },
    bi: { type: 'laptop', pos: [330, -58], icon: 'chart', label: 'Dashboard' },
    ml: { type: 'laptop', pos: [330, 98], icon: 'brain', label: 'ML model' },
  };
  const MED_LINKS = { m1: { from: 'odb', to: 'bs' }, m2: { from: 'evt', to: 'bs' }, m3: { from: 'bs', to: 'sd' }, m4: { from: 'sd', to: 'gd' }, m5: { from: 'gd', to: 'bi' }, m6: { from: 'gd', to: 'ml' } };
  const MED_FLOWS = [
    { path: ['odb', 'bs'], kind: 'sql', label: 'rows', every: 7 },
    { path: ['evt', 'bs'], kind: 'event', label: 'JSON', delay: 0.5, every: 7 },
    { path: ['bs', 'sd'], kind: 'data', label: 'clean + dedupe', delay: 1.8, every: 7 },
    { path: ['sd', 'gd'], kind: 'data', label: 'aggregate', delay: 3.2, every: 7 },
    { path: ['gd', 'bi'], kind: 'ok', label: 'chart', delay: 4.6, every: 7 },
    { path: ['gd', 'ml'], kind: 'ok', label: 'features', delay: 4.6, every: 7 }];

  BK.lesson({
    id: 'warehouse-lake-lakehouse',
    summary: 'Where analytics data lives: a warehouse for clean SQL tables, a lake for cheap raw files, and a lakehouse that adds table rules to lake files.',
    minutes: 8,
    pronounce: { BigQuery: 'Big Query', Redshift: 'Red shift', ADLS: 'A D L S', GCS: 'G C S', Iceberg: 'Iceberg', Hudi: 'Hoodie', Parquet: 'Par-kay', ADF: 'A D F', EMR: 'E M R', S3: 'S 3' },
    goals: [
      { text: 'What a data warehouse is, and how it differs from the app database', step: 1 },
      { text: 'What a data lake is: schema-on-read vs schema-on-write', step: 2 },
      { text: 'Why a plain lake becomes a swamp', step: 3 },
      { text: 'How a lakehouse adds ACID tables to lake files', step: 4 },
      { text: 'Medallion layers: bronze, silver, gold', step: 5 },
      { text: 'Choosing between warehouse, lake and lakehouse', step: 6 },
    ],
    steps: [
      {
        short: 'Warehouse', kind: 'concept', title: 'The data warehouse: clean tables for SQL',
        body: [
          'A **data warehouse** is a database built for analysis. It collects cleaned data from many sources into tables, keeps years of history, and answers big SQL queries fast. Snowflake, BigQuery and Redshift are common ones.',
          'It is **schema-on-write**: every table has a fixed schema, and data must fit it before it is loaded. A row with a missing field is rejected at the door.',
        ],
        blocks: [
          { type: 'compare', left: { title: 'App database (OLTP)', items: ['Runs the live app', 'Small queries, current rows'] }, right: { title: 'Warehouse (OLAP)', items: ['Runs analysis', 'Big scans over history'] } },
          { type: 'callout', tone: 'note', text: 'A **data mart** is a small slice of the warehouse for one team, like finance.' },
        ],
        scene: { ents: { ...SRC, img: { ...SRC.img, state: 'dim' }, ...WROW, wh: { ...WROW.wh, state: 'hl' },
            t1: { type: 'tag', of: 'gate', text: 'schema-on-write', dy: -30, tone: 'accent' },
            t2: { type: 'tag', of: 'img', text: 'no place for photos', dx: 40, dy: -24, tone: 'bad' } },
          links: { w1: { from: 'odb', to: 'gate' }, w2: { from: 'evt', to: 'gate' }, w3: { from: 'gate', to: 'wh' }, w4: { from: 'wh', to: 'bi' } },
          flows: [
            { path: ['odb', 'gate', 'wh'], kind: 'ok', label: 'valid rows', every: 6 },
            { path: ['evt', 'gate'], kind: 'fail', label: 'missing field', drop: true, delay: 1.6, every: 6 },
            { path: ['bi', 'wh'], kind: 'sql', label: 'SQL', back: { kind: 'ok', label: 'fast' }, delay: 3.2, every: 6 }] },
      },
      {
        short: 'Data lake', kind: 'concept', title: 'The data lake: cheap storage for any file',
        body: [
          'A **data lake** stores raw files of any kind in cheap **object storage**: Amazon S3, Azure ADLS or Google Cloud Storage. Tables, JSON events, logs, images, audio: everything lands as it is.',
          'It is **schema-on-read**: nothing is checked when a file is written. The reader decides how to parse it. That makes a lake flexible and cheap, and it is where ML teams find raw data to train on.',
        ],
        blocks: [
          { type: 'compare', left: { title: 'Schema-on-write (warehouse)', items: ['Checked before loading', 'Fast, trusted SQL'] }, right: { title: 'Schema-on-read (lake)', items: ['Checked when reading', 'Any format, cheap'] } },
        ],
        scene: { ents: { t1: null, t2: null, gate: { state: 'dim' }, wh: { state: 'dim' }, bi: { state: 'dim' }, ...LAKE,
            t3: { type: 'tag', of: 'f4', text: 'schema-on-read', dy: -30, tone: 'info' } },
          links: { k1: { from: 'odb', to: 'lpad' }, k2: { from: 'evt', to: 'lpad' }, k3: { from: 'img', to: 'lpad' }, k4: { from: 'lpad', to: 'ml' } },
          flows: [
            { path: ['odb', 'lpad'], kind: 'sql', label: 'orders.csv', every: 6 },
            { path: ['evt', 'lpad'], kind: 'event', label: 'events.json', delay: 0.8, every: 6 },
            { path: ['img', 'lpad'], kind: 'job', label: 'photo.jpg', delay: 1.6, every: 6 },
            { path: ['lpad', 'ml'], kind: 'data', label: 'read + parse', delay: 3.2, every: 6 }] },
      },
      {
        short: 'Swamp', kind: 'problem', title: 'The swamp problem',
        body: [
          'A plain lake has no rules, so it can turn into a **data swamp**. Nobody knows which files are current, and duplicate and broken files pile up.',
          'There are no **ACID** transactions: if a job dies halfway through a write, readers see half the files. Changing or deleting one customer\'s rows means rewriting whole files. Soon analysts stop trusting the numbers.',
        ],
        blocks: [
          { type: 'callout', tone: 'warning', text: 'ACID is from the DBMS course. The part that matters here: a write either fully happens or not at all, and readers never see half of it.' },
        ],
        scene: { ents: { t3: null,
            f5: { type: 'stack', on: 'lpad', pos: [55, 150], size: [36, 28], n: 2, color: 'red', top: 'dup' },
            f6: { type: 'stack', on: 'lpad', pos: [155, 150], size: [36, 28], n: 1, color: 'red', top: 'tmp', state: 'bad' },
            s1: { type: 'tag', of: 'f4', text: 'which file is current?', dy: -30, tone: 'bad' },
            s2: { type: 'tag', of: 'f6', text: 'half-written', dx: 85, dy: 10, tone: 'bad' } },
          flows: [
            { path: ['evt', 'lpad'], kind: 'event', label: 'write…', every: 5 },
            { path: ['lpad', 'ml'], kind: 'fail', label: 'broken read', drop: true, delay: 1.8, every: 5 }] },
      },
      {
        short: 'Lakehouse', kind: 'how', title: 'The lakehouse: table rules on lake files',
        body: [
          'A **lakehouse** keeps the cheap lake files but adds warehouse features on top. An open **table format** (Delta Lake, Apache Iceberg or Apache Hudi) stores data as Parquet files (lesson 35) plus a **transaction log** that records every commit.',
          'Readers see only committed versions, so writes are ACID. The table enforces its schema, supports update, delete and merge, and can show an older version (**time travel**). SQL engines and Spark read the same files.',
        ],
        blocks: [
          { type: 'layers', items: [{ title: 'Table', sub: 'schema · ACID · time travel', hl: true }, { title: 'Transaction log', sub: 'list of commits' }, { title: 'Parquet files', sub: 'in S3 / ADLS / GCS' }] },
        ],
        scene: { ents: { s1: null, s2: null, f5: null, f6: null,
            lpad: { label: 'Lakehouse' },
            f1: { pos: [60, 100], color: 'green', top: 'pq' }, f2: { pos: [105, 78], color: 'green', top: 'pq' }, f3: { pos: [150, 100], color: 'green', top: 'pq' }, f4: null,
            log: { type: 'queue', on: 'lpad', pos: [105, 140], items: ['v1', 'v2', 'v3'], cell: 20, itemColor: 'green', label: 'Delta log', state: 'hl' },
            h1: { type: 'tag', of: 'log', text: 'ACID commits', dx: -115, dy: 20, tone: 'good' },
            h2: { type: 'tag', of: 'f2', text: 'time travel: read v2', dy: -30, tone: 'info' } },
          links: { k5: { from: 'lpad', to: 'bi' } },
          flows: [
            { path: ['evt', 'lpad'], kind: 'event', label: 'write', every: 6 },
            { path: ['lpad', 'log'], kind: 'ok', label: 'commit v4', delay: 1.2, every: 6 },
            { path: ['lpad', 'ml'], kind: 'ok', label: 'read v3', delay: 2.4, every: 6 },
            { path: ['bi', 'lpad'], kind: 'sql', label: 'SQL', back: { kind: 'ok', label: 'rows' }, delay: 3, every: 6 }] },
      },
      {
        short: 'Medallion', kind: 'how', title: 'Medallion layers: bronze, silver, gold',
        body: [
          'Most lakehouses organise tables in three layers. **Bronze** holds raw data exactly as it arrived. **Silver** holds cleaned, deduplicated and joined data. **Gold** holds business-ready tables, like revenue per city per day.',
          'Each layer is built from the one before. If a bug corrupts silver, you fix the code and rebuild it from bronze, because the raw data is never thrown away.',
        ],
        blocks: [
          { type: 'table', head: ['Layer', 'Holds', 'Read by'], rows: [['Bronze', 'raw, as it arrived', 'data engineers'], ['Silver', 'clean, deduped, joined', 'analysts, ML'], ['Gold', 'business tables', 'dashboards']] },
        ],
        scene: { reset: true, ents: MED, links: MED_LINKS, flows: MED_FLOWS },
      },
      {
        short: 'Which one?', kind: 'compare', title: 'Warehouse vs lake vs lakehouse',
        body: [
          'Pick by what you store and who reads it. A **warehouse** suits clean, structured data queried with SQL. A **lake** suits cheap storage of raw and unstructured data, especially for ML. A **lakehouse** aims to serve both from one copy: cheap files, plus tables you can trust.',
        ],
        blocks: [
          { type: 'table', head: ['', 'Warehouse', 'Lake', 'Lakehouse'], rows: [['Schema', 'on write', 'on read', 'enforced'], ['ACID', 'yes', 'no', 'yes'], ['Cost', 'higher', 'low', 'low'], ['Users', 'BI', 'ML', 'both']] },
          { type: 'callout', tone: 'real', title: 'Cloud names', text: 'Warehouse: Snowflake, BigQuery, Redshift. Lake: S3, ADLS, GCS. Managed ETL: Glue, ADF. Managed Spark: EMR, Databricks.' },
        ],
        scene: { reset: true, ents: {
            wpad: { type: 'pad', pos: [-250, 20], size: [120, 120, 12], label: 'Warehouse' },
            wh: { type: 'db', on: 'wpad', pos: [-250, 14], r: 28, h: 50, color: 'purple', label: 'Tables', state: 'hl' },
            lpad: { type: 'pad', pos: [0, 20], size: [120, 120, 12], color: 'blue', label: 'Lake' },
            f1: { type: 'stack', on: 'lpad', pos: [-36, 14], size: [34, 26], n: 2, color: 'blue', top: 'json' },
            f2: { type: 'stack', on: 'lpad', pos: [0, 40], size: [34, 26], n: 2, color: 'yellow', top: 'csv' },
            f3: { type: 'stack', on: 'lpad', pos: [36, 14], size: [34, 26], n: 2, color: 'pink', top: 'jpg' },
            hpad: { type: 'pad', pos: [250, 20], size: [120, 120, 12], color: 'blue', label: 'Lakehouse' },
            h3: { type: 'stack', on: 'hpad', pos: [222, 4], size: [34, 26], n: 2, color: 'green', top: 'pq' },
            h4: { type: 'stack', on: 'hpad', pos: [278, 4], size: [34, 26], n: 2, color: 'green', top: 'pq' },
            log: { type: 'queue', on: 'hpad', pos: [250, 46], items: ['v1', 'v2'], cell: 18, itemColor: 'green', label: 'Delta log' },
            c1: { type: 'tag', of: 'wh', text: 'clean tables · SQL', dy: -28, tone: 'accent' },
            c2: { type: 'tag', of: 'f2', text: 'any file · cheap', dy: -62, tone: 'info' },
            c3: { type: 'tag', of: 'log', text: 'cheap files + ACID', dy: -58, tone: 'good' } },
          flows: [] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['Interviewers ask how a warehouse differs from the app database and from a lake. Answer with schema-on-write versus schema-on-read, then add the lakehouse.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'A warehouse stores clean, structured tables with a fixed schema for fast SQL. A lake stores raw files of any format cheaply and applies a schema only when reading. A lakehouse adds a transaction log on top of lake files, giving ACID writes, schema enforcement and time travel.' },
          { type: 'say', title: '30-second answer', text: 'The app database runs the business; analysis needs its own store. A warehouse like Snowflake is schema-on-write, so SQL is fast and trusted. A lake on S3 is schema-on-read: cheap, any format, great for ML, but without rules it becomes a swamp. A lakehouse adds Delta Lake or Iceberg: Parquet files plus a transaction log, so writes are ACID. I layer it as bronze raw, silver clean, gold business tables.' },
          { type: 'qa', items: [
            { q: 'Warehouse vs operational database?', a: 'The operational (OLTP) database runs the app with small, fast reads and writes on current data. The warehouse (OLAP) holds cleaned history from many sources for big analytical scans.' },
            { q: 'Data lake vs data warehouse?', a: 'Lake: raw files of any format, cheap, schema-on-read. Warehouse: clean structured tables, schema-on-write, fast SQL.' },
            { q: 'What is the medallion architecture?', a: 'Bronze (raw as it arrived) → silver (cleaned, deduped, joined) → gold (business-ready tables).' }] },
        ],
        scene: { reset: true, ents: { ...MED,
            q1: { type: 'tag', of: 'bs', text: 'as it arrived', dy: -30, tone: 'accent' },
            q2: { type: 'tag', of: 'sd', text: 'trusted', dy: -30 },
            q3: { type: 'tag', of: 'gd', text: 'business-ready', dy: -30, tone: 'good' } },
          links: MED_LINKS, flows: MED_FLOWS },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['You now know where analytics data lives. Next you will model the tables inside it: facts, dimensions and their history.'],
        blocks: [{ type: 'checklist', items: [
          'Warehouse: clean structured tables, schema-on-write, fast SQL (Snowflake, BigQuery, Redshift).',
          'Lake: raw files of any type in object storage (S3, ADLS, GCS), schema-on-read, cheap.',
          'A lake without rules becomes a swamp: no ACID, no schema, no trust.',
          'Lakehouse: Delta, Iceberg or Hudi = Parquet files + a transaction log → ACID, schema, time travel.',
          'Medallion: bronze (raw) → silver (clean) → gold (business).'] }],
        scene: { ents: { q1: null, q2: null, q3: null, gd: { state: 'hl' } }, flows: MED_FLOWS },
      },
    ],
  });
})();
