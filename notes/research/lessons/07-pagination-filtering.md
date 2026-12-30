# Lesson 07 `pagination-filtering`: Pagination, Filtering and Sorting (research note)

Base: R1 (`notes/research/R1-web-api.md`) lesson L7 and ranked rows #11 (pagination, offset vs cursor: 9 of 18 lists) and #13 (filtering, sorting, search: 8 of 18).
Fresh sources opened on 2026-12-30 to confirm wordings, verify facts and collect real-project practice.

## 1. Sources opened (fresh)

Interview lists (all in R1's counting base):

| # | Source | URL | What it gave |
|---|---|---|---|
| Q1 | roadmap.sh REST API questions (S2) | https://roadmap.sh/questions/rest-api | Q27 "How does pagination work in REST APIs?" (page+limit, offset+limit, cursor with a next token); Q9 query params for filtering/sorting/paging |
| Q2 | DataCamp REST (S3) | https://www.datacamp.com/blog/rest-api-interview-questions | Q19 "How do you implement pagination?" (offset simple but slow on large data; cursor scales and avoids page drift; Stripe, GitHub, Slack use cursors); Q28 "How do you design filtering and sorting?" (`price[gte]`, `sort=-created_at,name`); Q49 search API (Elasticsearch for full text) |
| Q3 | Educative REST (S5) | https://www.educative.io/blog/rest-api-interview-questions | Q15 "How do you design pagination, filtering, and sorting in REST APIs?" (limit/offset slow for large offsets; cursor stable, faster; allowed fields and operators; document defaults and max page size) |
| Q4 | Turing REST (S7) | https://www.turing.com/interview-questions/rest-api | Q16/Q17/Q44 pagination (page + size → offset + limit; metadata; Link header); Q19 search endpoint |
| Q5 | Simplilearn REST (S8) | https://www.simplilearn.com/rest-api-interview-questions-answers-article | "What is API pagination?"; "Offset vs cursor pagination: which is better?" (offset for small/admin lists, cursor for feeds, logs, high-volume APIs); "How do filtering and sorting work?" |
| Q6 | Adaface REST (S9) | https://www.adaface.com/blog/rest-api-interview-questions/ (opened for lesson 06) | search/filter questions; newsfeed design with cursor pagination |

Official docs and practical guides:

| # | Source | URL |
|---|---|---|
| D1 | PostgreSQL docs: LIMIT and OFFSET | https://www.postgresql.org/docs/current/queries-limit.html |
| D2 | Use The Index, Luke: "No Offset" (Markus Winand) | https://use-the-index-luke.com/no-offset |
| D3 | Stripe API: Pagination | https://docs.stripe.com/api/pagination |
| D4 | GitHub REST: Using pagination | https://docs.github.com/en/rest/using-the-rest-api/using-pagination-in-the-rest-api |
| D5 | Slack Web API: Pagination | https://docs.slack.dev/apis/web-api/pagination |
| D6 | Slack Engineering: Evolving API Pagination at Slack | https://slack.engineering/evolving-api-pagination-at-slack/ |
| D7 | Google AIP-158 Pagination | https://google.aip.dev/158 |
| D8 | Google AIP-160 Filtering | https://google.aip.dev/160 |
| D9 | Google AIP-132 Standard List (order_by) | https://google.aip.dev/132 |
| D10 | Microsoft Azure REST API Guidelines (paging, filter, orderby; opened for lesson 06) | https://github.com/microsoft/api-guidelines/blob/vNext/azure/Guidelines.md |
| D11 | FastAPI: Query parameters and string validations | https://fastapi.tiangolo.com/tutorial/query-params-str-validations/ |
| D12 | FastAPI: Path parameters and numeric validations (ge, le work for Query) | https://fastapi.tiangolo.com/tutorial/path-params-numeric-validations/ |

## 2. Ranked questions

| Rank | Question | R1 count | Fresh check (Q1–Q6) | Tag |
|---|---|---|---|---|
| 1 | How do you implement pagination? Offset vs cursor, which is better? | 9 (S2,S3,S5,S7,S8,S9,S14,S15,S16) | 6 (Q1–Q6) | must |
| 2 | How do you design filtering and sorting (and search)? | 8 (S3,S5,S7,S8,S9,S14,S15,S16) | 5 (Q2,Q3,Q4,Q5,Q6) | must |
| 3 | Why is OFFSET slow / page drift (duplicates, missed rows) | part of #1 | 4 (Q2,Q3,Q5; D1,D2,D6) | must |
| 4 | What metadata goes in a paged response (next link/cursor, has_more, total)? | part of #1 | 2 (Q3,Q4) | imp |
| 5 | Max page size / limits on allowed fields | part of #1/#2 | 1 (Q3) + D7, D10 | imp |

## 3. Facts (each with its source)

1. Use `ORDER BY` with a **unique** order when paging; without it, different LIMIT/OFFSET values give inconsistent subsets (D1).
2. "The rows skipped by an OFFSET clause still have to be computed inside the server; therefore a large OFFSET might be inefficient." (D1) The database must still fetch and sort the skipped rows (D2). Deep pages get slower (D6).
3. With inserts between page fetches, offset paging returns **duplicates** (D2) or skips/duplicates items (D6); Azure guidelines tell services to document that items may be skipped or duplicated across pages unless a snapshot is used (D10). DataCamp calls it "page drift" (Q2).
4. Keyset / seek method: filter for rows after the last one seen, e.g. `WHERE id < :last_id ORDER BY id DESC FETCH FIRST 10 ROWS ONLY`; needs a definite sort order (D2). Drawback: cannot jump to an arbitrary page (D2, D6), no total number of pages (D6).
5. Slack's cursor is a pointer to an item (a unique sequential column), Base64-encoded and treated as opaque, e.g. `dXNlcjpXMDdRQ1JQQTQ=` = `user:W07QCRPA4`; they fetch one extra row to detect the last page (D6).
6. Google: page tokens must be opaque, URL-safe, not user-parseable ("Base-64 encoding an otherwise-transparent page token is not a sufficient obfuscation mechanism"); `next_page_token` empty = end; `page_size` optional, the API picks a default and coerces values above the maximum down; `total_size` optional and may be an estimate (D7).
7. Stripe: cursor-based `limit` (1–100, default 10), `starting_after` / `ending_before` (object IDs); response `{object: "list", data, has_more, url}` (D3).
8. GitHub: `Link` header with `rel="next"`, `prev`, `first`, `last`; `per_page` max 100 for most endpoints; endpoints use `page`, `before`/`after` or `since` (D4).
9. Slack: `cursor` + `limit`; `response_metadata.next_cursor`; empty/null = no more results; recommended 100–200 per page, max 1000 (D5).
10. Azure: `top`, `skip`, `maxpagesize`; return a `nextLink` (absolute URL), omit it on the last page; return an error if the client sends an unsupported parameter (D10).
11. Filtering and sorting go in query parameters: `?status=active&created_after=…&sort=-created_at,name` (Q3); minus prefix = descending (Q2); define allowed fields and operators, document defaults and the max page size (Q3). Google: filtering on a field that does not exist should return an error (D8); `order_by` is a comma-separated list, `desc` suffix, ascending by default (D9).
12. Full-text, fuzzy search with facets: a search engine such as Elasticsearch, because relational databases struggle with fuzzy matching (Q2 Q49).
13. FastAPI: `Annotated[int, Query(ge=1, le=100)]` validates numbers on query params (D12); failed validation returns 422 (lesson 4).
14. Offset fits small datasets and admin lists with page numbers; cursor fits feeds, logs, high-volume APIs (Q5).

## 4. Practical notes (real projects)

- FastAPI list endpoint: `limit: Annotated[int, Query(ge=1, le=100)] = 20`, `cursor: str | None = None`; decode the cursor to the last `(created_at, id)`; query `WHERE (created_at, id) < (:ts, :id) ORDER BY created_at DESC, id DESC LIMIT :limit + 1`; if `limit + 1` rows come back there is a next page (Slack's extra-row trick, D6).
- Sort key must be unique: sort by time plus `id` as a tie-breaker (D1's "unique order").
- The keyset `WHERE` + `ORDER BY` needs an index on those columns to be fast; indexes are covered in the DBMS course (one line).
- Map allowed `sort` values to fixed SQL (`{"created_at": ..., "-created_at": ...}`); never paste user input into `ORDER BY` (SQL injection: lesson 14).
- Totals: skip `total` on big lists or return an estimate (D7); a `COUNT(*)` on every request costs a second full query.
- Infinite scroll in mobile apps = cursor; admin tables with page numbers = offset.

## 5. Skip / one line

- Snapshot/consistent paging, `ending_before` backward paging, GraphQL connections (Relay): skip.
- Google's full filter grammar (AIP-160), OData `$filter`: skip; show simple `field=value` and `sort=-field`.
- Elasticsearch internals, facets: one line only.
- Query-param naming styles (`page[size]`, `price[gte]`): one example at most.
