/* Question bank: Lesson 36. "verified" = the question appears on the interview lists named in src (counted in notes/research/R4-data-eng.md). */
BK.bank('spark-how-it-runs', {
  intro: 'Ranked from 4 Spark/PySpark lists (DataCamp Spark, Turing Spark, DataCamp PySpark, Intellipaat PySpark) plus the general data-engineer lists that ask about Spark and Hadoop. The first section holds the questions that appear on the most lists.',
  sections: [
    { title: 'A. Most asked', note: 'Seen on real interview lists. Learn these answers well.', qs: [
      { type: 'w', tag: 'verified', pri: 'must', step: 1, src: 'Udacity; Exponent; Virginia Tech; GUVI; Analytics Vidhya; Hirist (6 of 12 lists)',
        q: 'What is Apache Spark and why is it popular?', a: 'A distributed processing engine that splits data into partitions and processes them in parallel on a cluster. It is popular because it keeps intermediate data in memory (much faster than MapReduce for multi-step jobs), offers one engine for batch, SQL, streaming and ML, and has friendly APIs in Python (PySpark), SQL and Scala.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 2, src: 'DataCamp DE; Simplilearn; Indeed India; Exponent; Coursera; Hirist (6 of 12 lists) + Turing Spark',
        q: 'What are the main parts of Hadoop? How is Spark different from Hadoop MapReduce?', a: 'Hadoop has HDFS (distributed file storage in replicated blocks), YARN (resource manager) and MapReduce (compute in map and reduce phases). MapReduce writes intermediate results to disk between steps; Spark keeps them in memory and has a richer API, so multi-step jobs are much faster. Spark can still read HDFS and run on YARN.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 4, src: 'DataCamp Spark; Turing Spark; DataCamp PySpark; Intellipaat PySpark; Udacity (5 of 10 Spark lists)',
        q: 'What is the difference between transformations and actions? What is lazy evaluation?', a: 'Transformations (filter, select, groupBy, join) describe a new dataset and only add steps to the plan. Actions (count, collect, show, write) need a result, so they trigger execution of the whole plan. Lazy evaluation lets Spark see every step before running and optimize them together.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 3, src: 'DataCamp Spark; Turing Spark; DataCamp PySpark; Intellipaat PySpark; Udacity (5 of 10 Spark lists)',
        q: 'Explain the Spark architecture: driver, cluster manager and executors.', a: 'The driver runs your program, builds the plan (DAG) and schedules tasks. The cluster manager (YARN, Kubernetes or standalone) gives out resources. Executors are processes on worker nodes that run the tasks, one per partition per core, and keep cached data.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 6, src: 'DataCamp Spark; Turing Spark; DataCamp PySpark; Intellipaat PySpark; Udacity (5 of 10 Spark lists)',
        q: 'What is the difference between an RDD, a DataFrame and a Dataset?', a: 'An RDD is the low-level distributed collection of objects with no schema, so Spark cannot optimize your functions. A DataFrame has named columns and a schema and is optimized by Catalyst, so it is usually faster; it is the default in PySpark. A Dataset is a typed DataFrame, available in Scala and Java only.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 5, src: 'Turing Spark; DataCamp PySpark; Intellipaat PySpark (3 of 10 Spark lists)',
        q: 'How is Spark fault tolerant?', a: 'Through lineage: Spark records how each partition is derived from its source (the DAG). If an executor dies, it re-runs only the tasks for the lost partitions on another executor, instead of replicating the data.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 5, src: 'Turing Spark; DataCamp PySpark; Intellipaat PySpark (3 of 10 Spark lists)',
        q: 'What are the DAG, jobs, stages and tasks in Spark?', a: 'The DAG is the graph of steps the driver builds. Each action submits a job. A job is split into stages at shuffle boundaries. Each stage runs one task per partition, and a task is the unit of work sent to one executor.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 5, src: 'Turing Spark; DataCamp PySpark; Intellipaat PySpark (3 of 10 Spark lists)',
        q: 'What is the Catalyst optimizer?', a: 'Spark SQL\'s query optimizer. It rewrites the plan of DataFrame and SQL queries before running them, for example pushing filters down to the source and reading only the needed columns.' },
    ]},
    { title: 'B. Concepts', qs: [
      { type: 'w', tag: 'core', step: 3, q: 'What is a partition, and how does it relate to parallelism?', a: 'A partition is a chunk of the dataset\'s rows. Each task processes one partition on one core, so the number of partitions (and cores) sets how much work runs in parallel.' },
      { type: 'w', tag: 'core', step: 4, q: 'Why is collect() dangerous on a large DataFrame?', a: 'It brings every row to the driver\'s memory, which can crash the driver. Write the result to storage, or use show() or take(n) to look at a few rows.' },
      { type: 'w', tag: 'core', step: 4, q: 'Why does Spark use lazy evaluation?', a: 'Seeing the whole chain of transformations before running lets Spark combine steps, push filters down, read fewer columns and avoid computing data that no action needs.' },
    ]},
    { title: 'C. Scenarios', qs: [
      { type: 'w', tag: 'new', step: 4, q: 'Your filter and select lines return instantly, but count() takes ten minutes. Why?', a: 'filter and select are lazy transformations: they only built the plan. count() is an action, so the read, filter and select all actually ran then.' },
      { type: 'w', tag: 'new', step: 3, q: 'A job reads data in 2 partitions on a cluster with 40 cores. What do you expect, and what do you change?', a: 'Only 2 tasks run at a time, so 38 cores sit idle. Increase the number of partitions (for example with repartition) so the work spreads over the cores.' },
      { type: 'w', tag: 'new', step: 5, q: 'One executor machine crashes in the middle of a job. Does the whole job start over?', a: 'No. Spark uses lineage to re-run only the tasks whose partitions were lost, on other executors, and the job continues.' },
    ]},
    { title: 'D. MCQ and true/false', qs: [
      { type: 'mcq', tag: 'mcq', step: 4, q: 'Which of these is an action?', opts: ['filter', 'select', 'groupBy', 'count'], ans: 3, a: 'count returns a result to the driver, so it runs the plan. The others are transformations.' },
      { type: 'mcq', tag: 'mcq', step: 3, q: 'Which component schedules tasks onto executors?', opts: ['the driver', 'HDFS', 'the executor itself', 'the Catalyst optimizer'], ans: 0, a: 'The driver builds the DAG and schedules its tasks; the cluster manager only provides resources.' },
      { type: 'mcq', tag: 'mcq', step: 2, q: 'The main reason Spark is faster than MapReduce for multi-step jobs:', opts: ['it uses Java', 'it keeps intermediate data in memory', 'it never reads from disk', 'it has no shuffle'], ans: 1, a: 'MapReduce writes intermediate results to disk between steps; Spark keeps them in memory.' },
      { type: 'tf', tag: 'new', step: 4, q: 'df.filter(...) immediately reads the data and filters it.', ans: false, a: 'It is a lazy transformation. Nothing runs until an action such as count or write.' },
      { type: 'tf', tag: 'new', step: 6, q: 'In PySpark, DataFrames are usually faster than RDDs with Python lambdas.', ans: true, a: 'DataFrame operations are optimized by Catalyst and run inside the engine; RDD lambdas are opaque to the optimizer.' },
    ]},
  ],
});
