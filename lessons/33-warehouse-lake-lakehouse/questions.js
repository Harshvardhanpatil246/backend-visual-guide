/* Question bank: Lesson 33. "verified" = the question appears on the interview lists named in src (counted in notes/research/R4-data-eng.md). */
BK.bank('warehouse-lake-lakehouse', {
  intro: 'Ranked from 12 general data-engineer interview lists (DataCamp, Simplilearn, Turing, Indeed India, Udacity, Exponent, Coursera, DataCamp ETL, GUVI, Analytics Vidhya and others). The first section holds the questions that appear on the most lists.',
  sections: [
    { title: 'A. Most asked', note: 'Seen on real interview lists. Learn these answers well.', qs: [
      { type: 'w', tag: 'verified', pri: 'must', step: 1, src: 'DataCamp DE; Simplilearn; Turing; Indeed India; Coursera; DataCamp ETL; GUVI (7 of 12 lists)',
        q: 'What is a data warehouse? How is it different from an operational database?', a: 'A data warehouse is a database built for analysis: it collects cleaned data from many sources into fixed-schema tables, keeps years of history, and runs big SQL queries fast (usually with columnar storage). An operational database runs the live app with many small, fast reads and writes on current data.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 1, src: 'DataCamp DE; Turing; Indeed India; Exponent; GUVI; Analytics Vidhya (6 of 12 lists)',
        q: 'What is the difference between OLTP and OLAP?', a: 'OLTP (online transaction processing) systems run the business: many short reads and writes on current rows, like placing an order. OLAP (online analytical processing) systems answer analysis questions: few but heavy queries that scan and aggregate lots of history, like revenue per city per month. Pipelines copy data from OLTP to OLAP.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 2, src: 'Udacity; Exponent; GUVI; Analytics Vidhya (4 of 12 lists)',
        q: 'What is the difference between a data lake and a data warehouse?', a: 'A lake stores raw files of any format (tables, JSON, logs, images) cheaply in object storage such as S3, and applies a schema only when reading (schema-on-read). A warehouse stores cleaned, structured tables with a fixed schema checked at load time (schema-on-write) and is optimised for fast SQL. Lakes suit ML and raw data; warehouses suit BI.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 4, src: 'Udacity; Exponent; GUVI; Analytics Vidhya (4 of 12 lists)',
        q: 'What is a lakehouse? What does Delta Lake (or Iceberg) add to a data lake?', a: 'A lakehouse keeps data as open files (Parquet) in cheap object storage and adds a table format with a transaction log on top. The log gives ACID writes (readers see only committed versions), schema enforcement, update/delete/merge, and time travel to older versions.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 5, src: 'Exponent (1 of 12 lists)',
        q: 'What is the medallion architecture?', a: 'A way to layer lakehouse tables: bronze holds raw data as it arrived, silver holds cleaned, deduplicated and joined data, and gold holds business-ready tables such as daily revenue per city. Each layer is rebuilt from the one before.' },
    ]},
    { title: 'B. Concepts', qs: [
      { type: 'w', tag: 'core', step: 2, q: 'What is schema-on-write vs schema-on-read?', a: 'Schema-on-write checks data against a fixed schema before storing it (warehouses), so reads are fast and trusted. Schema-on-read stores data as it is and applies a structure only when someone reads it (lakes), which is flexible but pushes the checking to every reader.' },
      { type: 'w', tag: 'core', step: 3, q: 'What is a data swamp?', a: 'A data lake that has lost control: no schemas, no owners, duplicate and half-written files, and no way to tell which data is current. People stop trusting it.' },
      { type: 'w', tag: 'core', step: 4, q: 'What is time travel in a lakehouse table?', a: 'Reading the table as it was at an earlier version or time. It works because the transaction log keeps the list of files for every committed version. It helps with audits, debugging and undoing a bad write.' },
      { type: 'w', tag: 'core', step: 1, q: 'What is a data mart?', a: 'A smaller, subject-focused part of the warehouse for one team or area, such as a finance or marketing mart.' },
      { type: 'w', tag: 'core', step: 6, q: 'Name a cloud service for each: warehouse, lake storage, managed ETL, managed Spark.', a: 'Warehouse: Snowflake, BigQuery, Redshift. Lake storage: S3, ADLS, GCS. Managed ETL: AWS Glue, Azure Data Factory. Managed Spark: EMR, Databricks.' },
    ]},
    { title: 'C. Scenarios', qs: [
      { type: 'w', tag: 'new', step: 6, q: 'The ML team wants raw clickstream JSON and food photos to train a model. Where do you store them?', a: 'In the data lake (or the bronze layer of a lakehouse): it accepts any file format cheaply and keeps the raw detail that ML needs.' },
      { type: 'w', tag: 'new', step: 6, q: 'Finance needs exact monthly revenue that many analysts query with SQL. Where should it come from?', a: 'From a clean, structured table: a warehouse table or a gold table in a lakehouse, built with checks, so every analyst gets the same trusted number.' },
      { type: 'w', tag: 'new', step: 3, q: 'A nightly job crashed halfway while writing files to S3, and the morning report double-counted orders. What would prevent this?', a: 'A table format with a transaction log (Delta Lake, Iceberg, Hudi). The new files only become visible when the commit is written, so readers never see a half-finished write.' },
      { type: 'w', tag: 'new', step: 5, q: 'A bug in the cleaning code corrupted the silver table last week. How do you recover?', a: 'Fix the code and rebuild silver (and then gold) from bronze, which still holds the raw data exactly as it arrived.' },
    ]},
    { title: 'D. MCQ and true/false', qs: [
      { type: 'mcq', tag: 'mcq', step: 2, q: 'Amazon S3 is best described as:', opts: ['a data warehouse', 'object storage used for data lakes', 'an OLTP database', 'a stream processor'], ans: 1, a: 'S3 stores files (objects) cheaply; data lakes and lakehouses are built on it.' },
      { type: 'mcq', tag: 'mcq', step: 4, q: 'A Delta Lake table is stored as:', opts: ['rows inside PostgreSQL', 'CSV files only', 'Parquet files plus a transaction log', 'one big JSON file'], ans: 2, a: 'The data sits in Parquet files; the transaction log records which files make up each committed version.' },
      { type: 'mcq', tag: 'mcq', step: 5, q: 'Which medallion layer holds daily revenue per city for the dashboard?', opts: ['bronze', 'silver', 'gold', 'staging'], ans: 2, a: 'Gold holds business-ready, aggregated tables.' },
      { type: 'tf', tag: 'new', step: 2, q: 'A data lake checks the schema of every file when it is written.', ans: false, a: 'A lake is schema-on-read: files land as they are, and the reader applies the structure.' },
      { type: 'tf', tag: 'new', step: 5, q: 'The bronze layer holds cleaned and deduplicated data.', ans: false, a: 'Bronze is raw data as it arrived. Cleaning and deduplication produce silver.' },
      { type: 'tf', tag: 'new', step: 4, q: 'A lakehouse table format gives ACID writes on top of files in object storage.', ans: true, a: 'The transaction log makes each write all-or-nothing, so readers only see committed versions.' },
    ]},
  ],
});
