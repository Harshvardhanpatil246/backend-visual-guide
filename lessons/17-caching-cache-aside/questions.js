/* Question bank: Lesson 17. "verified" = the question appears on the interview lists named in src (counted in notes/research/R3-scale-design.md). */
BK.bank('caching-cache-aside', {
  intro: 'Ranked from 24 system design and backend interview lists. Caching is the most asked topic of all: 20 of the 24 lists ask about it.',
  sections: [
    { title: 'A. Most asked', note: 'Seen on real interview lists. Learn these answers well.', qs: [
      { type: 'w', tag: 'verified', pri: 'must', step: 1, src: 'roadmap.sh system design; DataCamp; system-design-primer; Internshala; roadmap.sh backend; Hello Interview; GfG HLD; Hirist; Final Round AI; Unstop; OneUptime Redis and 9 more (20 of 24 lists)',
        q: 'What is caching and why do we use it?', a: 'Keeping a fast copy (usually in memory) of data that is read often, so most reads skip the slower database. It cuts response time and database load. The database stays the source of truth, and the price is that the copy can be stale.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 2, src: 'roadmap.sh system design; DataCamp; system-design-primer; Internshala; DesignGurus; GfG HLD; Educative; Lets-Code and 12 more (20 of 24 lists)',
        q: 'Where can you put a cache in a web system?', a: 'In the browser (files it already downloaded), in a CDN (static files near users), in the backend as an app cache such as Redis (query results, API answers), and the database has its own memory cache. Each layer saves a trip to the next one.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 6, src: 'roadmap.sh system design; system-design-primer; Hello Interview; GfG HLD; awesome-system-design; OneUptime Redis (caching asked on 20 of 24 lists)',
        q: 'What is a distributed cache? Why not just a dictionary inside each server?', a: 'A cache that runs as its own service (Redis, Memcached) shared by all app servers. With a dictionary per server, each copy holds different data, wastes memory, and is lost on every restart; with many servers behind a load balancer, one shared cache gives every server the same view.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 2, src: 'roadmap.sh system design; GfG problems; system-design-primer; Internshala; DesignGurus; GfG HLD; Hirist; Educative; Final Round AI; awesome-system-design; Lets-Code; Masai School (12 of 24 lists)',
        q: 'What is a CDN, and what should you put on it?', a: 'A content delivery network: servers spread around the world that keep copies of your static files close to users, so they load fast and your servers do less work. Put images, videos, JavaScript and CSS there, not per-user or private data.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 3, src: 'system-design-primer; Internshala; GfG HLD; Hirist; Final Round AI; awesome-system-design; Lets-Code; OneUptime Redis (8 of 24 lists)',
        q: 'Explain the cache-aside (lazy loading) pattern.', a: 'The app reads the cache first. On a hit it returns the cached value. On a miss it reads the database, writes the result into the cache (with a TTL) and returns it. Only data that is actually requested gets cached.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 6, src: 'DesignGurus; dev.to 20 backend questions; Unstop; Lets-Code; OneUptime Redis (5 of 24 lists)',
        q: 'What is Redis used for? How is it different from Memcached?', a: 'Redis is an in-memory data store used as a cache, a session store, for rate-limit counters, leaderboards (sorted sets) and simple queues. Memcached is a plain key-value cache; Redis adds data structures (lists, sets, sorted sets, hashes) and can save data to disk.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 4, src: 'roadmap.sh backend; GfG HLD; dev.to 20 backend questions; awesome-system-design; OneUptime Redis (5 of 24 lists)',
        q: 'What is a TTL on a cache key, and how do you choose it?', a: 'Time to live: after it runs out the key is deleted and the next read loads fresh data. It is a safety net against stale data. A short TTL gives fresher data but more misses; a long one more hits but older data, so choose it per type of data.' },
    ]},
    { title: 'B. Concepts', qs: [
      { type: 'w', tag: 'core', step: 3, q: 'What are a cache hit, a cache miss and the hit rate?', a: 'A hit is a read found in the cache; a miss is not found and must go to the database. Hit rate = hits ÷ (hits + misses). A higher hit rate means less database load.' },
      { type: 'w', tag: 'core', step: 3, q: 'Why can a small cache take away most of the database load?', a: 'Reads are uneven: a few popular items (today\'s menu, a trending product) get most of the requests. Keeping just those in memory serves most reads.' },
      { type: 'w', tag: 'core', step: 4, q: 'How should you name cache keys?', a: 'By type and id, like `menu:42` or `user:7:profile`, so the same input always builds the same key and you can find and delete it when the data changes.' },
      { type: 'w', tag: 'core', step: 5, q: 'What data should you not cache?', a: 'Values that must always be exact (wallet balance, stock at checkout), data that changes on almost every read, and private data in shared layers such as a CDN.' },
    ]},
    { title: 'C. Scenarios', qs: [
      { type: 'w', tag: 'new', step: 3, q: 'The product page is slow and the same product query runs thousands of times a minute. What do you do?', a: 'Add cache-aside with Redis: key `product:{id}`, a TTL of a few minutes, and read the database only on a miss. Most requests become cache hits and the database load drops.' },
      { type: 'w', tag: 'new', step: 5, q: 'Your AI app answers the same FAQ questions again and again, and each LLM call costs money. How can caching help?', a: 'Cache the answer keyed by a hash of the exact prompt (and model settings). A repeat question is served from Redis in milliseconds at no LLM cost. Give it a TTL so answers refresh when the FAQ changes.' },
      { type: 'w', tag: 'new', step: 4, q: 'You added Redis but the database load barely dropped. What could be wrong?', a: 'The hit rate is low. Common causes: keys that include something that changes each time (a timestamp, a random id), a TTL that is too short, or caching data that is rarely read twice. Measure hits and misses to find out.' },
    ]},
    { title: 'D. MCQ and true/false', qs: [
      { type: 'mcq', tag: 'mcq', step: 3, q: 'In cache-aside, what happens on a cache miss?', opts: ['The request fails', 'The cache loads the data from the database by itself', 'The app reads the database, stores the result in the cache and returns it', 'The app waits for the TTL to run out'], ans: 2, a: 'In cache-aside the application does both steps; the cache never talks to the database.' },
      { type: 'mcq', tag: 'mcq', step: 2, q: 'Which of these belongs on a CDN?', opts: ['Product images and JavaScript files', 'A user\'s wallet balance', 'Login sessions', 'Rows of the orders table'], ans: 0, a: 'CDNs serve static files that are the same for everyone, close to the user.' },
      { type: 'mcq', tag: 'mcq', step: 5, q: 'Which is the worst candidate for caching?', opts: ['A restaurant menu', 'A product description', 'A wallet balance used at payment', 'An LLM answer to the same prompt'], ans: 2, a: 'A balance must be exact at payment time; read it from the database.' },
      { type: 'tf', tag: 'new', step: 4, q: 'Setting a TTL guarantees the cache never serves stale data.', ans: false, a: 'Until the TTL runs out the old value can still be served. A TTL only limits how long stale data can live.' },
      { type: 'tf', tag: 'new', step: 6, q: 'Redis can only be used as a cache.', ans: false, a: 'It is also used for sessions, rate-limit counters, leaderboards and simple queues.' },
    ]},
  ],
});
