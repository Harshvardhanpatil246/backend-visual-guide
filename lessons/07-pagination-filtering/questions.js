/* Question bank: Lesson 7. "verified" = the question appears on the interview lists named in src (counted in notes/research/R1-web-api.md, re-checked in notes/research/lessons/07-pagination-filtering.md). */
BK.bank('pagination-filtering', {
  intro: 'Ranked from 18 backend and REST interview lists (roadmap.sh, DataCamp, Educative, Turing, Simplilearn, Adaface, GUVI, Final Round AI, DataCamp FastAPI and others), with 6 re-checked on 2026-12-30. Pagination is on 9 lists, filtering and sorting on 8.',
  sections: [
    { title: 'A. Most asked', note: 'Seen on real interview lists. Learn these answers well.', qs: [
      { type: 'w', tag: 'verified', pri: 'must', step: 4, src: 'roadmap.sh REST; DataCamp REST; Educative; Turing; Simplilearn; Adaface; GUVI; Final Round AI; DataCamp FastAPI (9 of 18 lists)',
        q: 'How do you implement pagination in a REST API?', a: 'Return a page instead of the whole list, with a default and a maximum page size. Offset pagination takes `limit` and `offset` (or a page number) and runs `LIMIT … OFFSET …` with an ORDER BY. Cursor pagination returns an opaque `next_cursor` for the last item, and the next query fetches rows after it (`WHERE id < :last ORDER BY id DESC LIMIT :n`).' },
      { type: 'w', tag: 'verified', pri: 'must', step: 4, src: 'DataCamp REST; Educative; Simplilearn (re-checked 2026-12-30; part of the 9-list pagination row)',
        q: 'Offset vs cursor pagination: which is better?', a: 'Offset is simple and allows page numbers and jumping, so it suits small lists and admin tables. But deep pages are slow and pages drift when rows are added or deleted. Cursor pagination is equally fast at any depth and stable while data changes, so it suits feeds, logs and large public APIs (Stripe, GitHub, Slack use it); you lose page numbers and a free total.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 6, src: 'DataCamp REST; Educative; Turing; Simplilearn; Adaface; GUVI; Final Round AI; DataCamp FastAPI (8 of 18 lists)',
        q: 'How do you design filtering and sorting in a REST API?', a: 'Use query parameters on the collection: `?status=paid&city=pune&sort=-created_at` (minus = descending). Allow only a documented list of fields and operators and reject the rest, cap the page size, keep the cursor consistent with the sort, and index the filtered and sorted columns.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 3, src: 'DataCamp REST; Educative; Simplilearn (offset performance within the pagination row)',
        q: 'Why does offset pagination get slow on large tables?', a: 'The rows skipped by OFFSET still have to be read and sorted inside the database before the page is returned, so `OFFSET 100000` does the work for 100,020 rows to return 20. Each deeper page costs more.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 5, src: 'Educative; Turing (pagination metadata)',
        q: 'What should a paginated response include?', a: 'The items, plus how to get the next page: a `next_cursor` or a `next` link and a flag such as `has_more` (or a `Link` header, as GitHub does). An empty next cursor marks the end. A total count is optional, because counting a big table on every request is expensive.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 6, src: 'Turing; DataCamp REST; Adaface (search within the filtering row)',
        q: 'How would you implement search in a REST API?', a: 'Simple search is a GET on the collection with query parameters (`/products?q=shoes&category=sports`), paginated like any list. Full-text search with typos, ranking and facets goes to a search engine such as Elasticsearch, because relational databases struggle with fuzzy matching.' },
    ]},
    { title: 'B. Concepts', qs: [
      { type: 'w', tag: 'core', step: 2, q: 'Why must a paginated query use ORDER BY with a unique order?', a: 'SQL does not promise any row order without ORDER BY, so different LIMIT/OFFSET calls can return overlapping or missing rows. Ordering by a unique key (for example `created_at DESC, id DESC`) makes every page predictable.' },
      { type: 'w', tag: 'core', step: 3, q: 'What is page drift?', a: 'With offset paging, rows inserted or deleted between two page requests shift every later row, so the next page repeats items (after inserts) or skips items (after deletes).' },
      { type: 'w', tag: 'core', step: 4, q: 'Why does keyset (cursor) pagination need an index?', a: 'The query `WHERE id < :last ORDER BY id DESC LIMIT 20` is fast only if an index on `id` (or on the sort columns) lets the database jump straight to the cursor position instead of scanning. Indexes are covered in the DBMS course.' },
      { type: 'w', tag: 'core', step: 5, q: 'Why should a cursor be opaque?', a: 'So clients only pass it back and never build or parse it. The server can then change what is inside (an ID, a timestamp, an offset) without breaking clients. Slack base64-encodes the last position; Google requires tokens that users cannot decode.' },
      { type: 'w', tag: 'core', step: 5, q: 'How do you cap the page size in FastAPI?', a: 'Validate the query parameter: `limit: Annotated[int, Query(ge=1, le=100)] = 20`. A request with `limit=5000` gets a 422 before your code runs. Some APIs quietly lower too-large values to the maximum instead.' },
    ]},
    { title: 'C. Scenarios', qs: [
      { type: 'w', tag: 'new', step: 3, q: 'Users of a social feed see the same post twice while scrolling. What is happening and what is the fix?', a: 'The feed uses offset paging, and new posts at the top shift every row down, so the next page repeats posts. Switch to cursor pagination: fetch posts older than the last one seen.' },
      { type: 'w', tag: 'new', step: 2, q: 'An admin dashboard lists 5,000 users with page numbers and a total. Offset or cursor?', a: 'Offset is fine: the table is small, page numbers and jumping are needed, and a COUNT on 5,000 rows is cheap.' },
      { type: 'w', tag: 'new', step: 4, q: 'You paginate orders by `created_at`, and many orders share the same second. What can go wrong and how do you fix it?', a: 'Rows with the same timestamp have no fixed order, so a cursor on `created_at` alone can skip or repeat them. Add the ID as a tie-breaker: sort by `(created_at, id)` and put both in the cursor.' },
      { type: 'w', tag: 'new', step: 6, q: 'A client calls `GET /orders?sort=password_hash`. What should happen?', a: 'It should be rejected (for example with 422 or 400) because `password_hash` is not on the allow-list of sortable fields. Never pass a user value straight into ORDER BY.' },
    ]},
    { title: 'D. MCQ and true/false', qs: [
      { type: 'mcq', tag: 'mcq', step: 4, q: 'Which query stays fast on page 10,000 of a big table?', opts: ['LIMIT 20 OFFSET 200000', 'WHERE id < :last ORDER BY id DESC LIMIT 20', 'SELECT * and slice the list in Python', 'ORDER BY RANDOM() LIMIT 20'], ans: 1, a: 'Keyset pagination seeks to the cursor via the index instead of reading every skipped row.' },
      { type: 'mcq', tag: 'mcq', step: 5, q: 'Stripe\'s list endpoints paginate with:', opts: ['page and per_page', 'offset and limit', 'starting_after and limit (cursor)', 'a total count'], ans: 2, a: '`starting_after` takes the last object ID; `limit` is 1 to 100, default 10.' },
      { type: 'mcq', tag: 'mcq', step: 6, q: 'The common way to ask for newest first is:', opts: ['/orders/sort/desc', '?sort=-created_at', '/orders?desc', 'a POST body'], ans: 1, a: 'A minus sign before the field means descending.' },
      { type: 'tf', tag: 'new', step: 4, q: 'Cursor pagination lets users jump straight to page 50.', ans: false, a: 'A cursor only knows where the last page ended, so it moves page by page.' },
      { type: 'tf', tag: 'new', step: 2, q: 'Without ORDER BY, LIMIT and OFFSET still give consistent pages.', ans: false, a: 'SQL guarantees no order without ORDER BY; pages can overlap or miss rows.' },
      { type: 'tf', tag: 'new', step: 6, q: 'Filters such as `status=paid` belong in the URL path.', ans: false, a: 'Filters narrow a collection, so they are query parameters: `/orders?status=paid`.' },
    ]},
  ],
});
