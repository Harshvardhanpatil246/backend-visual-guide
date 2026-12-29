/* Question bank: Lesson 18. "verified" = the question appears on the interview lists named in src (counted in notes/research/R3-scale-design.md). */
BK.bank('cache-writes-invalidation', {
  intro: 'Ranked from 24 system design and backend interview lists. Write strategies, eviction, invalidation and stampedes are the usual follow-ups after "where would you add a cache?".',
  sections: [
    { title: 'A. Most asked', note: 'Seen on real interview lists. Learn these answers well.', qs: [
      { type: 'w', tag: 'verified', pri: 'imp', step: 3, src: 'system-design-primer; Internshala; GfG HLD; Hirist; Final Round AI; awesome-system-design; Lets-Code; OneUptime Redis (8 of 24 lists)',
        q: 'Compare cache-aside, write-through and write-back (write-behind).', a: 'Cache-aside: the app reads the cache, loads from the database on a miss, and on a write updates the database and deletes the key. Write-through: every write goes to the cache and the database before replying, so reads are fresh but writes are slower. Write-back: writes go to the cache only and reach the database later, so writes are fastest but data can be lost if the cache crashes first.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 3, src: 'system-design-primer; Internshala; GfG HLD; Hirist; Final Round AI; awesome-system-design; Lets-Code; OneUptime Redis (8 of 24 lists)',
        q: 'When would you use write-back, and what is the risk?', a: 'For very high write rates where losing a few updates is acceptable, such as view or like counters. The risk: writes that are only in the cache are lost if it crashes before they are saved to the database.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 4, src: 'roadmap.sh backend; GfG HLD; dev.to 20 backend questions; awesome-system-design; OneUptime Redis (5 of 24 lists)',
        q: 'What happens when the cache is full? Explain LRU and LFU.', a: 'The cache evicts keys to make room. LRU (least recently used) removes the key that has not been read for the longest time; LFU (least frequently used) removes the key read the fewest times. In Redis, `allkeys-lru` is a good default; with `noeviction`, writes fail when memory is full.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 2, src: 'system-design-primer; GfG HLD; Hirist; dev.to 20 backend questions (4 of 24 lists)',
        q: 'What is cache invalidation, and how do you do it?', a: 'Removing a cached copy when the source data changes, so nobody reads the stale value. Usually: update the database, then delete the key; the next read misses and reloads fresh data. A TTL on every key is the safety net for any write path that forgets.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 5, src: 'roadmap.sh system design; Hello Interview; dev.to 20 backend questions; OneUptime Redis (4 of 24 lists)',
        q: 'What is a cache stampede (thundering herd), and how do you prevent it?', a: 'A hot key expires and many requests miss at once, all hitting the database to rebuild the same value. Prevent it with a lock so only one request rebuilds (others wait or get the old value), random jitter on TTLs so keys do not expire together, and refreshing very hot keys before they expire.' },
    ]},
    { title: 'B. Concepts', qs: [
      { type: 'w', tag: 'core', step: 2, q: 'Why delete the cached key on a write instead of updating it?', a: 'Deleting is simpler and safer: the next read loads the real value from the database. Updating in place means two writes that can go wrong or arrive out of order, leaving a wrong value in the cache.' },
      { type: 'w', tag: 'core', step: 2, q: 'If you invalidate on every write, why still set a TTL?', a: 'As a safety net. Some code path, script or manual fix may change the database without deleting the key; the TTL makes sure the old value expires anyway.' },
      { type: 'w', tag: 'core', step: 6, q: 'What is TTL jitter?', a: 'Adding a small random amount to each TTL (for example 300 s plus 0 to 60 s) so keys written at the same time do not all expire at the same moment and hit the database together.' },
      { type: 'w', tag: 'core', step: 1, q: 'What does "stale data" mean in a cache?', a: 'The cached copy is older than the value in the database: the data changed but the cache was not updated or deleted, so readers get the old value.' },
    ]},
    { title: 'C. Scenarios', qs: [
      { type: 'w', tag: 'new', step: 2, q: 'A user changes their profile photo but keeps seeing the old one for ten minutes. What is wrong and how do you fix it?', a: 'The profile is cached with a ten-minute TTL and the update does not invalidate it. After writing to the database, delete the profile key so the next read loads the new photo.' },
      { type: 'w', tag: 'new', step: 6, q: 'Every day at 9:00 the database spikes right when the home page cache expires. What is happening, and what do you change?', a: 'A cache stampede: a hot key expires and many requests rebuild it at once. Use a lock so one request rebuilds, add jitter to the TTL, or refresh the key shortly before it expires.' },
      { type: 'w', tag: 'new', step: 3, q: 'You count video views at a very high rate. Which write strategy fits, and why?', a: 'Write-back: increment the counter in Redis and save it to the database in batches. Writes stay fast, and losing a few views in a rare crash is acceptable. Never do this for payments.' },
      { type: 'w', tag: 'new', step: 4, q: 'Redis starts returning out-of-memory errors on writes. Why, and what do you change?', a: 'Memory is full and the eviction policy is `noeviction`, so Redis refuses writes. Set a `maxmemory` limit with a policy like `allkeys-lru`, and make sure keys have TTLs.' },
    ]},
    { title: 'D. MCQ and true/false', qs: [
      { type: 'mcq', tag: 'mcq', step: 3, q: 'Which strategy can lose data if the cache crashes?', opts: ['Cache-aside', 'Write-through', 'Write-back', 'Read-only caching'], ans: 2, a: 'Write-back keeps new writes only in the cache until they are saved later.' },
      { type: 'mcq', tag: 'mcq', step: 4, q: 'An LRU cache that is full removes:', opts: ['the newest key', 'the key not read for the longest time', 'the key read the fewest times', 'a random key'], ans: 1, a: 'Least recently used. "Read the fewest times" is LFU.' },
      { type: 'mcq', tag: 'mcq', step: 6, q: 'Why add random jitter to TTLs?', opts: ['To save memory', 'So many keys do not expire at the same moment', 'To make reads faster', 'To encrypt the keys'], ans: 1, a: 'Spreading expiry times avoids many misses, and many database queries, at the same moment.' },
      { type: 'tf', tag: 'new', step: 3, q: 'Write-through makes writes faster than writing only to the database.', ans: false, a: 'It makes writes slower (two writes before replying); its benefit is that reads are always fresh.' },
      { type: 'tf', tag: 'new', step: 2, q: 'The safe order on a write is: update the database first, then delete the cached key.', ans: true, a: 'The database is the source of truth; deleting the key afterwards makes the next read load the new value.' },
    ]},
  ],
});
