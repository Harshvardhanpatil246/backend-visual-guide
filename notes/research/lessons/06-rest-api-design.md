# Lesson 06 `rest-api-design`: Designing REST Endpoints and Versioning (research note)

Base: R1 (`notes/research/R1-web-api.md`) lesson L6 and its ranked-table rows #3, #9, #16, #23, #25, #39, #40 (n = 18 lists).
This note adds fresh sources opened on 2026-12-30 to confirm the wordings, verify facts and collect real-project practice.

## 1. Sources opened (fresh)

Interview lists (re-opened, all in R1's counting base):

| # | Source | URL | What it gave |
|---|---|---|---|
| Q1 | roadmap.sh REST API questions (R1 S2) | https://roadmap.sh/questions/rest-api | Q9 path vs query; Q21 versioning (recommends `/api/v1/...`); Q22 backward compatibility; Q37 Swagger vs OpenAPI |
| Q2 | DataCamp REST API interview questions (S3) | https://www.datacamp.com/blog/rest-api-interview-questions | Q10 URI best practices (nouns, lowercase-hyphen, plural, no deep nesting); Q13 query vs path; Q20 three versioning strategies with pros/cons; Q48 v1→v2 migration (run side by side, Sunset header); Q54 communicate breaking changes; Q55 docs (OpenAPI = machine-readable contract); Q46 design a hotel-booking API |
| Q3 | Internshala REST (S4) | https://internshala.com/blog/rest-api-interview-questions-and-answers/ | "new version breaks existing apps, how to prevent" (versioning); meaningful URLs; path variable vs request param; why documentation matters |
| Q4 | Turing REST (S7) | https://www.turing.com/interview-questions/rest-api | versioning (URI / media type / custom header), URI vs header versioning, backward compatibility, path vs query, URI vs URL, Swagger vs OpenAPI, doc tools, "How do you design a RESTful API?" |
| Q5 | Simplilearn REST (S8) | https://www.simplilearn.com/rest-api-interview-questions-answers-article | what is API versioning; backward compatibility; resource naming (lowercase plural nouns, hyphens, no verbs); nested resources (nest only when the child belongs to the parent, filters instead of deep chains); query params; docs; OpenAPI contracts |
| Q6 | Adaface REST (S9) | https://www.adaface.com/blog/rest-api-interview-questions/ | versioning + trade-offs; backward compatibility; naming endpoints; URI templating; URI vs URL; many "design an endpoint / API for X" scenarios |
| Q7 | Educative REST (S5) | https://www.educative.io/blog/rest-api-interview-questions | versioning (URL, header, query); design best practices and mistakes; document with OpenAPI/Swagger |
| Q8 | Aced.io REST (S6) | https://www.aced.io/blog/top-rest-api-interview-questions/ | URI best practices (plural nouns, lowercase, hyphens, no verbs, no file extensions, slashes for hierarchy); URI vs URL |

Official docs and practical guides:

| # | Source | URL |
|---|---|---|
| D1 | FastAPI: Bigger Applications (APIRouter, prefix, include_router) | https://fastapi.tiangolo.com/tutorial/bigger-applications/ |
| D2 | FastAPI: Metadata and Docs URLs | https://fastapi.tiangolo.com/tutorial/metadata/ |
| D3 | FastAPI: Path Operation Configuration (`deprecated=True`, tags) | https://fastapi.tiangolo.com/tutorial/path-operation-configuration/ |
| D4 | FastAPI: Query Parameters | https://fastapi.tiangolo.com/tutorial/query-params/ |
| D5 | FastAPI reference: `FastAPI` class (openapi_version 3.1.0, default URLs) | https://fastapi.tiangolo.com/reference/fastapi/ |
| D6 | Swagger docs: About OpenAPI (spec vs Swagger tools) | https://swagger.io/docs/specification/v3_0/about/ |
| D7 | Microsoft Azure REST API Guidelines | https://github.com/microsoft/api-guidelines/blob/vNext/azure/Guidelines.md |
| D8 | Google AIP-185 API Versioning | https://google.aip.dev/185 |
| D9 | Google AIP-122 Resource names | https://google.aip.dev/122 |
| D10 | Google AIP-180 Backwards compatibility | https://google.aip.dev/180 |
| D11 | RFC 8594 The Sunset HTTP Header Field | https://www.rfc-editor.org/rfc/rfc8594.html |
| D12 | RFC 9745 The Deprecation HTTP Response Header Field | https://www.rfc-editor.org/rfc/rfc9745.html |
| D13 | Stripe API: Versioning | https://docs.stripe.com/api/versioning |
| D14 | Stripe API: Cancel a PaymentIntent (`POST /v1/payment_intents/{id}/cancel`) | https://docs.stripe.com/api/payment_intents/cancel |

## 2. Ranked questions (R1 counts, n = 18; fresh re-check of 8 lists in brackets)

| Rank | Question | R1 count | Fresh check (of Q1–Q8) | Tag |
|---|---|---|---|---|
| 1 | How do you version a REST API? Strategies and trade-offs | 11 (S1,S2,S3,S4,S5,S7,S8,S9,S14,S16,S18) | 7 (Q1–Q7) | must |
| 2 | API documentation; OpenAPI/Swagger | 10 (S2,S3,S4,S5,S7,S8,S9,S14,S15,S16) | 6 (Q2,Q3,Q4,Q5,Q6,Q7) | must |
| 3 | Backward compatibility / breaking changes / migrating v1→v2 | (part of #1) | 5 (Q1,Q2,Q4,Q5,Q6) | must |
| 4 | URI naming best practices (nouns, plural, lowercase, hyphens, nesting) | 7 (S2,S3,S4,S6,S7,S8,S9) | 6 (Q2,Q3,Q4,Q5,Q6,Q8) | imp |
| 5 | Path parameter vs query parameter | 6 (S2,S3,S4,S7,S8,S16) | 5 (Q1,Q2,Q3,Q4,Q5) | imp |
| 6 | "Design a REST API for X" | 6 (S3,S8,S9,S12,S14,S15) | 5 (Q2,Q4,Q5,Q6,Q7) | imp |
| 7 | Nested resources: how deep? | (part of #4) | 3 (Q2,Q5,Q8) | imp |
| 8 | Swagger vs OpenAPI | 2 (S2,S7) | 2 (Q1,Q4) | aware |
| 9 | URI vs URL | 2 (S7,S9) | 3 (Q4,Q6,Q8) | aware |

## 3. Facts (each with its source)

Naming
1. Collections are **plural nouns**; no verbs in paths; lowercase; hyphens between words; no file extensions; `/` for hierarchy. (Q2 Q10, Q5, Q8; D7 "DO use kebab-casing (preferred) or camel-casing for URL path segments"; D9 collection IDs "must be the plural form of the noun".) Google uses camelCase segments; Microsoft prefers kebab-case. Teach: lowercase, kebab-case (most common), consistent.
2. Nest only when the child clearly belongs to the parent; prefer filters over deep chains. (Q5; Q2 "avoid deep nesting by flattening paths or using query filters".) Google's hierarchy example: `publishers/{publisher}/books/{book}` (D9).
3. For an action that is not plain CRUD, real APIs use a verb sub-resource: Stripe `POST /v1/payment_intents/{id}/cancel` (D14). Microsoft uses an `:action` suffix (D7). Teach as the one allowed exception.

Path vs query
4. Path parameter = identifies the resource; query parameter = filter, sort, paginate, shape. (Q1 Q9, Q2 Q13, Q3, Q5.)
5. FastAPI: function parameters that are not in the path are query parameters; they can have defaults (`skip: int = 0, limit: int = 10`). (D4)

Compatibility and versioning
6. Non-breaking: adding endpoints/methods, adding new optional fields; new fields must default to the old behaviour; the server must keep sending fields it sent before. (D10; Q1 Q22 "add new fields as optional instead of removing existing ones".)
7. Breaking: removing or renaming a field (rename = remove + add), changing a field's type, adding a required request field, changing defaults or visible behaviour. (D10; D7.)
8. Three strategies (Q2 Q20): URI versioning (most common, explicit), header versioning (clean URLs, harder to test in a browser), query versioning (easy, clutters URLs). Turing adds media-type versioning (`Accept`). roadmap.sh recommends URI versioning as simple and widely used (Q1 Q21).
9. Real systems: Google puts the **major** version first in the path (`/v1/`) and never exposes minor/patch numbers; new features land in place (D8). Azure uses a required `api-version` query parameter with `YYYY-MM-DD` dates and no version in the path (D7). Stripe uses dated versions (current `2026-12-16.endive`), requests can override with the `Stripe-Version` header, default = the account's version; monthly releases have no breaking changes, breaking ones come in twice-yearly major releases (D13).
10. Migration: run v2 alongside v1, move clients gradually, announce early, give a migration guide, track who still calls v1, then retire v1. (Q2 Q48, Q54.)

Deprecation signals
11. FastAPI: `deprecated=True` on a path operation marks it deprecated in the interactive docs without removing it (D3).
12. `Deprecation` response header, RFC 9745, Standards Track, March 2025: value is a structured date, e.g. `Deprecation: @1688169599`; deprecation does not change behaviour (D12).
13. `Sunset` response header, RFC 8594 (Informational, May 2019): HTTP-date when the resource is expected to stop responding, e.g. `Sunset: Sat, 31 Dec 2018 23:59:59 GMT`; Sunset must not be earlier than Deprecation (D11, D12).

Routers in FastAPI
14. `APIRouter(prefix="/items", tags=["items"])`; `app.include_router(router, prefix="/admin", tags=[...])`; prefix must not end with `/` (D1).

Documentation
15. OpenAPI = an API description format for REST APIs (formerly the Swagger Specification), written in YAML or JSON; describes endpoints, operations, parameters, inputs/outputs, auth, metadata (D6).
16. Swagger = open-source tools around OpenAPI: Swagger Editor, Swagger UI (interactive docs), Swagger Codegen (server stubs, client libraries) (D6; Q1 Q37).
17. FastAPI serves the schema at `/openapi.json`, Swagger UI at `/docs`, ReDoc at `/redoc` (change with `openapi_url`, `docs_url`, `redoc_url`; `None` disables) and generates OpenAPI 3.1.0 (D2, D5).

URI vs URL (one line)
18. A URI identifies a resource; a URL is a URI that also says where/how to locate it; in practice used interchangeably (Q6, Q8).

## 4. Practical notes (how real projects do it)

- FastAPI project layout: one `APIRouter` per resource (`routers/orders.py`, `routers/users.py`), included under a version prefix: `api_v1 = APIRouter(prefix="/v1")`, then `app.include_router(api_v1)`. Old routes get `deprecated=True`.
- Mobile apps cannot be force-updated, so old versions call the API for months: never rename or remove a field inside a version; add new fields instead.
- Before retiring v1: log/metric the share of traffic per version, send `Deprecation` + `Sunset` headers, email API consumers, publish a changelog.
- Design-an-API answer frame (Q2 Q46, Q6): list the nouns → map actions to methods → URLs (plural nouns, one nesting level) → path vs query params → status codes and errors → version + document (OpenAPI).

## 5. Skip / one line

- Design-first vs code-first OpenAPI, RAML / API Blueprint, Pact consumer-driven contracts, gateway-level versioning in microservices (Q2 Q50): too deep for this lesson; skip.
- Pagination and filtering details: lesson 7. Error format: lesson 3. Idempotency keys: lesson 2. Rate limits: lesson 26.
- URI templating, resource expansion, partial responses (`fields=`): skip (rare).
- Google `:customMethod` syntax and Azure date-version details: mention only as "real systems differ".
