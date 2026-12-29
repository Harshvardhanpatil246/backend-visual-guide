/* Question bank: Lesson 2. "verified" = the question appears on the interview lists named in src (counted in notes/research/R1-web-api.md). */
BK.bank('http-methods-idempotency', {
  intro: 'Ranked from 18 backend and REST interview lists (roadmap.sh, DataCamp, Internshala, Educative, Aced.io, Turing, Simplilearn, Adaface, Unstop and others). Idempotency and the HTTP methods are on more than half of them.',
  sections: [
    { title: 'A. Most asked', note: 'Seen on real interview lists. Learn these answers well.', qs: [
      { type: 'w', tag: 'verified', pri: 'must', step: 4, src: 'roadmap.sh backend; roadmap.sh REST; DataCamp REST; Educative; Aced.io; Simplilearn; Adaface; Unstop; GUVI; Final Round AI (10 of 18 lists)',
        q: 'What does idempotent mean? Which HTTP methods are idempotent?', a: 'An operation is idempotent if doing it many times leaves the server in the same state as doing it once. GET, HEAD, OPTIONS, PUT and DELETE are idempotent. POST is not, and PATCH is not guaranteed to be.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 6, src: 'roadmap.sh backend; roadmap.sh REST; DataCamp REST; Educative; Aced.io; Simplilearn; Adaface; Unstop; GUVI; Final Round AI (idempotency questions, 10 of 18 lists)',
        q: 'A payment POST times out and the client retries. How do you make sure the customer is charged only once?', a: 'Use an idempotency key. The client creates a unique key (a UUID) for the action and sends it in an `Idempotency-Key` header, reusing it on every retry. The server stores the key with the first response; a repeat with the same key gets the saved response and the work is not done again. Store keys under a unique constraint and expire them after a while (Stripe keeps them at least 24 hours).' },
      { type: 'w', tag: 'verified', pri: 'must', step: 1, src: 'roadmap.sh REST; DataCamp REST; Internshala REST; Educative; Aced.io; Turing; Simplilearn; Unstop; GeeksforGeeks Express (9 of 18 lists)',
        q: 'What are the main HTTP methods and when do you use each?', a: 'GET reads a resource. POST creates a new one (or starts an action). PUT replaces a resource at a known URL. PATCH changes some fields of a resource. DELETE removes it. HEAD is GET without the body, and OPTIONS asks which methods are allowed.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 3, src: 'roadmap.sh REST; DataCamp REST; Internshala REST; Educative; Aced.io; Turing; Simplilearn; Adaface (8 of 18 lists)',
        q: 'What is the difference between PUT, POST and PATCH?', a: 'POST goes to a collection (`/addresses`) and the server creates a new item and picks its ID; it is not idempotent. PUT goes to one item (`/addresses/7`) and replaces it completely with the body (or creates it at that URL); it is idempotent. PATCH changes only the fields sent and is not guaranteed to be idempotent.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 2, src: 'Internshala REST; Turing; Unstop; Internshala backend; HubSpot (5 of 18 lists)',
        q: 'What is the difference between GET and POST?', a: 'GET reads data; its inputs go in the URL, it has no body, it is safe and idempotent, and its response can be cached and bookmarked. POST sends data in the body to create something or start an action; it is not idempotent and is not cached by default.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 1, src: 'Educative; Simplilearn; Unstop; Internshala backend (4 of 18 lists)',
        q: 'What is CRUD and how does it map to HTTP methods?', a: 'CRUD is the four basic data actions. Create = POST, Read = GET, Update = PUT (replace) or PATCH (partial), Delete = DELETE.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 4, src: 'roadmap.sh REST; DataCamp REST; Aced.io (3 of 18 lists)',
        q: 'What is the difference between a safe method and an idempotent method?', a: 'A safe method only reads and never changes server state (GET, HEAD, OPTIONS). An idempotent method may change state, but repeating it gives the same state as doing it once (PUT, DELETE). Every safe method is idempotent, but not every idempotent method is safe.' },
    ]},
    { title: 'B. Concepts', qs: [
      { type: 'w', tag: 'core', step: 5, q: 'Why does idempotency matter in real systems?', a: 'Networks drop responses and time out, so apps, libraries and proxies retry requests. If the request is idempotent, a retry is harmless. If it is not (a POST that creates an order or a payment), a retry can do the work twice.' },
      { type: 'w', tag: 'core', step: 4, q: 'Why is PATCH not guaranteed to be idempotent?', a: 'Because a PATCH can describe a relative change. "Set quantity to 2" gives the same result every time, but "add 1 to quantity" sent three times adds three.' },
      { type: 'w', tag: 'core', step: 3, q: 'You send PUT /users/7 with only the phone number in the body. What happens to the name?', a: 'PUT replaces the whole resource with the body, so the name is removed (or reset). To change only the phone number, use PATCH.' },
      { type: 'w', tag: 'core', step: 6, q: 'Who creates the idempotency key, and when?', a: 'The client creates it once per user action (one key per payment attempt), before the first try, and sends the same key on every retry of that action. A new action gets a new key.' },
    ]},
    { title: 'C. Scenarios', qs: [
      { type: 'w', tag: 'new', step: 6, q: 'Two retries with the same idempotency key reach the server at the same moment. How do you stop both from creating an order?', a: 'Save the key under a UNIQUE constraint before doing the work. Only one request can insert it; the other one fails that insert and must not do the work again. It returns the saved response once the first request finishes.' },
      { type: 'w', tag: 'new', step: 3, q: 'A user changes only their delivery pincode in the app. Which method and body do you use?', a: '`PATCH /addresses/7` with `{ "pin": "411045" }`. PATCH changes only that field; a PUT with that body would wipe the rest of the address.' },
      { type: 'w', tag: 'new', step: 2, q: 'A teammate puts the login password in the URL of a GET request "because HTTPS encrypts it". What is wrong?', a: 'HTTPS does encrypt it on the wire, but URLs are written to server logs, proxy logs and browser history. Secrets belong in the body of a POST (or in a header), never in a query string.' },
    ]},
    { title: 'D. MCQ and true/false', qs: [
      { type: 'mcq', tag: 'mcq', step: 4, q: 'Which HTTP method is NOT idempotent?', opts: ['GET', 'PUT', 'DELETE', 'POST'], ans: 3, a: 'Each POST can create a new resource, so repeating it changes the state again.' },
      { type: 'mcq', tag: 'mcq', step: 4, q: 'Which methods are safe?', opts: ['GET, HEAD, OPTIONS', 'GET, PUT, DELETE', 'GET, POST', 'All of them'], ans: 0, a: 'Safe methods only read. PUT and DELETE change state, so they are idempotent but not safe.' },
      { type: 'mcq', tag: 'mcq', step: 6, q: 'Which header carries the key that makes a retried POST safe?', opts: ['Authorization', 'Cache-Control', 'Idempotency-Key', 'Content-Type'], ans: 2, a: 'The client sends a unique `Idempotency-Key` and reuses it on retries; the server returns the saved response for a repeat.' },
      { type: 'tf', tag: 'new', step: 4, q: 'An idempotent request always returns the same response.', ans: false, a: 'Idempotency is about server state, not the response. A second DELETE may return 404 instead of 204, and DELETE is still idempotent.' },
      { type: 'tf', tag: 'new', step: 2, q: 'POST is more secure than GET because the data is in the body.', ans: false, a: 'With HTTPS both are encrypted on the wire. The difference is that URLs (and so GET parameters) are saved in logs and history.' },
      { type: 'tf', tag: 'new', step: 4, q: 'Every safe method is also idempotent.', ans: true, a: 'A safe method does not change state at all, so repeating it cannot change state either.' },
      { type: 'tf', tag: 'new', step: 6, q: 'You should send an idempotency key with GET requests too, to make them retry-safe.', ans: false, a: 'GET is already idempotent. Keys are for POST; Stripe ignores keys sent with GET and DELETE.' },
    ]},
  ],
});
