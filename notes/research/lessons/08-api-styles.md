# Lesson 08 `api-styles`: REST vs GraphQL vs gRPC vs SOAP (research note)

Base: R1 (`notes/research/R1-web-api.md`) lesson L8 and ranked rows #5 (REST vs SOAP, 10 of 18 lists), #19 (REST vs GraphQL, 6), #30 (gRPC vs REST, 4), #1 (REST basics).
Fresh sources opened on 2026-12-30 to confirm wordings, verify facts and collect where each style is used.

## 1. Sources opened (fresh)

Interview lists (in R1's base):

| # | Source | URL | What it gave |
|---|---|---|---|
| Q1 | roadmap.sh REST (S2) | https://roadmap.sh/questions/rest-api | Q30 "How does REST compare to GraphQL and gRPC?" (REST over/under-fetching; GraphQL exact fields in one query; gRPC binary, HTTP/2, streaming, microservices); Q31 "REST vs SOAP" (SOAP rigid, XML, WSDL, built-in error handling and security, heavier) |
| Q2 | DataCamp REST (S3) | https://www.datacamp.com/blog/rest-api-interview-questions | Q2 REST vs SOAP ("REST is an architectural style; SOAP is a protocol"; SOAP XML only, HTTP/SMTP, not cacheable; WSDL, WS-Security); Q32 "When would you choose gRPC over REST?" (internal microservices, streaming, bandwidth-limited mobile, polyglot; REST for public APIs, browsers, CRUD); Q56 "When would you NOT use REST?"; FAQ: SOAP still asked for banks, healthcare, government |
| Q3 | Turing REST (S7) | https://www.turing.com/interview-questions/rest-api | "What is the difference between SOAP and REST?" (asked twice), "RESTful web services vs GraphQL", "RESTful API vs SOAP API" (SOAP formal protocol, XML, built-in error handling and security) |
| Q4 | Simplilearn REST (S8) | https://www.simplilearn.com/rest-api-interview-questions-answers-article | "How do you choose between REST and GraphQL?" (REST: clear resources, caching, simple integration; GraphQL: flexible selection across related resources, needs query complexity controls) |
| Q5 | Unstop backend (S10) | https://unstop.com/blog/backend-interview-questions | Q4 REST vs SOAP (SOAP for enterprise, financial, legacy); Q43 GraphQL vs REST (single endpoint vs many; over/under-fetching); Q57 gRPC vs REST (HTTP/2, Protocol Buffers, faster, microservices) |
| Q6 | Internshala REST (S4) | https://internshala.com/blog/rest-api-interview-questions-and-answers/ | No SOAP/GraphQL/gRPC question (confirms R1 did not count S4 for these rows) |

Official docs and practical guides:

| # | Source | URL |
|---|---|---|
| D1 | GraphQL: Learn | https://graphql.org/learn/ |
| D2 | GraphQL: Serving over HTTP | https://graphql.org/learn/serving-over-http/ |
| D3 | GraphQL: Performance | https://graphql.org/learn/performance/ |
| D4 | gRPC: Introduction | https://grpc.io/docs/what-is-grpc/introduction/ |
| D5 | gRPC: Core concepts | https://grpc.io/docs/what-is-grpc/core-concepts/ |
| D6 | gRPC: FAQ | https://grpc.io/docs/what-is-grpc/faq/ |
| D7 | Protocol Buffers: Overview | https://protobuf.dev/overview/ |
| D8 | W3C SOAP 1.2 Part 1: Messaging Framework | https://www.w3.org/TR/soap12-part1/ |
| D9 | W3C WSDL 2.0 | https://www.w3.org/TR/wsdl20/ |
| D10 | techinterview.org: Choosing REST, gRPC or GraphQL in a system design interview (R1 S21) | https://www.techinterview.org/post/3233476810/choosing-rest-grpc-graphql-system-design-interview/ |

## 2. Ranked questions

| Rank | Question | R1 count | Fresh check | Tag |
|---|---|---|---|---|
| 1 | What is the difference between REST and SOAP? | 10 (S2,S3,S5,S6,S7,S9,S10,S12,S14,S18) | 4 (Q1,Q2,Q3,Q5) | must |
| 2 | What is GraphQL / REST vs GraphQL / how to choose | 6 (S2,S7,S8,S9,S10,S14) | 4 (Q1,Q3,Q4,Q5) | imp |
| 3 | When would you choose gRPC over REST? | 4 (S2,S3,S9,S10) | 3 (Q1,Q2,Q5) | imp |
| 4 | Over-fetching and under-fetching | inside #2 | 2 (Q1,Q5) | imp |
| 5 | When would you NOT use REST? | 1 (S3) | 1 (Q2) | aware |
| 6 | Scenario questions (slow 3G app, internal service traffic, GraphQL query hammering the DB, public API spike) | — | D10 | new |

## 3. Facts (each with its source)

GraphQL
1. A GraphQL server operates on a single URL, usually `/graphql`; it must handle POST for queries and mutations and may accept GET for queries only (D2).
2. Clients request exactly the data they need; a typed schema defines the shape; resolvers produce each field (D1).
3. Responses are JSON with `data`, `errors`, `extensions`; a response with non-null `data` gets 2xx even with errors, since HTTP has no "partial success" code (D2).
4. N+1: one request for a list leads to N more requests for each item's fields; solved by batching with a tool like DataLoader (D3).
5. Caching: POST requests are not cached by HTTP by default; GET for queries enables CDN caching but URLs have size limits; persisted queries send a hash instead of the full query (D3). Free HTTP caching "evaporates" with one POST endpoint (D10).
6. Demand control: paginate list fields, limit depth and breadth, analyse query complexity, rate-limit (D3).

gRPC and Protocol Buffers
7. gRPC lets a client call a method on a server on another machine as if local; services are defined in `.proto` files (`rpc SayHello (HelloRequest) returns (HelloReply)`); `protoc` generates client stubs and server code; Protocol Buffers are the default IDL and message format (D4).
8. Four method types: unary, server streaming, client streaming, bidirectional streaming; clients can set deadlines (`DEADLINE_EXCEEDED`) (D5).
9. gRPC follows HTTP semantics over HTTP/2 with full-duplex streaming; gRPC-Web is the browser option (D6). "gRPC doesn't run natively in a browser" (D10).
10. Protocol Buffers: a language-neutral, platform-neutral mechanism for serializing structured data, "like JSON, except it's smaller and faster"; binary; fields have numbers that must not be reused; you need the `.proto` file to read the data (not self-describing) (D7).

SOAP
11. SOAP 1.2: "a lightweight protocol intended for exchanging structured information" using XML; a message is an Envelope with an optional Header and a required Body; errors are a Fault in the Body; can be carried over several underlying protocols (HTTP binding, others) (D8).
12. WSDL: an XML format describing web services: interface (operations), binding (transport and wire format), endpoint (network address), service (D9).
13. "REST is an architectural style; SOAP is a protocol." SOAP: XML only, HTTP or SMTP, not cacheable, formal contracts (WSDL), message-level security (WS-Security); still met in banks, healthcare, government (Q2). SOAP suits enterprise, financial and legacy systems (Q5).

Choosing
14. REST: public APIs and cacheable reads; anyone can call it with ordinary tools (D10, Q2). GraphQL: varied clients needing different slices of the same data (D10, Q4). gRPC: internal service-to-service with performance and typed contracts, streaming, polyglot (D10, Q2). Common real architecture: GraphQL at the edge for apps, gRPC between internal services, REST for webhooks and third parties (D10).

## 4. Practical notes

- In Python: GraphQL with Strawberry or Graphene on FastAPI; gRPC with `grpcio` + `grpcio-tools` generating stubs from `.proto`; SOAP clients with `zeep` from a WSDL (names only, no deep dive).
- A mobile "backend for frontend" often fronts many services; GraphQL is one way to give each screen exactly its data.
- Money fields in protobuf: integer minor units (`int64 amount_paise`) avoid floating point (standard practice).

## 5. Skip / one line

- GraphQL subscriptions, fragments, federation; protobuf syntax details (`oneof`, editions); gRPC load balancing and interceptors; WS-* specs beyond WS-Security; XML-RPC and JSON-RPC: skip or one line.
- Performance multipliers ("5-10x") from blog posts: not verified, do not state numbers.
