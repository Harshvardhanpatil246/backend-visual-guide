/* Lesson 34: Facts, Dimensions, Star Schema and SCD (research: notes/research/R4-data-eng.md, lesson L3) */
(() => {
  // --- the food-delivery star: fact in the middle, four dimensions around it ---
  const DIM = (pos, label, icon) => ({ type: 'box', pos, size: [64, 64, 36], color: 'blue', icon, label });
  const STAR = {
    fact: { type: 'box', pos: [0, 15], size: [90, 90, 46], color: 'accent', icon: 'list', label: 'fact_orders', sub: 'amount, qty + keys' },
    cust: DIM([-215, -75], 'dim_customer', 'user'),
    rest: DIM([215, -75], 'dim_restaurant', 'box'),
    date: DIM([-215, 105], 'dim_date', 'clock'),
    part: DIM([215, 105], 'dim_partner', 'users'),
  };
  const STAR_LINKS = { l1: { from: 'fact', to: 'cust' }, l2: { from: 'fact', to: 'rest' }, l3: { from: 'fact', to: 'date' }, l4: { from: 'fact', to: 'part' } };
  const JOINS = [
    { path: ['fact', 'cust'], kind: 'sql', label: 'customer_key', every: 6 },
    { path: ['fact', 'rest'], kind: 'sql', label: 'restaurant_key', delay: 0.7, every: 6 },
    { path: ['fact', 'date'], kind: 'sql', label: 'date_key', delay: 1.4, every: 6 },
    { path: ['fact', 'part'], kind: 'sql', label: 'partner_key', delay: 2.1, every: 6 }];
  // --- the ride-sharing star (steps 6-8) ---
  const RIDE = {
    fact: { type: 'box', pos: [0, 15], size: [90, 90, 46], color: 'accent', icon: 'list', label: 'fact_trips', sub: 'fare, distance, duration' },
    rider: DIM([-215, -75], 'dim_rider', 'user'),
    driver: DIM([215, -75], 'dim_driver', 'users'),
    date: DIM([-215, 105], 'dim_date', 'clock'),
    loc: DIM([215, 105], 'dim_location', 'globe'),
  };
  const RIDE_LINKS = { r1: { from: 'fact', to: 'rider' }, r2: { from: 'fact', to: 'driver' }, r3: { from: 'fact', to: 'date' }, r4: { from: 'fact', to: 'loc' } };
  const RIDE_FLOWS = [
    { path: ['fact', 'rider'], kind: 'sql', label: 'rider_key', every: 6 },
    { path: ['fact', 'driver'], kind: 'sql', label: 'driver_key', delay: 0.7, every: 6 },
    { path: ['fact', 'date'], kind: 'sql', label: 'date_key', delay: 1.4, every: 6 },
    { path: ['fact', 'loc'], kind: 'sql', label: 'pickup, drop', delay: 2.1, every: 6 }];

  BK.lesson({
    id: 'facts-dimensions-scd',
    summary: 'How warehouse tables are modelled: a fact table of events with measures, dimension tables around it, the star vs snowflake choice, and keeping history with SCD Type 2.',
    minutes: 8,
    pronounce: { SCD: 'S C D', SCD2: 'S C D 2' },
    goals: [
      { text: 'Fact tables vs dimension tables', step: 1 },
      { text: 'Grain: what one row means', step: 2 },
      { text: 'Star vs snowflake schema', step: 3 },
      { text: 'SCD Type 1 vs Type 2, and surrogate keys', step: 5 },
      { text: 'Designing a warehouse for an app', step: 6 },
      { text: 'The 30-second interview answer', step: 7 },
    ],
    steps: [
      {
        short: 'Facts & dimensions', kind: 'concept', title: 'Facts and dimensions',
        body: [
          'Warehouse tables are shaped for analysis, not for the app. A **fact table** stores events: one row per order, with numbers you add up (the **measures**, like amount and quantity) and keys to the things involved.',
          '**Dimension tables** describe those things: who ordered (customer), from where (restaurant), when (date) and who delivered (partner). Facts are long and thin; dimensions are short and wide.',
        ],
        blocks: [
          { type: 'compare', left: { title: 'Fact table', items: ['Events: orders, payments', 'Measures + foreign keys', 'Millions of rows'] }, right: { title: 'Dimension table', items: ['Things: customer, date', 'Text attributes: name, city', 'Fewer rows'] } },
          { type: 'callout', tone: 'real', text: 'Keys and normalization are from the DBMS course. Here: how data engineers use them.' },
        ],
        scene: { ents: { ...STAR, fact: { ...STAR.fact, state: 'hl' },
            row: { type: 'card', pos: [0, -108], title: 'One fact row', icon: 'list', color: 'yellow', lines: ['order 9001 · amount 450', 'customer_key 7 · restaurant_key 3', 'date_key 20261228 · partner_key 12'] } },
          links: STAR_LINKS, flows: JOINS },
      },
      {
        short: 'Grain', kind: 'how', title: 'Grain: decide what one row means',
        body: [
          'Before designing a fact table, decide its **grain**: what exactly does one row stand for? One row per order? One row per dish in an order? One row per restaurant per day?',
          'Pick the finest grain the questions need, and never mix grains in one table. If order totals and dish rows sit in the same table, every sum counts the money twice.',
        ],
        blocks: [
          { type: 'table', head: ['Grain', 'Answers'], rows: [['one row per order item', 'which dishes sell'], ['one row per order', 'revenue, order count'], ['one row per restaurant per day', 'daily trends only']] },
          { type: 'callout', tone: 'interview', text: 'In any design question, say the grain first.' },
        ],
        scene: { ents: { row: null, cust: { state: 'dim' }, rest: { state: 'dim' }, date: { state: 'dim' }, part: { state: 'dim' },
            fact: { sub: 'grain: one row per order', state: 'hl' },
            grain: { type: 'card', pos: [0, -108], title: 'fact_orders rows', icon: 'list', color: 'accent', lines: ['9001 · Asha · Biryani House · 450', '9002 · Rahul · Dosa Corner · 220', '9003 · Priya · Biryani House · 380'] },
            gt: { type: 'tag', of: 'fact', text: 'never mix grains', dx: 150, dy: 90, tone: 'bad' } },
          flows: [{ path: ['grain', 'fact'], kind: 'data', count: 3, gap: 0.5, labels: ['9001', '9002', '9003'], every: 4.5 }] },
      },
      {
        short: 'Star vs snowflake', kind: 'compare', title: 'Star vs snowflake schema',
        body: [
          'In a **star schema** each dimension is one flat table joined straight to the fact. The restaurant table also holds the city name, so some text repeats, but queries need few joins.',
          'A **snowflake schema** normalizes dimensions into more tables: restaurant points to a separate city table. It saves space and avoids repeated text, but every query needs extra joins. For analytics the star is the usual default.',
        ],
        blocks: [
          { type: 'compare', left: { title: 'Star', items: ['Flat (denormalized) dimensions', 'Fewer joins, simpler SQL', 'Some repeated text'] }, right: { title: 'Snowflake', items: ['Split (normalized) dimensions', 'More joins, slower queries', 'Less duplication'] } },
        ],
        scene: { ents: { grain: null, gt: null, fact: { sub: 'amount, qty + keys' }, rest: { state: 'hl' },
            city: { type: 'box', pos: [345, 10], size: [56, 56, 32], color: 'teal', icon: 'globe', label: 'dim_city', state: 'hl' },
            sk: { type: 'tag', of: 'city', text: 'snowflake: one more join', dx: -30, dy: -40, tone: 'accent' } },
          links: { l5: { from: 'rest', to: 'city', dashed: true } },
          flows: [{ path: ['fact', 'rest', 'city'], kind: 'sql', label: 'join + join', every: 5 },
            { path: ['fact', 'cust'], kind: 'sql', label: 'one join', delay: 2.4, every: 5 }] },
      },
      {
        short: 'SCD Type 1', kind: 'problem', title: 'Slowly changing dimensions: Type 1',
        body: [
          'Dimensions change slowly: Asha moves from Pune to Mumbai. This is a **slowly changing dimension** (SCD), and you must decide what happens to the old value.',
          '**Type 1** simply overwrites the row. It is easy, and right for fixing a typo. But Asha\'s old orders now look like Mumbai orders, so last year\'s Pune sales report changes. The history is lost.',
        ],
        blocks: [{ type: 'code', lang: 'sql', lines: [
          '-- Type 1: overwrite in place',
          'UPDATE dim_customer',
          "SET city = 'Mumbai'",
          'WHERE customer_id = 7;'] }],
        scene: { reset: true, ents: {
            asha: { type: 'user', pos: [-320, -30], label: 'Asha', sub: 'Pune → Mumbai' },
            cust: { type: 'box', pos: [-110, -40], size: [70, 70, 40], color: 'blue', top: 'Mumbai', label: 'dim_customer', sub: 'key 101', state: 'hl' },
            fact: { type: 'box', pos: [130, 50], size: [80, 80, 44], color: 'accent', icon: 'list', label: 'fact_orders' },
            rpt: { type: 'laptop', pos: [320, 50], icon: 'chart', label: 'Sales by city' },
            t1c: { type: 'card', pos: [190, -100], title: 'Type 1: overwrite', icon: 'refresh', color: 'red', lines: ['101 · Asha · Pune', '101 · Asha · Mumbai   (Pune gone)'] },
            lost: { type: 'tag', of: 'cust', text: 'Pune history lost', dx: -20, dy: -34, tone: 'bad' } },
          links: { a1: { from: 'asha', to: 'cust' }, a2: { from: 'fact', to: 'cust' }, a3: { from: 'rpt', to: 'fact' } },
          flows: [
            { path: ['asha', 'cust'], kind: 'event', label: 'new city', every: 7 },
            { path: ['rpt', 'fact', 'cust'], kind: 'sql', label: 'Pune 2025?', delay: 2, every: 7 },
            { path: ['cust', 'fact', 'rpt'], kind: 'fail', label: 'says Mumbai', delay: 4.2, every: 7 }] },
      },
      {
        short: 'SCD Type 2', kind: 'how', title: 'SCD Type 2: keep the history',
        body: [
          '**Type 2** never overwrites. It closes the old row (sets its end date, marks it not current) and adds a new row with the new city.',
          'Asha now has two rows, so the warehouse gives each row its own **surrogate key**: a plain integer made by the warehouse, separate from the app\'s customer ID. Old orders keep pointing at key 101 (Pune); new orders point at key 245 (Mumbai). Both reports stay correct.',
        ],
        blocks: [
          { type: 'table', head: ['key', 'id', 'city', 'valid', 'current'], rows: [['101', '7', 'Pune', '2024 → 2026', 'N'], ['245', '7', 'Mumbai', '2026 → now', 'Y']], caption: 'Same customer id 7, two surrogate keys.' },
          { type: 'callout', tone: 'note', title: 'Type 3', text: 'Keeps only the previous value in an extra column, like `previous_city`. Rarely used.' },
        ],
        scene: { ents: { lost: null,
            cust: { pos: [-150, -95], top: 'Pune', label: 'key 101 · old', sub: 'current = N', state: 'off' },
            cust2: { type: 'box', pos: [-80, 50], size: [70, 70, 40], color: 'green', top: 'Mumbai', label: 'key 245 · new', sub: 'current = Y', state: 'hl' },
            t1c: { title: 'Type 2: add a row', icon: 'list', color: 'green', lines: ['101 · Pune · until 2026-11 · N', '245 · Mumbai · from 2026-12 · Y'] } },
          links: { a1: { from: 'asha', to: 'cust2' }, a4: { from: 'fact', to: 'cust2' } },
          flows: [
            { path: ['asha', 'cust2'], kind: 'event', label: 'new row', every: 7 },
            { path: ['fact', 'cust'], kind: 'sql', label: 'old orders', delay: 1.4, every: 7 },
            { path: ['fact', 'cust2'], kind: 'sql', label: 'new orders', delay: 2.4, every: 7 },
            { path: ['rpt', 'fact'], kind: 'sql', label: 'Pune 2025', back: { kind: 'ok', label: 'correct' }, delay: 3.6, every: 7 }] },
      },
      {
        short: 'Ride-sharing', kind: 'example', title: 'Example: a ride-sharing warehouse',
        body: [
          'Design question: model the warehouse for a ride-sharing app. Start with the grain: one row per completed trip.',
          'The fact table holds the measures (fare, distance, duration) and the keys. The dimensions are rider, driver, date, and location, used twice for pickup and drop. The driver dimension is Type 2, so when a driver changes city, old trips stay correct.',
        ],
        blocks: [{ type: 'code', lang: 'sql', lines: [
          'CREATE TABLE fact_trips (',
          '  rider_key INT,  -- dim_rider',
          '  driver_key INT, -- dim_driver (SCD2)',
          '  date_key INT,   -- dim_date',
          '  pickup_key INT, -- dim_location',
          '  drop_key INT,   -- dim_location',
          '  fare DECIMAL, distance_km DECIMAL',
          ');'] }],
        scene: { reset: true, ents: { ...RIDE,
            dt: { type: 'tag', of: 'driver', text: 'SCD Type 2', dy: -30, tone: 'accent' },
            lt: { type: 'tag', of: 'loc', text: 'used twice', dy: -30, tone: 'info' } },
          links: RIDE_LINKS, flows: RIDE_FLOWS },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['Star vs snowflake is among the most asked data questions. Give the definition, the trade-off, then show you know about history with SCD Type 2.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'A star schema has one fact table of events with measures and foreign keys, joined directly to flat dimension tables. A snowflake schema normalizes those dimensions into more tables, which saves space but adds joins.' },
          { type: 'say', title: '30-second answer', text: 'I start with the grain, for example one row per trip. The fact table holds the measures and keys; dimensions describe rider, driver, date and location. I use a star schema because fewer joins make queries simpler and faster; a snowflake saves space but adds joins. For dimensions that change, I use SCD Type 2: close the old row and add a new one with its own surrogate key, so old facts keep their history.' },
          { type: 'qa', items: [
            { q: 'Fact vs dimension table?', a: 'Fact: one row per event with measures and foreign keys. Dimension: descriptive attributes of a thing (customer, date) that facts point to.' },
            { q: 'SCD Type 1 vs Type 2?', a: 'Type 1 overwrites, so history is lost. Type 2 adds a new row with valid-from, valid-to and a current flag, so history is kept.' },
            { q: 'What is a surrogate key?', a: 'The warehouse\'s own integer key for a dimension row, separate from the app\'s ID. Type 2 needs it, since one customer can have many rows.' }] },
        ],
        scene: { ents: { lt: null, dt: null, fact: { state: 'hl' },
            gq: { type: 'tag', of: 'fact', text: 'grain: one row per trip', dy: -34, tone: 'accent' } },
          flows: RIDE_FLOWS },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['You can now model a warehouse for any app: grain first, then facts, then dimensions, then decide how each dimension keeps its history.'],
        blocks: [{ type: 'checklist', items: [
          'Fact table = events with measures and foreign keys; dimensions = who, what, where, when.',
          'Decide the grain first and never mix grains in one fact table.',
          'Star = flat dimensions, fewer joins (the usual default); snowflake = normalized, more joins.',
          'SCD Type 1 overwrites (no history); Type 2 adds a new row with dates and a current flag.',
          'Surrogate keys let one customer or driver have many dimension rows.'] }],
        scene: { ents: { gq: null, driver: { state: 'hl' } }, flows: RIDE_FLOWS },
      },
    ],
  });
})();
