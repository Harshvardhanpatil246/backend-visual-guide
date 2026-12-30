/* Lesson 8: REST vs GraphQL vs gRPC vs SOAP (research: notes/research/R1-web-api.md L8 + notes/research/lessons/08-api-styles.md) */
(() => {
  // --- one real system: apps -> edge API -> internal services -> a legacy bank ---
  const BASE = {
    cpad: { type: 'pad', pos: [-300, 50], size: [120, 120, 12], label: 'Clients' },
    laptop: { type: 'laptop', on: 'cpad', pos: [-330, 22], label: 'Web', top: 'Web' },
    phone: { type: 'phone', on: 'cpad', pos: [-255, 72], label: 'Mobile app' },
    bpad: { type: 'pad', pos: [-60, 40], size: [130, 120, 12], label: 'Edge' },
    api: { type: 'server', on: 'bpad', pos: [-60, 20], label: 'API server' },
    ipad: { type: 'pad', pos: [150, -20], size: [150, 120, 12], label: 'Internal' },
    ord: { type: 'box', on: 'ipad', pos: [100, -15], size: [44, 44, 34], color: 'accent', icon: 'box', label: 'Orders' },
    pay: { type: 'box', on: 'ipad', pos: [205, -15], size: [44, 44, 34], color: 'green', icon: 'coin', label: 'Payments' },
    bank: { type: 'cloud', pos: [275, 125], w: 110, top: 'Bank', label: 'Legacy bank' },
  };
  const LINKS = {
    c1: { from: 'laptop', to: 'api' }, c2: { from: 'phone', to: 'api' },
    i1: { from: 'api', to: 'ord' }, i2: { from: 'ord', to: 'pay' }, s1: { from: 'pay', to: 'bank', dashed: true },
  };
  const CARD = (title, icon, color, lines) => ({ type: 'card', pos: [-185, -95], title, icon, color, lines });
  const DIM = { ord: { state: 'dim' }, pay: { state: 'dim' }, bank: { state: 'dim' } };

  BK.lesson({
    id: 'api-styles',
    summary: 'Four ways for programs to talk: REST, GraphQL, gRPC and SOAP. What each contract looks like, what it costs, and which one fits which client.',
    minutes: 9,
    pronounce: { GraphQL: 'Graph Q L', Protobuf: 'proto-buff', protobuf: 'proto-buff', DataLoader: 'Data Loader', WSDL: 'wiz-dull', 'WS-Security': 'W S Security' },
    goals: [
      { text: 'What the four styles share and how they differ', step: 1 },
      { text: 'Over-fetching and under-fetching in REST', step: 2 },
      { text: 'GraphQL: one endpoint, exact fields, and its costs', step: 3 },
      { text: 'gRPC: Protocol Buffers, HTTP/2 and streaming', step: 4 },
      { text: 'SOAP vs REST', step: 5 },
      { text: 'Choosing a style for a real system', step: 6 },
    ],
    steps: [
      {
        short: 'Four styles', kind: 'concept', title: 'Four ways to talk to a backend',
        body: [
          'REST, GraphQL, gRPC and SOAP all let one program call another over the network. They differ in the **contract**: how a request is named, what format the data uses, and how strict the rules are.',
          'REST uses resource URLs, GraphQL one query endpoint, gRPC typed binary calls, and SOAP XML envelopes. The right choice depends on who the client is.',
        ],
        blocks: [{ type: 'table', head: ['Style', 'Contract', 'Data'], rows: [
          ['REST', 'URLs + HTTP methods', 'JSON'],
          ['GraphQL', 'one schema, client queries', 'JSON'],
          ['gRPC', '`.proto` file, generated code', 'binary Protobuf'],
          ['SOAP', 'WSDL file', 'XML envelope']] }],
        scene: { ents: { ...BASE,
            ways: CARD('Same request, four ways', 'list', 'slate', ['REST     GET /users/7', 'GraphQL  POST /graphql { user }', 'gRPC     GetUser(UserRequest)', 'SOAP     <soap:Envelope>…']) },
          links: { ...LINKS, c1: { ...LINKS.c1, label: 'REST / GraphQL' }, i2: { ...LINKS.i2, label: 'gRPC' }, s1: { ...LINKS.s1, label: 'SOAP' } },
          flows: [
            { path: ['phone', 'api'], kind: 'req', label: 'GET /users/7', back: { kind: 'res', label: 'JSON' }, every: 9 },
            { path: ['api', 'ord', 'pay'], kind: 'event', label: 'Charge()', delay: 2.5, every: 9 },
            { path: ['pay', 'bank'], kind: 'msg', label: 'XML', back: { kind: 'msg', label: 'XML' }, delay: 5, every: 9 }] },
      },
      {
        short: 'REST limits', kind: 'problem', title: 'Over-fetching and under-fetching',
        body: [
          'Asha\'s order screen needs her name, her last three orders and each restaurant\'s name. With REST, the app calls `/users/7`, then `/users/7/orders`, then each restaurant: several round trips. That is **under-fetching**.',
          'Each response also carries fields the screen never shows, like addresses and timestamps. That is **over-fetching**. On a slow mobile network, both cost time and battery.',
        ],
        blocks: [{ type: 'callout', tone: 'insight', text: 'REST is still the default for public APIs: simple, cacheable with plain HTTP, and every tool understands it. The other styles exist for the cases where it is not enough.' }],
        scene: { ents: { ways: null, ...DIM, phone: { state: 'hl' },
            need: CARD('One screen, many calls', 'warn', 'red', ['needs:  name, 3 orders, shops', 'REST:   3+ calls', '        + fields never shown']) },
          links: { c1: { ...LINKS.c1, label: null }, i2: { ...LINKS.i2, label: null }, s1: { ...LINKS.s1, label: null } },
          flows: [
            { path: ['phone', 'api'], kind: 'req', label: 'GET /users/7', back: { kind: 'res', label: 'user, 20 fields' }, every: 10 },
            { path: ['phone', 'api'], kind: 'req', label: 'GET …/orders', back: { kind: 'res', label: 'all orders' }, delay: 3.2, every: 10 },
            { path: ['phone', 'api'], kind: 'req', label: 'GET /restaurants/12', back: { kind: 'res', label: 'restaurant' }, delay: 6.4, every: 10 }] },
      },
      {
        short: 'GraphQL', kind: 'how', title: 'GraphQL: the client asks for exactly what it needs',
        body: [
          'GraphQL puts one endpoint, usually `POST /graphql`, in front of a typed **schema**. The client sends a query listing the exact fields it wants, across related data, and gets just those fields back in one round trip.',
          'The costs: HTTP caching is harder, because everything is a POST to one URL. A naive server hits the **N+1 problem**, one database call per item; batch them with DataLoader. And limit query depth and cost, or one query can flood the database.',
        ],
        blocks: [{ type: 'code', caption: 'One query for the whole screen.', lines: [
          'query {',
          '  user(id: 7) {',
          '    name',
          '    orders(last: 3) {',
          '      total  restaurant { name }',
          '} } }'] }],
        scene: { ents: { need: null, ...DIM, api: { badge: '/graphql', state: 'hl' },
            q: CARD('POST /graphql', 'search', 'purple', ['{ user(id: 7) {', '    name', '    orders(last: 3) {', '      total restaurant { name }', '} } }']),
            t1: { type: 'tag', of: 'api', text: 'batch with DataLoader (N+1)', tone: 'info', dx: 0, dy: 170 } },
          flows: [
            { path: ['phone', 'api'], kind: 'req', label: 'one query', back: { kind: 'ok', label: 'exact fields' }, every: 7 },
            { path: ['laptop', 'api'], kind: 'req', label: 'other fields', back: { kind: 'ok', label: 'its fields' }, delay: 3.5, every: 7 }] },
      },
      {
        short: 'gRPC', kind: 'how', title: 'gRPC: typed function calls between services',
        body: [
          'Inside the backend, the order service calls the payment service thousands of times a second. gRPC defines each call in a `.proto` file, generates client and server code in many languages, and sends compact binary Protocol Buffers over HTTP/2.',
          'Calls can be unary or streaming in either direction, and each can carry a deadline. Browsers cannot speak gRPC directly, so it is mainly for service-to-service traffic.',
        ],
        blocks: [{ type: 'code', caption: 'payments.proto: the contract both services compile.', lines: [
          'service Payments {',
          '  rpc Charge (ChargeRequest)',
          '      returns (ChargeReply);',
          '}',
          'message ChargeRequest {',
          '  int64 amount_paise = 1; }'] }],
        scene: { ents: { q: null, t1: null, ord: { state: 'hl' }, pay: { state: 'hl' }, bank: { state: 'dim' },
            proto: CARD('payments.proto', 'code', 'teal', ['service Payments {', '  rpc Charge (ChargeRequest)', '      returns (ChargeReply);', '}']),
            t2: { type: 'tag', of: 'pay', text: 'binary Protobuf over HTTP/2', tone: 'info', dx: 10, dy: -38 } },
          flows: [
            { path: ['api', 'ord'], kind: 'event', label: 'GetOrder()', back: { kind: 'event', label: 'Order' }, every: 8 },
            { path: ['ord', 'pay'], kind: 'event', label: 'Charge()', back: { kind: 'ok', label: 'ChargeReply' }, delay: 2.5, every: 8 },
            { path: ['pay', 'ord'], kind: 'event', count: 3, gap: 0.4, label: 'stream', delay: 5.5, every: 8 }] },
      },
      {
        short: 'SOAP', kind: 'compare', title: 'SOAP: strict XML contracts in enterprise systems',
        body: [
          'SOAP is a **protocol**, not a style. Every message is an XML **envelope** with an optional header and a body, and errors come back as a Fault. A **WSDL** file describes every operation, so tools can generate clients.',
          'It is heavier than REST and not cacheable, but it gives formal contracts and message-level security, called WS-Security. You still meet it in banks, insurance and government systems, often hidden behind your own REST API.',
        ],
        blocks: [{ type: 'compare', left: { title: 'REST', items: ['An architectural style', 'JSON (or others) over HTTP', 'HTTP caching works', 'Light, easy to start'] }, right: { title: 'SOAP', items: ['A protocol with strict rules', 'XML only; HTTP, SMTP…', 'Not cacheable', 'WSDL contract, WS-Security'] } }],
        scene: { ents: { proto: null, t2: null, bank: { state: 'hl' }, ord: { state: 'dim' },
            xml: CARD('SOAP message to the bank', 'mail', 'yellow', ['<soap:Envelope>', '  <soap:Header>…</soap:Header>', '  <soap:Body>', '    <Debit amount="450"/>', '  </soap:Body>', '</soap:Envelope>']) },
          flows: [{ path: ['pay', 'bank'], kind: 'msg', label: 'XML envelope', back: { kind: 'msg', label: 'XML reply' }, every: 7 }] },
      },
      {
        short: 'Choosing', kind: 'tradeoff', title: 'Choosing a style, and mixing them',
        body: [
          'Pick by the client. A **public API** for partners: REST, because anyone can call it and caches understand it. **Mobile and web screens** that need different slices of the same data: GraphQL. **Internal calls** with heavy traffic or streaming: gRPC. A **bank or legacy partner** that publishes a WSDL: SOAP.',
          'Real systems mix them: GraphQL or REST at the edge for apps, gRPC inside, and REST for webhooks.',
        ],
        blocks: [{ type: 'table', head: ['Situation', 'Pick'], rows: [
          ['Public API, simple CRUD', 'REST'],
          ['Many screens, nested data', 'GraphQL'],
          ['Service to service, streaming', 'gRPC'],
          ['Legacy partner with a WSDL', 'SOAP']] }],
        scene: { ents: { xml: null,
            pick: CARD('Pick by the client', 'check', 'green', ['partners, public  → REST', 'many app screens  → GraphQL', 'service ↔ service → gRPC', 'legacy bank       → SOAP']) },
          links: { c1: { ...LINKS.c1, label: 'REST / GraphQL' }, i2: { ...LINKS.i2, label: 'gRPC' }, s1: { ...LINKS.s1, label: 'SOAP' } },
          flows: [
            { path: ['laptop', 'api'], kind: 'req', label: 'GraphQL', back: { kind: 'res', label: 'JSON' }, every: 9 },
            { path: ['api', 'ord', 'pay'], kind: 'event', label: 'gRPC', delay: 3, every: 9 },
            { path: ['pay', 'bank'], kind: 'msg', label: 'SOAP', back: { kind: 'msg', label: 'XML' }, delay: 5.5, every: 9 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['REST vs SOAP is on ten of eighteen interview lists. Compare on contract, format and use case, then say which you would pick and why.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'REST exposes resources at URLs with JSON; GraphQL exposes one typed endpoint where clients query exact fields; gRPC exposes typed remote functions with binary Protocol Buffers over HTTP/2; SOAP exchanges XML envelopes described by a WSDL.' },
          { type: 'say', title: '30-second answer', text: 'I default to REST for public APIs: simple, cacheable, and every client can call it. If many screens need different nested data, GraphQL lets each client fetch exactly its fields in one round trip, but caching is harder and I must batch N+1 loads with DataLoader and limit query cost. Internal service-to-service calls get gRPC: a proto contract, generated code, binary messages over HTTP/2, streaming. SOAP only to integrate with a bank or legacy system that requires it.' },
          { type: 'qa', items: [
            { q: 'REST vs SOAP?', a: 'REST: a light, cacheable style, usually JSON. SOAP: a strict XML protocol with a WSDL and WS-Security.' },
            { q: 'REST vs GraphQL?', a: 'REST: many URLs, easy caching. GraphQL: one endpoint, client-chosen fields, N+1 risk.' },
            { q: 'When gRPC over REST?', a: 'Internal, high-traffic or streaming calls between services.' }] },
        ],
        scene: { ents: { pick: null },
          flows: [
            { path: ['phone', 'api'], kind: 'req', label: 'GraphQL', back: { kind: 'ok', label: 'exact fields' }, every: 9 },
            { path: ['api', 'ord', 'pay'], kind: 'event', label: 'gRPC', delay: 3, every: 9 },
            { path: ['pay', 'bank'], kind: 'msg', label: 'SOAP', back: { kind: 'msg', label: 'XML' }, delay: 5.5, every: 9 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['Same goal, different contracts. Choose by who calls you and what they need.'],
        blocks: [{ type: 'checklist', items: [
          'REST: resource URLs + JSON; simple and cacheable; can over-fetch and under-fetch.',
          'GraphQL: one endpoint, the client picks exact fields; watch caching, N+1 (DataLoader) and query cost.',
          'gRPC: .proto contract, generated code, binary Protobuf over HTTP/2, streaming; internal services.',
          'SOAP: XML envelope + WSDL, strict and heavy; banks and legacy systems.',
          'Public API → REST, varied screens → GraphQL, internal → gRPC, legacy → SOAP. Real systems mix them.'] }],
        scene: { ents: { api: { state: 'good' }, ord: { state: 'good' }, pay: { state: 'good' } },
          flows: [
            { path: ['laptop', 'api', 'ord', 'pay', 'bank'], kind: 'req', label: 'one order', speed: 260, every: 8 }] },
      },
    ],
  });
})();
