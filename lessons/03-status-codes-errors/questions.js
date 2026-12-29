/* Question bank: Lesson 3. "verified" = the question appears on the interview lists named in src (counted in notes/research/R1-web-api.md). */
BK.bank('status-codes-errors', {
  intro: 'Ranked from 18 backend and REST interview lists (roadmap.sh, DataCamp, Internshala, Educative, Aced.io, Turing, Simplilearn, Adaface, Unstop and others). Status codes and error handling are each on 11 of them.',
  sections: [
    { title: 'A. Most asked', note: 'Seen on real interview lists. Learn these answers well.', qs: [
      { type: 'w', tag: 'verified', pri: 'must', step: 1, src: 'roadmap.sh REST; DataCamp REST; Internshala REST; Educative; Aced.io; Turing; Simplilearn; Adaface; Unstop; Internshala backend; DataCamp FastAPI (11 of 18 lists)',
        q: 'What are the HTTP status code classes? Name the common codes.', a: 'The first digit is the class: 1xx information, 2xx success (200, 201, 204), 3xx redirect (301, 304), 4xx client error (400, 401, 403, 404, 409, 422, 429) and 5xx server error (500, 502, 503, 504).' },
      { type: 'w', tag: 'verified', pri: 'must', step: 6, src: 'DataCamp REST; Internshala REST; Educative; Turing; Simplilearn; Adaface; Internshala backend; HubSpot; GUVI; DataCamp FastAPI; GeeksforGeeks Express (11 of 18 lists)',
        q: 'How do you handle errors in a REST API? What should an error response look like?', a: 'Return the right status code, plus a body in one consistent shape for every endpoint. The standard is Problem Details (RFC 9457), media type `application/problem+json`, with `type`, `title`, `status`, `detail` and `instance`. Never expose stack traces: log the full error with a request ID and return only the ID.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 4, src: 'DataCamp REST; Internshala REST; Simplilearn (3 of 18 lists)',
        q: 'What is the difference between 401 and 403?', a: '401 Unauthorized means the caller is not authenticated: no token, a wrong one or an expired one; it is sent with a `WWW-Authenticate` header, and logging in fixes it. 403 Forbidden means the server knows who the caller is but they lack permission; logging in again changes nothing.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 3, src: 'status-code pairs (401 vs 403, 400 vs 422, 404 vs 405) on DataCamp REST; Internshala REST; Simplilearn (3 of 18 lists)',
        q: 'What is the difference between 400 and 422?', a: '400 Bad Request: the server cannot read the request at all, for example broken JSON. 422 Unprocessable Content: the syntax and content type are fine but the values are invalid, for example a negative quantity. FastAPI returns 422 when validation fails.' },
    ]},
    { title: 'B. Concepts', qs: [
      { type: 'w', tag: 'core', step: 2, q: 'When do you return 201 instead of 200?', a: 'When the request created a new resource, usually a POST. A 201 includes a `Location` header with the new resource\'s URL, and often the created item in the body.' },
      { type: 'w', tag: 'core', step: 2, q: 'What does 204 No Content mean?', a: 'The request worked and there is no body to send back, for example after a successful DELETE.' },
      { type: 'w', tag: 'core', step: 3, q: 'What is the difference between 404 and 405?', a: '404: the resource does not exist. 405: the path exists but does not accept this method, like `DELETE /menu` when only GET is allowed.' },
      { type: 'w', tag: 'core', step: 3, q: 'When do you return 409 Conflict?', a: 'When the request clashes with the current state of the resource, such as signing up with an email that is already registered or editing a record someone else just changed.' },
      { type: 'w', tag: 'core', step: 5, q: 'What do 502, 503 and 504 mean?', a: '502 Bad Gateway: a proxy or gateway got no valid response from the app behind it, often because the app is down. 503 Service Unavailable: the server is overloaded or in maintenance, try later. 504 Gateway Timeout: the app did not answer the proxy in time.' },
      { type: 'w', tag: 'core', step: 5, q: 'Which errors should a client retry?', a: '5xx errors and 429, after a pause (and only if the request is safe to repeat). A 4xx such as 400 or 422 will fail again until the request is fixed.' },
      { type: 'w', tag: 'core', step: 6, q: 'Why should an API never return a stack trace to the client?', a: 'It leaks internal details (code paths, library versions, SQL, table names) that help attackers and confuse users. Log the trace on the server with a request ID and return only the ID, so support can find the log.' },
    ]},
    { title: 'C. Scenarios', qs: [
      { type: 'w', tag: 'new', step: 4, q: 'A logged-in customer calls `GET /admin/sales`. Which status code?', a: '403 Forbidden: the server knows who they are, but customers are not allowed to see admin data.' },
      { type: 'w', tag: 'new', step: 3, q: 'A user signs up with an email that already has an account. Which status code?', a: '409 Conflict: the request is valid, but it clashes with the current state (the email is taken).' },
      { type: 'w', tag: 'new', step: 5, q: 'Users see "502 Bad Gateway" from Nginx after a deploy. Where do you look first?', a: 'At the app behind Nginx: it is probably not running or crashing on start, so Nginx gets no valid reply. Check the app process and its logs.' },
      { type: 'w', tag: 'new', step: 6, q: 'An endpoint returns `200 OK` with `{ "error": "order not found" }`. What is wrong and how do you fix it?', a: 'The code says success, so clients, caches and monitoring treat it as success. Return `404 Not Found` with a Problem Details body instead.' },
    ]},
    { title: 'D. MCQ and true/false', qs: [
      { type: 'mcq', tag: 'mcq', step: 2, q: 'A POST creates a new order. The best response is:', opts: ['200 OK', '201 Created with a Location header', '204 No Content', '202 Accepted'], ans: 1, a: '201 says a resource was created, and Location gives its URL.' },
      { type: 'mcq', tag: 'mcq', step: 3, q: 'The body is valid JSON but `quantity` is -2. FastAPI returns:', opts: ['400', '404', '422', '500'], ans: 2, a: 'The request was parsed, but the value fails validation: 422.' },
      { type: 'mcq', tag: 'mcq', step: 5, q: 'Your handler throws an unhandled exception. The client gets:', opts: ['400', '404', '500', '503'], ans: 2, a: 'An unexpected crash in server code is a 500 Internal Server Error.' },
      { type: 'mcq', tag: 'mcq', step: 6, q: 'The media type of a Problem Details error body is:', opts: ['application/json+error', 'application/problem+json', 'text/error', 'application/rfc9457'], ans: 1, a: 'RFC 9457 defines `application/problem+json`.' },
      { type: 'tf', tag: 'new', step: 4, q: '401 Unauthorized means the user is logged in but lacks permission.', ans: false, a: 'That is 403. 401 means the server does not know who you are (missing, wrong or expired credentials).' },
      { type: 'tf', tag: 'new', step: 1, q: 'Sending the same request again can fix a 4xx error.', ans: false, a: 'A 4xx means the request itself is wrong (except 429, which asks you to wait). Fix the request first.' },
      { type: 'tf', tag: 'new', step: 5, q: '502 and 504 usually come from a proxy or gateway in front of the app.', ans: true, a: '502: the app gave no valid reply. 504: the app took too long. The gateway reports both.' },
    ]},
  ],
});
