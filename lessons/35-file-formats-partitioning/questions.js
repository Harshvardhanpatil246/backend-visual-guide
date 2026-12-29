/* Question bank: Lesson 35. "verified" = the question appears on the interview lists named in src (counted in notes/research/R4-data-eng.md). */
BK.bank('file-formats-partitioning', {
  intro: 'Ranked from 12 general data-engineer interview lists plus the Spark and PySpark lists (DataCamp, Turing, Intellipaat). The first section holds the questions that appear on the most lists.',
  sections: [
    { title: 'A. Most asked', note: 'Seen on real interview lists. Learn these answers well.', qs: [
      { type: 'w', tag: 'verified', pri: 'imp', step: 4, src: 'Turing; Virginia Tech; GUVI; Analytics Vidhya (4 of 12 lists)',
        q: 'What is data partitioning and why is it used?', a: 'Splitting a table into parts (usually folders) by the value of a column such as date or country. Queries that filter on that column read only the matching parts (partition pruning), and jobs can load or rebuild one partition at a time.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 2, src: 'Turing; Udacity; Exponent (3 of 12 lists) + DataCamp Spark; Turing Spark; Intellipaat PySpark',
        q: 'What is the difference between Parquet and CSV? Why is Parquet preferred for analytics?', a: 'Parquet is a columnar binary format: it stores each column together, compresses well, and keeps the schema (names and types) in the file, so a query reads only the columns it needs. CSV is row-based plain text with no types and no built-in compression, so every query reads everything and must guess types.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 1, src: 'Turing; Udacity; Exponent (3 of 12 lists) + DataCamp Spark; Turing Spark; Intellipaat PySpark',
        q: 'What is columnar storage? Why is it faster for analytical queries?', a: 'Columnar storage keeps all values of one column together instead of whole records. Analytical queries read a few columns over many rows, so the engine reads only those columns, and same-type values compress well, which cuts disk and network reads.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 3, src: 'Turing; Udacity; Exponent (3 of 12 lists)',
        q: 'When would you use Avro instead of Parquet?', a: 'Avro is a compact binary row format with its schema attached. It is good for writing records one at a time and for messages (ingestion, Kafka), and it handles schema evolution well. Parquet is better for analytical tables that are read column by column.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 5, src: 'Turing; Virginia Tech; GUVI; Analytics Vidhya (4 of 12 lists)',
        q: 'What is bucketing, and how is it different from partitioning?', a: 'Partitioning creates one folder per value of a column (good for filters on low-cardinality columns like date). Bucketing hashes a column (like customer_id) into a fixed number of files, which suits high-cardinality columns and speeds up joins and lookups on them.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 4, src: 'Turing; Virginia Tech; GUVI; Analytics Vidhya (4 of 12 lists)',
        q: 'What is static vs dynamic partitioning?', a: 'In static partitioning you name the partition value yourself when loading (load this file into date=2026-12-29). In dynamic partitioning the engine reads the partition column from each row and creates the folders automatically, as Spark does with partitionBy("order_date").' },
    ]},
    { title: 'B. Concepts', qs: [
      { type: 'w', tag: 'core', step: 4, q: 'What is partition pruning?', a: 'When a query filters on the partition column, the engine skips every folder whose value cannot match, and reads only the matching ones.' },
      { type: 'w', tag: 'core', step: 5, q: 'What is the small files problem?', a: 'Too many tiny files (often from partitioning on a high-cardinality column or writing very often). Listing, opening and tracking each file costs more than reading its data, so jobs get slow. Fix it by coarser partitions and by compacting files into bigger ones.' },
      { type: 'w', tag: 'core', step: 2, q: 'Why does columnar data compress better than row data?', a: 'A column holds values of one type that often repeat (the same city many times), and similar values next to each other compress far better than a mix of ids, names and amounts.' },
      { type: 'w', tag: 'core', step: 5, q: 'How do you choose a partition column?', a: 'Pick a column that most queries filter on and that has a modest number of distinct values, like date. Each partition should still hold large files.' },
    ]},
    { title: 'C. Scenarios', qs: [
      { type: 'w', tag: 'new', step: 5, q: 'A team partitioned the orders table by order_id and now every job is slow. Why, and what do you change?', a: 'Every order became its own folder with a tiny file, so the engine spends its time listing and opening millions of files. Repartition by order_date (and bucket by order_id if joins need it), then compact the files.' },
      { type: 'w', tag: 'new', step: 4, q: 'Analysts usually ask for the last 7 days of clickstream. How should the table be laid out?', a: 'As Parquet, partitioned by event date. A last-7-days query reads 7 folders and only the columns it selects.' },
      { type: 'w', tag: 'new', step: 3, q: 'Events arrive through Kafka and end up in a lakehouse table. Which formats fit each stage?', a: 'Avro (or JSON) for the messages in Kafka, because records are written one by one with a schema. Parquet (inside Delta or Iceberg) for the analytics table, because it is read by columns.' },
    ]},
    { title: 'D. MCQ and true/false', qs: [
      { type: 'mcq', tag: 'mcq', step: 1, q: 'Which format is columnar?', opts: ['CSV', 'JSON', 'Avro', 'Parquet'], ans: 3, a: 'Parquet (and ORC) are columnar. CSV, JSON and Avro store whole records together.' },
      { type: 'mcq', tag: 'mcq', step: 5, q: 'Which is usually the best partition column for an orders table?', opts: ['order_id', 'order_date', 'customer_email', 'amount'], ans: 1, a: 'Most queries filter on date, and dates have a modest number of values. The others are high-cardinality or rarely filtered.' },
      { type: 'mcq', tag: 'mcq', step: 4, q: 'A query has WHERE order_date = today on a table partitioned by order_date. The engine:', opts: ['reads every file', 'reads only today\'s folder', 'builds an index first', 'reads only the footer of each file'], ans: 1, a: 'Partition pruning: only the folder for today is opened.' },
      { type: 'tf', tag: 'new', step: 2, q: 'A CSV file stores the data type of every column.', ans: false, a: 'CSV is plain text with no types. Parquet and Avro carry a schema.' },
      { type: 'tf', tag: 'new', step: 5, q: 'More partitions always make queries faster.', ans: false, a: 'Too many partitions create tiny files, and the overhead of listing and opening them makes queries slower.' },
    ]},
  ],
});
