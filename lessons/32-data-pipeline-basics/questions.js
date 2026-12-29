/* Question bank: Lesson 32. "verified" = the question appears on the interview lists named in src (counted in notes/research/R4-data-eng.md). */
BK.bank('data-pipeline-basics', {
  intro: 'Ranked from 12 general data-engineer interview lists (DataCamp, Simplilearn, Turing, Indeed India, Udacity, Exponent, Virginia Tech, Coursera, DataCamp ETL, GUVI, Analytics Vidhya, Hirist). The first section holds the questions that appear on the most lists.',
  sections: [
    { title: 'A. Most asked', note: 'Seen on real interview lists. Learn these answers well.', qs: [
      { type: 'w', tag: 'verified', pri: 'must', step: 1, src: 'DataCamp DE; Simplilearn; Turing; Indeed India; Udacity; Coursera; DataCamp ETL; GUVI; Analytics Vidhya (9 of 12 lists)',
        q: 'What is a data pipeline?', a: 'An automated process that moves data from sources (app databases, APIs, files, events) to a destination such as a warehouse or lake, cleaning and reshaping it on the way. It runs in batches on a schedule or continuously as a stream, so analysis never has to query the live app database.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 4, src: 'DataCamp DE; Simplilearn; Turing; Indeed India; Udacity; Coursera; DataCamp ETL; GUVI; Analytics Vidhya (9 of 12 lists)',
        q: 'What is ETL? Explain the ETL process.', a: 'Extract, Transform, Load. Extract reads data from the sources (fully or only what changed) into staging. Transform cleans it, removes duplicates, joins it with other data and aggregates it. Load writes the result into the warehouse, where dashboards, analysts and ML models read it.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 2, src: 'Simplilearn; Turing; Indeed India; Coursera; Hirist (5 of 12 lists)',
        q: 'What is the difference between structured, semi-structured and unstructured data?', a: 'Structured data has fixed rows and columns, like a SQL table or CSV. Semi-structured data has keys or tags but a flexible shape, like JSON or XML. Unstructured data has no schema at all: free text, images, audio, video.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 6, src: 'Turing; GUVI; Analytics Vidhya; Hirist (4 of 12 lists)',
        q: 'What is the difference between batch and stream processing?', a: 'Batch processing collects data and processes it in chunks on a schedule (hourly, nightly): simple and efficient, but minutes to hours of delay. Stream processing handles each event as it arrives, within seconds, for things like fraud alerts. Streaming is harder to build and run, so use it only when fresh data is needed.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 5, src: 'Udacity; DataCamp ETL; Analytics Vidhya (3 of 12 lists)',
        q: 'What is the difference between ETL and ELT?', a: 'ETL transforms the data on a separate worker before loading it, so only clean data reaches the warehouse. ELT loads the raw data first and transforms it inside the warehouse with SQL. ELT uses the cheap, scalable compute of cloud warehouses and keeps the raw data, so transforms can be re-run.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 7, src: 'Simplilearn; Coursera; Hirist (3 of 12 lists)',
        q: 'What are the 4 Vs of big data?', a: 'Volume (how much data), Velocity (how fast it arrives), Variety (how many formats and types), and Veracity (how accurate and trustworthy it is).' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 6, src: 'Turing; Hirist (2 of 12 lists)',
        q: 'What is the Lambda architecture?', a: 'A design that runs two paths over the same data: a stream path that gives fast, approximate results, and a batch path that later recomputes exact results. The serving layer combines both.' },
    ]},
    { title: 'B. Concepts', qs: [
      { type: 'w', tag: 'core', step: 1, q: 'Why should heavy analytics queries not run on the production app database?', a: 'The app database is built for many small, fast reads and writes. A report that scans a year of orders competes for the same CPU, memory and disk and slows down customers. A copy in a warehouse, built for big scans, keeps the two apart.' },
      { type: 'w', tag: 'core', step: 3, q: 'What is a full extract and what is an incremental extract?', a: 'A full extract copies the whole table on every run: simple, but slower as data grows. An incremental extract copies only rows changed since the last run, usually filtered on a column like updated_at. Lesson 40 covers the details.' },
      { type: 'w', tag: 'core', step: 3, q: 'What is a staging area and why use one?', a: 'A place where the extracted raw data lands before it is transformed. If a transform fails, it can be re-run from staging without querying the source again, and you can always compare the result with the raw input.' },
      { type: 'w', tag: 'core', step: 4, q: 'Name four common transformations, with an example from a food delivery app.', a: 'Clean: trim city names and fix types. Dedupe: drop a payment event that arrived twice. Join: add restaurant details to each order. Aggregate: total revenue per city per day.' },
      { type: 'w', tag: 'core', step: 5, q: 'When would you still choose ETL over ELT?', a: 'When the data must be cleaned or masked before it is stored (for example removing personal data), when the target cannot run heavy transforms, or when the transform needs code that SQL cannot express well.' },
    ]},
    { title: 'C. Scenarios', qs: [
      { type: 'w', tag: 'new', step: 6, q: 'A food delivery company wants a revenue-per-city dashboard ready by 8 AM every day. Batch or stream?', a: 'Batch. A nightly job that loads yesterday\'s orders is enough, and it is simpler and cheaper than a streaming pipeline.' },
      { type: 'w', tag: 'new', step: 6, q: 'A UPI app must flag a suspicious payment while the user is still in the app. Batch or stream?', a: 'Stream. Each payment event goes through a log like Kafka to a stream job that scores it within seconds. A nightly batch would find the fraud a day too late.' },
      { type: 'w', tag: 'new', step: 4, q: 'The payments API sometimes sends the same payment event twice. Which stage handles it, and how?', a: 'The transform stage: remove duplicates on a unique key such as payment_id before loading, so revenue is not counted twice.' },
      { type: 'w', tag: 'new', step: 1, q: 'Every time the monthly report runs, customers see slow checkouts. What do you change?', a: 'Stop running the report on the app database. Build a pipeline that copies the orders into a warehouse, and point the report at the warehouse.' },
    ]},
    { title: 'D. MCQ and true/false', qs: [
      { type: 'mcq', tag: 'mcq', step: 2, q: 'A JSON response from a payments API is:', opts: ['structured data', 'semi-structured data', 'unstructured data', 'binary data'], ans: 1, a: 'JSON has keys, but the shape can vary from record to record, so it is semi-structured.' },
      { type: 'mcq', tag: 'mcq', step: 5, q: 'In ELT, the transformation runs:', opts: ['on the source database', 'on a separate worker before loading', 'inside the warehouse after loading', 'in the dashboard'], ans: 2, a: 'ELT loads raw data first and then transforms it inside the warehouse, usually with SQL.' },
      { type: 'mcq', tag: 'mcq', step: 6, q: 'Which of these needs stream processing?', opts: ['a daily sales report', 'monthly salary payouts', 'a fraud alert on a card payment', 'a yearly tax summary'], ans: 2, a: 'Only the fraud alert is worthless if it arrives hours later. The others are fine as scheduled batch jobs.' },
      { type: 'mcq', tag: 'mcq', step: 4, q: 'Turning "revenue of every order" into "revenue per city per day" is which transformation?', opts: ['cleaning', 'deduplication', 'aggregation', 'extraction'], ans: 2, a: 'Grouping many rows into totals is aggregation.' },
      { type: 'tf', tag: 'new', step: 3, q: 'The extract step changes the data in the source system.', ans: false, a: 'Extract only reads from the source. Changes happen in the transform step, on the copy.' },
      { type: 'tf', tag: 'new', step: 5, q: 'ELT keeps the raw data in the warehouse, so transformations can be re-run later.', ans: true, a: 'Because the raw tables are loaded as they are, a fixed or new transform can be run on them at any time.' },
      { type: 'tf', tag: 'new', step: 6, q: 'Streaming is always better than batch because the data is fresher.', ans: false, a: 'Streaming is harder to build and run. If the business only needs a daily report, batch is the better choice.' },
    ]},
  ],
});
