/* Question bank: Lesson 19. "verified" = the question appears on the interview lists named in src (counted in notes/research/R3-scale-design.md). */
BK.bank('db-connections-n-plus-1', {
  intro: 'Ranked from 24 system design and backend interview lists. Connection pooling and the N+1 problem come up when the talk turns to "the database is slow".',
  sections: [
    { title: 'A. Most asked', note: 'Seen on real interview lists. Learn these answers well.', qs: [
      { type: 'w', tag: 'verified', pri: 'imp', step: 2, src: 'roadmap.sh backend; Final Round AI; Unstop (3 of 24 lists)',
        q: 'What is connection pooling, and why do we use it?', a: 'A pool keeps a set of database connections open and lends them to requests: borrow, run the queries, return. It avoids paying the TCP, TLS and login cost on every request, and it caps how many connections hit the database.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 5, src: 'Back-End-Developer-Interview-Questions; dev.to 20 backend questions; Unstop (3 of 24 lists)',
        q: 'What is the N+1 query problem, and how do you fix it?', a: 'One query loads a list of N items, then one more query runs for each item to load a related row: N+1 round trips. It usually comes from lazy loading in an ORM. Fix it with eager loading: a join (Django `select_related`, SQLAlchemy `joinedload`) or one batch query for all related rows (`prefetch_related`, `selectinload`, Prisma `include`).' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 4, src: 'Back-End-Developer-Interview-Questions; dev.to 20 backend questions; Unstop (3 of 24 lists)',
        q: 'What is an ORM? What are its pros and cons?', a: 'An object-relational mapper maps tables to classes and rows to objects (SQLAlchemy, Django ORM, Prisma). Pros: less SQL, objects instead of rows, parameters by default (safe from SQL injection). Cons: it hides the queries, so N+1 and slow queries slip in; complex reports are often easier in plain SQL.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 6, src: 'DataCamp system design',
        q: 'Your database is the bottleneck. What do you check first?', a: 'How many queries each request runs (N+1), which queries are slow (slow query log, missing indexes), and whether the connection pool is exhausted. Fix those first; then add caching or read replicas.' },
    ]},
    { title: 'B. Concepts', qs: [
      { type: 'w', tag: 'core', step: 1, q: 'Why is opening a database connection slow?', a: 'It needs a TCP handshake, often a TLS handshake, and authentication: several network round trips before the first query. The database also allocates memory for each connection.' },
      { type: 'w', tag: 'core', step: 3, q: 'How big should a connection pool be?', a: 'Small. A database works on only about as many queries at once as it has CPU cores; HikariCP suggests starting near (cores × 2) + disks and measuring. A huge pool makes queries wait on each other.' },
      { type: 'w', tag: 'core', step: 3, q: 'What is a connection leak?', a: 'Code borrows a connection and never returns it, often on an error path. The pool slowly empties until every request waits and times out. Use `with` blocks or try/finally so connections are always returned.' },
      { type: 'w', tag: 'core', step: 6, q: 'What is the difference between lazy loading and eager loading in an ORM?', a: 'Lazy loading fetches related rows only when you first touch them, one query each time (the cause of N+1). Eager loading fetches them up front with a join or one batch query.' },
      { type: 'w', tag: 'core', step: 6, q: 'In Django, what is the difference between `select_related` and `prefetch_related`?', a: '`select_related` follows a foreign key with a SQL join, in the same query. `prefetch_related` runs one extra batch query for the related objects and joins them in Python, so the work becomes two queries.' },
    ]},
    { title: 'C. Scenarios', qs: [
      { type: 'w', tag: 'new', step: 3, q: 'Under load, requests fail with "timeout waiting for a connection from the pool". What do you look at?', a: 'The pool is exhausted. Look for slow queries holding connections, connections that are never returned (leaks), and long work done while holding a connection. Raising the pool size a little may help, but only after fixing those.' },
      { type: 'w', tag: 'new', step: 6, q: 'A page listing 100 orders with customer names takes 3 seconds, and the SQL log shows 101 queries. What is happening and how do you fix it?', a: 'N+1: one query for the orders and one per order for its customer. Eager load the customers (a join or one `WHERE id IN (...)` query), bringing it down to one or two queries.' },
      { type: 'w', tag: 'new', step: 3, q: 'You raised the pool size from 20 to 500 and the app got slower. Why?', a: 'The database can work on only about as many queries at once as it has cores; 500 connections compete for CPU, memory and locks. Keep the pool small and fix slow queries instead.' },
      { type: 'w', tag: 'new', step: 3, q: 'You scale the API from 2 to 20 servers, each with a pool of 20. What new problem can appear?', a: 'Total connections become 20 × 20 = 400, which can exceed the database\'s connection limit. Lower the pool per server or put a connection pooler (such as PgBouncer) in front of the database.' },
    ]},
    { title: 'D. MCQ and true/false', qs: [
      { type: 'mcq', tag: 'mcq', step: 5, q: 'A page loads 50 posts and then each post\'s author lazily. How many queries run?', opts: ['1', '2', '50', '51'], ans: 3, a: 'One for the posts plus one per post for its author: 1 + 50 = 51.' },
      { type: 'mcq', tag: 'mcq', step: 3, q: 'All connections in the pool are busy. What happens to the next request?', opts: ['It opens a new connection outside the pool', 'It waits for a connection to be returned, and times out if none comes', 'It reads from the cache instead', 'It is sent to another database'], ans: 1, a: 'A pool has a fixed size; extra requests wait in line for a free connection.' },
      { type: 'mcq', tag: 'mcq', step: 6, q: 'Which option loads related rows with one extra batch query?', opts: ['Lazy loading', 'Django `prefetch_related` / SQLAlchemy `selectinload`', 'A bigger connection pool', 'A longer cache TTL'], ans: 1, a: 'These run one `WHERE id IN (...)` query for all related rows.' },
      { type: 'tf', tag: 'new', step: 3, q: 'A bigger connection pool always makes the database faster.', ans: false, a: 'Past roughly a few connections per CPU core, more connections only add waiting and contention.' },
      { type: 'tf', tag: 'new', step: 4, q: 'With an ORM you no longer need to think about the SQL it runs.', ans: false, a: 'The ORM hides the SQL, which is exactly how N+1 and slow queries sneak in. Check the query log and count.' },
    ]},
  ],
});
