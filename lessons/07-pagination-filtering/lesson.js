/* Lesson 7: Pagination, Filtering and Sorting (research: notes/research/R1-web-api.md L7 + notes/research/lessons/07-pagination-filtering.md) */
(() => {
  // --- an admin table (page numbers) and a feed app (infinite scroll), the API, a big orders table ---
  const BASE = {
    cpad: { type: 'pad', pos: [-285, 60], size: [120, 120, 12], label: 'Clients' },
    bpad: { type: 'pad', pos: [10, 40], size: [160, 130, 12], label: 'Backend' },
    dpad: { type: 'pad', pos: [290, 60], size: [120, 120, 12], label: 'Data' },
    laptop: { type: 'laptop', on: 'cpad', pos: [-315, 30], label: 'Admin', top: '1 2 3' },
    phone: { type: 'phone', on: 'cpad', pos: [-235, 76], label: 'Feed app' },
    api: { type: 'server', on: 'bpad', pos: [20, 16], label: 'API server' },
    db: { type: 'db', on: 'dpad', pos: [298, 42], label: 'orders', sub: '2,000,000 rows' },
  };
  const LINKS = { l1: { from: 'laptop', to: 'api' }, l0: { from: 'phone', to: 'api' }, l2: { from: 'api', to: 'db' } };
  const IDX = { idx: { type: 'stack', pos: [170, 122], n: 4, size: [56, 40], color: 'teal', label: 'Index on id' } };
  const IDX_LINKS = { l2: null, x1: { from: 'api', to: 'idx' }, x2: { from: 'idx', to: 'db', dashed: true } };
  const SEEK = ['phone', 'api', 'idx', 'db'];

  BK.lesson({
    id: 'pagination-filtering',
    summary: 'Never return everything: return a page. Offset vs cursor pagination, what a page response holds, and how to filter and sort safely.',
    minutes: 8,
    pronounce: { FastAPI: 'Fast A P I', Elasticsearch: 'Elastic search', OFFSET: 'offset', LIMIT: 'limit', keyset: 'key set' },
    goals: [
      { text: 'Why list endpoints return pages', step: 1 },
      { text: 'Offset pagination, and why ORDER BY matters', step: 2 },
      { text: 'Why OFFSET gets slow and pages drift', step: 3 },
      { text: 'Cursor (keyset) pagination', step: 4 },
      { text: 'What a page response contains', step: 5 },
      { text: 'Filtering, sorting and guardrails', step: 6 },
    ],
    steps: [
      {
        short: 'Why paginate', kind: 'why', title: 'Never return everything',
        body: [
          'Asha\'s food app has two million orders in its database. If `GET /orders` returns all of them, the query is slow, the server fills its memory, and the phone downloads megabytes it will never show.',
          'So list endpoints return a **page**: a small slice, like 20 items, plus a way to ask for the next slice. Set a sensible default and a **maximum**: Stripe defaults to 10 and allows up to 100.',
        ],
        blocks: [{ type: 'callout', tone: 'real', text: 'GitHub caps `per_page` at 100 for most endpoints. Slack recommends 100 to 200 items per call.' }],
        scene: { ents: { ...BASE },
          links: LINKS,
          flows: [
            { path: ['phone', 'api', 'db'], kind: 'req', label: 'GET /orders', back: { kind: 'fail', label: '2M rows!' }, speed: 160, every: 10 },
            { path: ['phone', 'api', 'db'], kind: 'req', label: '?limit=20', back: { kind: 'ok', label: '20 orders' }, delay: 5, every: 10 }] },
      },
      {
        short: 'Offset', kind: 'how', title: 'Offset pagination: skip and take',
        body: [
          'The simplest way is **limit and offset**: `?limit=20&offset=40` means skip 40 rows and return the next 20. A page number works the same way: page 3 of size 20 is offset 40.',
          'Always add `ORDER BY` with a unique order, like newest first and then ID. Without it, the database may return rows in a different order each time, and pages overlap. Offset is fine for small lists and admin tables with page numbers.',
        ],
        blocks: [{ type: 'code', lang: 'sql', lines: [
          '-- GET /orders?limit=20&offset=40',
          'SELECT * FROM orders',
          'ORDER BY created_at DESC, id DESC',
          'LIMIT 20 OFFSET 40;'] }],
        scene: { ents: { laptop: { state: 'hl' },
            pages: { type: 'card', pos: [-150, -88], title: 'Page number → offset', icon: 'list', color: 'blue', lines: ['page 1  →  OFFSET 0', 'page 2  →  OFFSET 20', 'page 3  →  OFFSET 40'] } },
          flows: [
            { path: ['laptop', 'api', 'db'], kind: 'req', label: 'page 1', back: { kind: 'res', label: 'rows 1-20' }, every: 12 },
            { path: ['laptop', 'api', 'db'], kind: 'req', label: 'page 2', back: { kind: 'res', label: 'rows 21-40' }, delay: 4, every: 12 },
            { path: ['laptop', 'api', 'db'], kind: 'req', label: 'page 3', back: { kind: 'res', label: 'rows 41-60' }, delay: 8, every: 12 }] },
      },
      {
        short: 'Offset problems', kind: 'problem', title: 'Why offset breaks on big, busy tables',
        body: [
          '**Slow deep pages.** For `OFFSET 100000`, the database still reads and sorts the hundred thousand skipped rows, then throws them away to return 20. Every page is slower than the last.',
          '**Shifting pages.** While Asha reads page 1, two new orders arrive at the top. Every row moves down two places, so page 2 starts with two orders she has already seen. Deletes do the opposite and skip rows. This is called page drift.',
        ],
        blocks: [{ type: 'callout', tone: 'note', title: 'PostgreSQL docs', text: '"The rows skipped by an OFFSET clause still have to be computed inside the server; therefore a large OFFSET might be inefficient."' }],
        scene: { ents: { pages: null, db: { state: 'busy' },
            drift: { type: 'card', pos: [-150, -88], title: 'Page drift', icon: 'warn', color: 'red', lines: ['page 1:  #120 … #101', '+ 2 new orders arrive', 'page 2:  #102, #101 again!'] },
            t1: { type: 'tag', of: 'db', text: 'reads 100,020 rows, keeps 20', tone: 'bad', dx: -40, dy: -40 } },
          flows: [
            { path: ['phone', 'api', 'db'], kind: 'req', label: 'OFFSET 100000', back: { kind: 'fail', label: 'slow' }, speed: 110, every: 11 },
            { path: ['laptop', 'api', 'db'], kind: 'event', label: '2 new orders', delay: 6, every: 11 }] },
      },
      {
        short: 'Cursor', kind: 'how', title: 'Cursor pagination: continue after the last item',
        body: [
          'A **cursor** remembers *where you stopped*, not how many rows to skip. The client sends the last ID it saw, and the server asks for rows after it: `WHERE id < 101 ORDER BY id DESC LIMIT 20`.',
          'With an index on `id`, the database jumps straight to that spot, so page 5,000 is as fast as page 1, and new rows at the top shift nothing. The price: no jumping to page 37, and no free total. Indexes are from the DBMS course.',
        ],
        blocks: [{ type: 'compare', left: { title: 'Offset', items: ['Page numbers, jump anywhere', 'Deep pages get slow', 'Drifts when rows change', 'Admin tables, small lists'] }, right: { title: 'Cursor (keyset)', items: ['Next page only', 'Same speed on every page', 'Stable when rows change', 'Feeds, logs, big APIs'] } }],
        scene: { ents: { drift: null, t1: null, phone: { state: 'hl' }, ...IDX, idx: { ...IDX.idx, state: 'hl' },
            sql: { type: 'card', pos: [-150, -88], title: 'Keyset query', icon: 'code', color: 'teal', lines: ['SELECT * FROM orders', 'WHERE id < 101     -- cursor', 'ORDER BY id DESC', 'LIMIT 20;'] },
            t2: { type: 'tag', of: 'idx', text: 'seeks straight to id 101', tone: 'good', dx: -120, dy: 26 } },
          links: IDX_LINKS,
          flows: [
            { path: SEEK, kind: 'req', label: 'after id 101', back: { kind: 'ok', label: 'next 20' }, every: 8 },
            { path: SEEK, kind: 'req', label: 'after id 81', back: { kind: 'ok', label: 'next 20' }, delay: 4, every: 8 }] },
      },
      {
        short: 'Response shape', kind: 'how', title: 'What a page response looks like',
        body: [
          'Return the items plus how to get the next page: a **next cursor** or a full **next link**, and a flag like `has_more`. An empty next cursor means the end. GitHub puts the links in a `Link` header instead.',
          'Keep the cursor **opaque**: encode the last position, so clients pass it back without reading it. Skip the total count on big lists; counting millions of rows on every request is expensive.',
        ],
        blocks: [{ type: 'code', lang: 'python', caption: 'FastAPI: a limit above 100 is rejected with 422.', lines: [
          '@app.get("/orders")',
          'async def list_orders(',
          '    limit: Annotated[int, Query(',
          '        ge=1, le=100)] = 20,',
          '    cursor: str | None = None,',
          '):',
          '    return await page(cursor, limit)'] }],
        scene: { ents: { sql: null, t2: null,
            res: { type: 'card', pos: [-150, -88], title: 'GET /orders?limit=20', icon: 'code', color: 'green', lines: ['{ "data": [ …20 orders… ],', '  "next_cursor": "b3JkZXI6MTAx",', '  "has_more": true }', '(b3JkZXI6MTAx = "order:101")'] } },
          flows: [
            { path: SEEK, kind: 'req', label: 'limit=20', back: { kind: 'res', label: 'page + cursor' }, every: 9 },
            { path: SEEK, kind: 'token', label: 'cursor=b3Jk…', back: { kind: 'res', label: 'next page' }, delay: 4.5, every: 9 }] },
      },
      {
        short: 'Filter and sort', kind: 'how', title: 'Filtering, sorting and guardrails',
        body: [
          'Filters and sort order are query parameters too: `?status=paid&city=pune&sort=-created_at`. A minus sign means descending. They combine with the cursor, which must follow the same sort.',
          'Add guardrails. Allow only a fixed list of filter and sort fields and reject the rest; never paste user input into SQL. Cap the page size. Index the columns you filter and sort on. Full-text search with typos belongs in a search engine like Elasticsearch.',
        ],
        blocks: [{ type: 'code', lang: 'python', caption: 'Any other sort value gets a 422 before your code runs.', lines: [
          'Sort = Literal["created_at",',
          '               "-created_at"]',
          '',
          '@app.get("/orders")',
          'async def list_orders(',
          '    status: Status | None = None,',
          '    sort: Sort = "-created_at",',
          '): ...'] }],
        scene: { ents: { res: null, idx: null,
            gate: { type: 'box', pos: [150, 95], size: [26, 60, 40], color: 'purple', icon: 'filter', label: 'Allow-list' },
            q: { type: 'card', pos: [-150, -88], title: 'Filter + sort + page', icon: 'filter', color: 'purple', lines: ['GET /orders', '  ?status=paid&city=pune', '  &sort=-created_at', '  &limit=20'] } },
          links: { g1: { from: 'api', to: 'gate' }, g2: { from: 'gate', to: 'db' } },
          flows: [
            { path: ['phone', 'api', 'gate', 'db'], kind: 'req', label: 'status=paid', back: { kind: 'ok', label: 'paid orders' }, every: 10 },
            { path: ['laptop', 'api', 'gate'], kind: 'req', label: 'sort=password', back: { kind: 'fail', label: '422' }, delay: 3.5, every: 10 },
            { path: ['laptop', 'api'], kind: 'req', label: 'limit=5000', back: { kind: 'fail', label: '422' }, delay: 7, every: 10 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['Pagination is on half of the interview lists. Name both methods, say why offset gets slow, and show the cursor query.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'Pagination returns a large collection in small pages. Offset pagination skips a number of rows; cursor, or keyset, pagination continues after the last item the client saw.' },
          { type: 'say', title: '30-second answer', text: 'List endpoints never return everything: they return a page, with a default and a maximum size. Offset pagination, limit and offset, is simple and allows page numbers, but deep pages are slow because the database still reads the skipped rows, and pages drift when rows are added. Cursor pagination sends an opaque token for the last item, and the query seeks past it on an index, so every page is equally fast and stable. I return the items with a next cursor or has_more, take filters and sort as query parameters, allow-list the fields, and index them.' },
          { type: 'qa', items: [
            { q: 'Offset vs cursor pagination?', a: 'Offset: simple, page numbers, but slow deep pages and drift. Cursor: fast and stable at any depth, but next-page only and no free total.' },
            { q: 'Why is OFFSET slow?', a: 'The database still reads and sorts every skipped row before returning the page.' },
            { q: 'How do you design filtering and sorting?', a: 'Query parameters (?status=paid&sort=-created_at), an allow-list of fields, a capped limit, and indexes on those columns.' }] },
        ],
        scene: { ents: { q: null, gate: null, ...IDX, laptop: { state: 'dim' } },
          links: IDX_LINKS,
          flows: [
            { path: ['laptop', 'api', 'db'], kind: 'fail', label: 'OFFSET 100000', speed: 110, every: 9 },
            { path: SEEK, kind: 'ok', label: 'cursor', back: { kind: 'ok', label: '20 rows' }, delay: 1.5, every: 9 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['Return a page, remember where the client stopped, and let it narrow the list safely.'],
        blocks: [{ type: 'checklist', items: [
          'Never return everything: a page with a default and a maximum size.',
          'Offset (limit + offset) needs ORDER BY with a unique order; fine for small lists with page numbers.',
          'OFFSET reads every skipped row and drifts when rows change.',
          'Cursor: WHERE id < last ORDER BY id LIMIT n on an index; fast and stable, next-page only.',
          'Return data + next cursor or has_more; filters and sort as query params, allow-listed and indexed.'] }],
        scene: { ents: { idx: { state: 'good' }, db: { state: 'good' } },
          flows: [{ path: SEEK, kind: 'req', label: 'next page', back: { kind: 'ok', label: '20 rows' }, every: 6 }] },
      },
    ],
  });
})();
