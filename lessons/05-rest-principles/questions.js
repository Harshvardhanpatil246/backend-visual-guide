/* Question bank: Lesson 5. "verified" = the question appears on the interview lists named in src (counted in notes/research/R1-web-api.md). */
BK.bank('rest-principles', {
  intro: 'Ranked from 18 backend and REST interview lists (roadmap.sh, DataCamp, Internshala, Educative, Aced.io, Turing, Simplilearn, Adaface, Unstop, GUVI and others). "What is REST?" is the single most asked API question (13 of 18 lists).',
  sections: [
    { title: 'A. Most asked', note: 'Seen on real interview lists. Learn these answers well.', qs: [
      { type: 'w', tag: 'verified', pri: 'must', step: 1, src: 'roadmap.sh backend; roadmap.sh REST; DataCamp REST; Internshala REST; Educative; Aced.io; Turing; Simplilearn; Adaface; Internshala backend; Indeed India; GUVI; DataCamp FastAPI (13 of 18 lists)',
        q: 'What is REST? What are its constraints?', a: 'REST (Representational State Transfer) is an architectural style for APIs, usually over HTTP. Its constraints: client–server separation, statelessness, cacheable responses, a uniform interface (resources with URLs and standard methods), a layered system, and optional code on demand.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 4, src: 'roadmap.sh backend; roadmap.sh REST; DataCamp REST; Internshala REST; Educative; Aced.io; Turing; Simplilearn; Adaface; Back-End-Developer-Interview-Questions (10 of 18 lists)',
        q: 'What does it mean that REST is stateless? Why does it matter?', a: 'The server keeps no client session between requests: each request carries everything needed, such as the auth token and parameters. It matters because any server copy can answer any request, so you can add servers behind a load balancer, and a crash or restart logs nobody out.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 2, src: 'roadmap.sh backend; roadmap.sh REST; DataCamp REST; Internshala REST; Aced.io; Turing; Simplilearn; Adaface; Unstop; Internshala backend (10 of 18 lists)',
        q: 'What is a resource in REST?', a: 'Anything the API exposes, such as a user or an order, named by a noun and identified by its own URL (`/users/7`). Clients never touch it directly; they exchange representations of it, usually JSON.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 6, src: 'roadmap.sh REST; DataCamp REST; Turing; Adaface; GUVI (5 of 18 lists)',
        q: 'What is HATEOAS?', a: 'Hypermedia as the Engine of Application State: responses include links to the actions the client can take next (for example a `cancel` link on an order). It is part of strict REST, but most real-world APIs do not use it.' },
    ]},
    { title: 'B. Concepts', qs: [
      { type: 'w', tag: 'core', step: 1, q: 'Is REST a protocol? How is it different from HTTP?', a: 'No. HTTP is the protocol; REST is a design style that usually runs on HTTP. You can build an HTTP API that is not RESTful, for example one endpoint that takes an "action" field for everything.' },
      { type: 'w', tag: 'core', step: 2, q: 'What is a representation in REST?', a: 'The data sent to describe a resource\'s current state, usually JSON. Clients read representations and send representations back to change resources, which gives REST its name.' },
      { type: 'w', tag: 'core', step: 3, q: 'What is the uniform interface constraint?', a: 'Every resource is used the same way: URLs identify resources, standard methods act on them (GET, POST, PUT, PATCH, DELETE) and status codes mean the same everywhere, so clients can guess how any endpoint works.' },
      { type: 'w', tag: 'core', step: 5, q: 'If REST is stateless, where does session data go?', a: 'Into the request (a token) or, if the app truly needs sessions, into a shared store such as Redis or the database. Never into one server\'s memory.' },
      { type: 'w', tag: 'core', step: 6, q: 'What do the cacheable and layered system constraints mean?', a: 'Cacheable: responses say whether they can be reused (Cache-Control), so browsers and CDNs can answer repeat GETs. Layered: proxies, caches and load balancers can sit between client and server without the client knowing.' },
      { type: 'w', tag: 'core', step: 3, q: 'What does client–server separation give you?', a: 'The client knows only URLs and JSON, so the server can change its database, language or code, and the client keeps working as long as the interface stays the same.' },
    ]},
    { title: 'C. Scenarios', qs: [
      { type: 'w', tag: 'new', step: 5, q: 'An app keeps each user\'s cart in the API server\'s memory. After adding a second server behind a load balancer, carts randomly disappear. Why, and what is the fix?', a: 'Requests from one user land on different servers, and each server has its own memory. Make the servers stateless: store the cart in the database or a shared store like Redis.' },
      { type: 'w', tag: 'new', step: 2, q: 'An API has `POST /getUserOrders` with `{ "userId": 7 }` in the body. How would you make it RESTful?', a: 'Treat orders as a resource of the user and read them with GET: `GET /users/7/orders`. Nouns in the URL, the verb in the method.' },
      { type: 'w', tag: 'new', step: 5, q: 'Sale day is coming and you must add five more API servers. What must be true of the code for this to work?', a: 'The servers must be stateless: no user sessions or caches that must stay on one server. Shared state lives in the database or a shared store, so any server can answer any request.' },
    ]},
    { title: 'D. MCQ and true/false', qs: [
      { type: 'mcq', tag: 'mcq', step: 1, q: 'Which one is NOT a REST constraint?', opts: ['Stateless', 'Cacheable', 'Uniform interface', 'Responses must be JSON'], ans: 3, a: 'REST does not fix a format; JSON is just the most common representation.' },
      { type: 'mcq', tag: 'mcq', step: 1, q: 'REST stands for:', opts: ['Remote Execution Service Transport', 'Representational State Transfer', 'Resource State Transaction', 'Request Endpoint Service Type'], ans: 1, a: 'Representational State Transfer: clients transfer representations of resource state.' },
      { type: 'mcq', tag: 'mcq', step: 5, q: 'Stateless servers mainly make it easy to:', opts: ['encrypt traffic', 'scale out behind a load balancer', 'validate input', 'write SQL'], ans: 1, a: 'Any copy can answer any request, so you can add or remove copies freely.' },
      { type: 'tf', tag: 'new', step: 4, q: 'Stateless means the server stores no data at all.', ans: false, a: 'Data still lives in the database. Stateless means the server keeps no per-client session between requests.' },
      { type: 'tf', tag: 'new', step: 6, q: 'Most public REST APIs fully implement HATEOAS.', ans: false, a: 'It is part of strict REST, but rare in practice.' },
      { type: 'tf', tag: 'new', step: 1, q: 'Every API that uses HTTP is a REST API.', ans: false, a: 'HTTP is only the transport. An API is RESTful only if it follows the REST constraints.' },
    ]},
  ],
});
