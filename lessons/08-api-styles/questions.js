/* Question bank: Lesson 8. "verified" = the question appears on the interview lists named in src (counted in notes/research/R1-web-api.md, re-checked in notes/research/lessons/08-api-styles.md). */
BK.bank('api-styles', {
  intro: 'Ranked from 18 backend and REST interview lists (roadmap.sh, DataCamp, Educative, Aced.io, Turing, Simplilearn, Adaface, Unstop, HubSpot, GUVI and others), re-checked on 2026-12-30. REST vs SOAP is on 10 lists, REST vs GraphQL on 6, gRPC vs REST on 4.',
  sections: [
    { title: 'A. Most asked', note: 'Seen on real interview lists. Learn these answers well.', qs: [
      { type: 'w', tag: 'verified', pri: 'must', step: 5, src: 'roadmap.sh REST; DataCamp REST; Educative; Aced.io; Turing; Adaface; Unstop; HubSpot; GUVI; Back-End-Developer-Interview-Questions (10 of 18 lists)',
        q: 'What is the difference between REST and SOAP?', a: 'REST is an architectural style: resources at URLs, standard HTTP methods, usually JSON, light and cacheable with plain HTTP. SOAP is a protocol: every message is an XML envelope (header, body, fault), described by a WSDL contract, carried over HTTP or other transports, not cacheable, with message-level security (WS-Security). SOAP survives in banks, insurance and government systems.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 3, src: 'roadmap.sh REST; Turing; Simplilearn; Adaface; Unstop; GUVI (6 of 18 lists)',
        q: 'What is GraphQL, and how do you choose between REST and GraphQL?', a: 'GraphQL is a query language for APIs: one endpoint (usually `POST /graphql`) over a typed schema, where the client lists the exact fields it wants, across related data, in one round trip. Choose REST when resources are clear, caching matters and integration must be simple; choose GraphQL when many clients need different slices of nested data. GraphQL needs N+1 batching and query cost limits, and HTTP caching is harder.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 4, src: 'roadmap.sh REST; DataCamp REST; Adaface; Unstop (4 of 18 lists)',
        q: 'When would you choose gRPC over REST?', a: 'For internal service-to-service calls with heavy traffic, streaming, or services written in different languages. gRPC uses a `.proto` contract, generated client and server code, and compact binary Protocol Buffers over HTTP/2. Keep REST for public APIs, browsers (gRPC needs a proxy such as gRPC-Web) and simple CRUD.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 2, src: 'roadmap.sh REST; Unstop (within the REST vs GraphQL row)',
        q: 'What are over-fetching and under-fetching?', a: 'Over-fetching: a fixed REST response returns fields the client does not need. Under-fetching: one endpoint does not return enough, so the client makes several calls for one screen. Both waste time on slow networks; GraphQL addresses them by letting the client choose fields.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 6, src: 'DataCamp REST (1 of 18 lists)',
        q: 'When would you NOT use REST?', a: 'When clients need complex nested data with different shapes per screen (GraphQL), high-performance or streaming internal calls (gRPC), two-way real-time messages (WebSockets, lesson 9), or a partner demands a SOAP contract.' },
    ]},
    { title: 'B. Concepts', qs: [
      { type: 'w', tag: 'core', step: 3, q: 'What is the N+1 problem in GraphQL and how do you fix it?', a: 'A list field resolves with one query, then each item\'s nested field triggers its own query: 1 + N database calls. Fix it by batching the per-item loads into one query per request with a DataLoader.' },
      { type: 'w', tag: 'core', step: 3, q: 'Why is GraphQL harder to cache than REST?', a: 'Most GraphQL requests are POSTs to one URL, which HTTP caches and CDNs do not cache by default. Options: allow GET for queries, use persisted queries (send a hash), and cache on the client by object.' },
      { type: 'w', tag: 'core', step: 4, q: 'What are Protocol Buffers?', a: 'A language-neutral way to serialize structured data: you define messages in a `.proto` file with numbered fields, and generated code writes and reads a compact binary format, smaller and faster than JSON. The data is not self-describing; both sides need the `.proto`.' },
      { type: 'w', tag: 'core', step: 4, q: 'What are the four kinds of gRPC calls?', a: 'Unary (one request, one response), server streaming (one request, a stream back), client streaming (a stream in, one response) and bidirectional streaming (both sides stream). Each call can carry a deadline.' },
      { type: 'w', tag: 'core', step: 5, q: 'What is a WSDL?', a: 'An XML document that describes a SOAP web service: its operations (interface), how messages are sent (binding) and where (endpoint). Tools read it to generate client code.' },
      { type: 'w', tag: 'core', step: 3, q: 'What does GraphQL return when part of a query fails?', a: 'Usually HTTP 200 with a JSON body containing both `data` (what succeeded) and an `errors` list, because HTTP has no "partial success" status. Clients must check `errors`, not only the status code.' },
    ]},
    { title: 'C. Scenarios', qs: [
      { type: 'w', tag: 'new', step: 3, q: 'A mobile app is slow on 3G because each screen makes six REST calls. What could you change?', a: 'Give the app one request per screen: a GraphQL endpoint, or a backend-for-frontend REST endpoint that returns exactly that screen\'s data. Either removes round trips and unused fields.' },
      { type: 'w', tag: 'new', step: 4, q: 'Two internal services call each other a million times a minute. What would carry that traffic?', a: 'gRPC: a typed `.proto` contract, generated clients, compact binary messages over long-lived HTTP/2 connections, and deadlines on every call.' },
      { type: 'w', tag: 'new', step: 3, q: 'After launching GraphQL, one query is hammering the database. What happened and how do you fix it?', a: 'Probably N+1 resolvers or a very deep or wide query. Batch loads with DataLoader, paginate list fields, and enforce depth and complexity limits (plus rate limits).' },
      { type: 'w', tag: 'new', step: 6, q: 'Your public API must survive a sudden traffic spike from a popular link. Which API style helps, and why?', a: 'REST with cacheable GET responses: a CDN and browser caches can answer repeated reads without reaching your servers.' },
      { type: 'w', tag: 'new', step: 5, q: 'A bank partner gives you a WSDL for its payment service. How do you integrate it into your FastAPI backend?', a: 'Generate a SOAP client from the WSDL (for example with the zeep library), wrap it in one payment adapter service, and keep the rest of your system on your own REST or gRPC APIs.' },
    ]},
    { title: 'D. MCQ and true/false', qs: [
      { type: 'mcq', tag: 'mcq', step: 4, q: 'gRPC\'s default message format is:', opts: ['JSON', 'XML', 'Protocol Buffers', 'YAML'], ans: 2, a: 'Protocol Buffers are both the interface definition language and the message format by default.' },
      { type: 'mcq', tag: 'mcq', step: 3, q: 'A GraphQL API usually exposes:', opts: ['one URL per resource', 'a single endpoint such as /graphql', 'one URL per field', 'a WSDL'], ans: 1, a: 'All queries and mutations go to one endpoint, usually `/graphql`.' },
      { type: 'mcq', tag: 'mcq', step: 5, q: 'A SOAP message is:', opts: ['a JSON object', 'an XML envelope with header and body', 'a binary Protobuf', 'a URL'], ans: 1, a: 'Envelope, optional Header, required Body; errors are a Fault inside the Body.' },
      { type: 'tf', tag: 'new', step: 3, q: 'GraphQL responses are cached by CDNs as easily as REST GET responses.', ans: false, a: 'Most GraphQL calls are POSTs to one URL, which HTTP caches skip by default.' },
      { type: 'tf', tag: 'new', step: 4, q: 'A browser can call a gRPC service directly, with no proxy.', ans: false, a: 'Browsers need gRPC-Web and a proxy; gRPC is mostly used between services.' },
      { type: 'tf', tag: 'new', step: 5, q: 'SOAP is an architectural style, like REST.', ans: false, a: 'SOAP is a protocol with strict rules; REST is an architectural style.' },
    ]},
  ],
});
