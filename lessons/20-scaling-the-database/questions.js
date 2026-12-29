/* Question bank: Lesson 20. "verified" = the question appears on the interview lists named in src (counted in notes/research/R3-scale-design.md). */
BK.bank('scaling-the-database', {
  intro: 'Ranked from 24 system design and backend interview lists. Sharding (14 lists), replication (13) and consistency (11) are among the most asked scaling topics.',
  sections: [
    { title: 'A. Most asked', note: 'Seen on real interview lists. Learn these answers well.', qs: [
      { type: 'w', tag: 'verified', pri: 'must', step: 5, src: 'roadmap.sh system design; DataCamp; system-design-primer; Internshala; DesignGurus; Coursera; Hello Interview; GfG HLD; Hirist; Final Round AI; awesome-system-design; Unstop; Lets-Code; Masai School (14 of 24 lists)',
        q: 'What is sharding (horizontal partitioning)? When do you need it?', a: 'Splitting the rows of a table across several databases by a shard key, for example `user_id % N`, so each holds part of the data and takes part of the writes. You need it when writes or data size outgrow one primary, after caching and read replicas are not enough.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 5, src: 'roadmap.sh system design; DataCamp; system-design-primer; Hello Interview; GfG HLD; Hirist; awesome-system-design; Unstop (sharding: 14 of 24 lists)',
        q: 'How do you choose a shard key? What is a hot shard?', a: 'Choose a key that spreads rows and traffic evenly and keeps most queries on one shard, such as `user_id` for a user\'s orders. A hot shard gets far more traffic than the others, for example sharding by country or by creation date, and becomes the new bottleneck.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 2, src: 'roadmap.sh system design; DataCamp; system-design-primer; Internshala; roadmap.sh backend; DesignGurus; GfG HLD; Final Round AI; awesome-system-design; Unstop; Lets-Code; Masai School; dev.to junior vs senior (13 of 24 lists)',
        q: 'What is database replication? What are read replicas used for?', a: 'Copying the same data from a primary database to one or more replicas. The primary takes all writes; replicas are read-only copies that serve reads, so read capacity grows, and a replica can be promoted if the primary fails.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 3, src: 'roadmap.sh system design; system-design-primer; Internshala; roadmap.sh backend; GfG HLD; Unstop; Lets-Code (replication: 13 of 24 lists)',
        q: 'What is replication lag, and what bug does it cause?', a: 'With asynchronous replication, the replica gets a write a little after the primary confirmed it. Meanwhile a read from the replica returns the old value: a user saves a change, reloads and sees the old data. Fix with read-your-writes: read that user\'s data from the primary for a short time after a write.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 4, src: 'roadmap.sh system design; system-design-primer; Internshala; roadmap.sh backend; DesignGurus; GfG HLD; Hirist; Final Round AI; Unstop; Lets-Code; DataCamp microservices (11 of 24 lists)',
        q: 'What is the difference between strong and eventual consistency? Give an example of each.', a: 'Strong: every read sees the latest write (data is replicated synchronously, or reads go to the primary). Eventual: reads may be briefly old but all copies converge (asynchronous replication). A wallet balance needs strong; a like count can be eventual.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 4, src: 'system-design-primer; Internshala; roadmap.sh backend; GfG HLD; awesome-system-design; Masai School (6 of 24 lists)',
        q: 'What happens when the primary database fails?', a: 'Failover: a replica is promoted to become the new primary and the app sends writes there. Writes that had not reached that replica yet can be lost with asynchronous replication.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 4, src: 'roadmap.sh system design; system-design-primer; Internshala; Hello Interview; GfG HLD; Hirist; Unstop and 6 more (13 of 24 lists; owned by the DBMS course)',
        q: 'State the CAP theorem in one or two lines.', a: 'When a network partition splits a distributed database, it must choose between consistency (refuse or delay some requests) and availability (answer, possibly with old data). The full treatment is in the DBMS course.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 6, src: 'roadmap.sh system design; Hello Interview; GfG HLD; awesome-system-design (4 of 24 lists)',
        q: 'What is consistent hashing, and why is it used?', a: 'Shards and keys are placed on a ring and each key belongs to the next shard around it. Adding or removing a shard moves only the keys in one slice (about 1/N), while `key % N` moves almost all keys. Used in sharded databases and distributed caches.' },
    ]},
    { title: 'B. Concepts', qs: [
      { type: 'w', tag: 'core', step: 7, q: 'What is the difference between replication and sharding?', a: 'Replication keeps full copies of the same data (scales reads, gives failover). Sharding splits different rows across databases (scales writes and storage). Large systems often do both: each shard has its own replicas.' },
      { type: 'w', tag: 'core', step: 1, q: 'Why not shard from day one?', a: 'Sharding makes queries, joins, transactions and operations much harder. Caching and read replicas solve most load problems first; shard only when writes or data size truly outgrow one machine.' },
      { type: 'w', tag: 'core', step: 3, q: 'Why does replication lag grow?', a: 'Copies are sent after the primary confirms, so under heavy write load or with many replicas the replicas fall further behind.' },
    ]},
    { title: 'C. Scenarios', qs: [
      { type: 'w', tag: 'new', step: 3, q: 'Users sometimes see their old profile right after saving a new one, but not always. Why?', a: 'Reads are spread across replicas, and a replica that has not caught up returns the old row. Send a user\'s reads to the primary for a few seconds after they write (read-your-writes).' },
      { type: 'w', tag: 'new', step: 2, q: 'During a sale, product page reads grow 20x but orders grow only 2x. What do you add first?', a: 'Cache hot product data and add read replicas for the remaining reads. The write load still fits on one primary, so sharding is not needed.' },
      { type: 'w', tag: 'new', step: 5, q: 'You shard posts by author, and a celebrity\'s shard is overloaded. What went wrong?', a: 'A hot shard: one key holds far more traffic than the rest. Choose a key that spreads load better (for example the post id), split very hot keys further, and put a cache in front.' },
      { type: 'w', tag: 'new', step: 5, q: 'After sharding by user, a report of total sales across all users is very slow. Why, and what do you do?', a: 'It must query every shard and combine the results. Run such reports on a separate analytics copy (a data warehouse fed by a pipeline) instead of the live shards.' },
    ]},
    { title: 'D. MCQ and true/false', qs: [
      { type: 'mcq', tag: 'mcq', step: 4, q: 'Which read should go to the primary, not a replica?', opts: ['The like count on a post', 'A user\'s wallet balance before payment', 'Product reviews', 'The home page feed'], ans: 1, a: 'A balance must be exact; a replica may be slightly behind.' },
      { type: 'mcq', tag: 'mcq', step: 6, q: 'With `user_id % N`, roughly what share of keys move when you go from 3 to 4 shards?', opts: ['About 1 in 4', 'About half', 'About 3 in 4', 'None'], ans: 2, a: 'A key stays only if `k % 3 == k % 4`, which holds for 3 values out of every 12. Consistent hashing moves about 1 in 4.' },
      { type: 'tf', tag: 'new', step: 2, q: 'Adding read replicas increases how many writes per second the database can take.', ans: false, a: 'Every write still goes to the one primary (and must also be copied to each replica). Replicas add read capacity only.' },
      { type: 'tf', tag: 'new', step: 3, q: 'With asynchronous replication, a read right after a write can return the old value.', ans: true, a: 'The replica gets the change a little later: that delay is replication lag.' },
    ]},
  ],
});
