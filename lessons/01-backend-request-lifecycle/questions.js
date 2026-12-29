/* Question bank: Lesson 1. "verified" = the question appears on the interview lists named in src (counted in notes/research/R1-web-api.md). */
BK.bank('backend-request-lifecycle', {
  intro: 'Ranked from 18 backend and REST interview lists (roadmap.sh, DataCamp, Internshala, Unstop, Turing, Simplilearn, Indeed India and others). The first section holds the questions that appear on the most lists.',
  sections: [
    { title: 'A. Most asked', note: 'Seen on real interview lists. Learn these answers well.', qs: [
      { type: 'w', tag: 'verified', pri: 'must', step: 2, src: 'roadmap.sh backend; roadmap.sh REST; DataCamp REST; Internshala REST; Turing; Simplilearn; Adaface; Unstop (10 of 18 lists)',
        q: 'What is an API? What is an endpoint?', a: 'An API is the contract a backend offers: the list of requests it accepts and the responses it returns. An endpoint is one operation in that list, named by an HTTP method plus a path, for example `GET /orders/42` or `POST /orders`.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 1, src: 'Unstop backend; Internshala backend; HubSpot; Indeed India',
        q: 'What is a backend? How is it different from the frontend?', a: 'The frontend runs on the user\'s device and draws the screen. The backend runs on servers: it receives requests, checks identity and permissions, applies business rules, reads and writes the database, and returns a response (usually JSON). The frontend never talks to the database directly.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 5, src: 'roadmap.sh backend; roadmap.sh REST; Internshala REST; Aced.io; Turing; Unstop',
        q: 'Walk me through what happens when a request reaches your backend.', a: 'The server program (Uvicorn, Node) accepts it and hands it to the app. Middleware runs first (logging, auth, CORS). The router matches method + path to a handler. The handler calls a service with the business rules, which calls a repository to read or write the database. The response goes back with a status code, headers and a JSON body, passing the middleware again on the way out.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 2, src: 'roadmap.sh backend; roadmap.sh REST; Internshala REST; Aced.io; Turing; Unstop',
        q: 'What are the parts of an HTTP request and an HTTP response?', a: 'Request: method, path (with query string), headers (e.g. Authorization, Content-Type) and an optional body. Response: status code, headers and an optional body, usually JSON.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 4, src: 'Unstop backend; Internshala backend; DataCamp FastAPI; GeeksforGeeks Express',
        q: 'What is middleware? Give examples.', a: 'Code that runs on every request before the handler (and on the response after it). It handles cross-cutting jobs: request logging and timing, checking the auth token, CORS headers, compression, rate limiting. It can stop a request early, for example with 401.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 6, src: 'Unstop backend; Internshala backend; Indeed India; Back-End-Developer-Interview-Questions (GitHub)',
        q: 'What is MVC? How does it compare with a layered (controller-service-repository) design?', a: 'MVC splits a page-rendering app into Model (data and rules), View (the HTML page) and Controller (handles the request). JSON APIs usually use layers instead: router/handler (controller), service (business rules), repository (database access). Both give each part one job so it can be changed and tested alone.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 4, src: 'DataCamp FastAPI; GeeksforGeeks Express',
        q: 'What is routing?', a: 'Matching the method and path of a request to the function that handles it, e.g. `@app.post("/orders")` in FastAPI or `app.post("/orders", ...)` in Express.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 6, src: 'Unstop backend; DataCamp FastAPI',
        q: 'What is dependency injection?', a: 'Giving a component the things it needs (a database session, the current user, a service) from outside instead of letting it create them. FastAPI does it with `Depends(...)`. It makes layers easy to test, because a test can pass in a fake.' },
    ]},
    { title: 'B. Concepts', qs: [
      { type: 'w', tag: 'core', step: 3, q: 'How can one server handle many users at the same time?', a: 'The server program hands each request to a worker: a thread, a process, or an async event loop. An event loop switches to another request whenever one is waiting for I/O (like the database), so many requests are in progress at once.' },
      { type: 'w', tag: 'core', step: 5, q: 'Why should the handler (controller) stay thin?', a: 'So the business rules live in one place (the service) and can be reused and tested without HTTP. The handler only reads the request, calls the service and shapes the response.' },
      { type: 'w', tag: 'core', step: 5, q: 'What does the repository layer do?', a: 'It is the only layer that talks to the database: it runs the queries and turns rows into objects. The rest of the code does not write SQL.' },
      { type: 'w', tag: 'core', step: 3, q: 'Why must a backend not keep one user\'s data in a shared global variable?', a: 'Many requests from different users run at the same time in the same server, so a shared variable would mix their data. Per-request data stays in the request; lasting data goes to the database or a shared store.' },
    ]},
    { title: 'C. Scenarios', qs: [
      { type: 'w', tag: 'new', step: 4, q: 'A request without a login token reaches `/orders`. Which part should stop it, and with which status code?', a: 'The auth check (middleware or a dependency) stops it before the handler runs and returns 401 Unauthorized.' },
      { type: 'w', tag: 'new', step: 4, q: 'You must log how long every request takes. Where do you add the code?', a: 'In middleware: it sees every request, can start a timer before calling the rest of the app and stop it when the response comes back.' },
      { type: 'w', tag: 'new', step: 6, q: 'The team moves from MySQL to PostgreSQL. In a layered backend, what changes?', a: 'Mainly the repository layer (queries, driver, connection settings). Handlers and services keep working because they never talk to the database directly.' },
    ]},
    { title: 'D. MCQ and true/false', qs: [
      { type: 'mcq', tag: 'mcq', step: 5, q: 'Which layer should hold the rule "a coupon can be used only once per user"?', opts: ['Router', 'Middleware', 'Service', 'Repository'], ans: 2, a: 'It is a business rule, so it belongs in the service. The repository only stores and fetches the data the rule needs.' },
      { type: 'mcq', tag: 'mcq', step: 2, q: 'An endpoint is identified by:', opts: ['the path only', 'the HTTP method and the path', 'the database table it uses', 'the server port'], ans: 1, a: '`GET /orders` and `POST /orders` share a path but are different endpoints.' },
      { type: 'mcq', tag: 'mcq', step: 6, q: 'In FastAPI, `def get_order(db = Depends(get_db))` is an example of:', opts: ['middleware', 'dependency injection', 'routing', 'serialization'], ans: 1, a: 'The framework creates the database session and passes it in: dependency injection.' },
      { type: 'mcq', tag: 'mcq', step: 2, q: 'Which part of a response tells the client whether the request worked?', opts: ['the body', 'the Content-Type header', 'the status code', 'the path'], ans: 2, a: 'The status code (200, 201, 404, 500...) says what happened; the body carries the data or the error details.' },
      { type: 'tf', tag: 'new', step: 4, q: 'Middleware runs only for requests that reach a handler.', ans: false, a: 'It runs for every request and can stop one before any handler runs (for example an auth check returning 401).' },
      { type: 'tf', tag: 'new', step: 1, q: 'To save time, a mobile app may connect straight to the production database.', ans: false, a: 'Never: the database credentials would ship inside the app and every rule and permission check would be skipped. All access goes through the backend API.' },
      { type: 'tf', tag: 'new', step: 6, q: 'In MVC, the View is the part that stores the data.', ans: false, a: 'The Model holds the data and rules; the View only displays it.' },
    ]},
  ],
});
