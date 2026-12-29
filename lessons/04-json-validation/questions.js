/* Question bank: Lesson 4. "verified" = the question appears on the interview lists named in src (counted in notes/research/R1-web-api.md). */
BK.bank('json-validation', {
  intro: 'Ranked from 18 backend and REST interview lists (roadmap.sh, DataCamp, Internshala, Turing, Simplilearn, Adaface, Unstop, GUVI, Final Round AI and others). JSON, headers, uploads and validation each appear on 5 to 7 of them.',
  sections: [
    { title: 'A. Most asked', note: 'Seen on real interview lists. Learn these answers well.', qs: [
      { type: 'w', tag: 'verified', pri: 'imp', step: 1, src: 'roadmap.sh REST; Internshala REST; Turing; Simplilearn; Adaface; Unstop; Final Round AI (7 of 18 lists)',
        q: 'What is serialization? Why do most APIs use JSON instead of XML?', a: 'Serialization turns an in-memory object into a format that can travel or be stored, usually JSON text; deserialization turns it back. JSON is shorter than XML, easy to read and maps directly onto objects and dicts in JavaScript and Python. XML is more verbose and is mostly seen in SOAP and older enterprise systems.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 6, src: 'roadmap.sh backend; DataCamp REST; Adaface; GUVI; Final Round AI; DataCamp FastAPI (6 of 18 lists)',
        q: 'How do you handle file uploads in an API?', a: 'Accept them as `multipart/form-data`. Check the size and type first and reject huge files with 413. Store the file in object storage such as Amazon S3, and save only its key or URL (plus metadata) in the database.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 2, src: 'roadmap.sh REST; DataCamp REST; Internshala REST; Turing; Simplilearn; Adaface (6 of 18 lists)',
        q: 'What are the Content-Type and Accept headers? What is content negotiation?', a: 'Content-Type describes the format of the body being sent (for example `application/json`). Accept lists the formats the client wants back. Content negotiation is the server choosing the response format from Accept; if it cannot, it returns 406, and if it cannot read the request body type, 415.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 3, src: 'Internshala REST; Turing; Final Round AI; DataCamp FastAPI; GeeksforGeeks Express (5 of 18 lists)',
        q: 'How do you validate input in an API?', a: 'On the server, at the edge, before any business logic: describe the expected body as a schema (field names, types, limits) and reject anything that does not match. In FastAPI the schema is a Pydantic model; in Node, Zod or Joi. Return 422 with field-level errors.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 4, src: 'status-code pairs (401 vs 403, 400 vs 422) on DataCamp REST; Internshala REST; Simplilearn (3 of 18 lists)',
        q: 'Validation fails. Do you return 400 or 422?', a: '400 when the body cannot be parsed at all (broken JSON). 422 when it parses but breaks the schema, such as a negative quantity. FastAPI does this by default.' },
    ]},
    { title: 'B. Concepts', qs: [
      { type: 'w', tag: 'core', step: 3, q: 'The frontend already validates the form. Why validate again on the server?', a: 'Client checks can be skipped: anyone can call the API with curl, Postman or a script. Only checks on the server can be trusted.' },
      { type: 'w', tag: 'core', step: 5, q: 'What is a response model and why use one?', a: 'A schema for what the API sends back. Only its fields are returned, so secrets like password hashes or internal flags, and any new database column, never leak by accident. In FastAPI: `response_model=UserOut`.' },
      { type: 'w', tag: 'core', step: 1, q: 'JSON has no date type. How do you send dates?', a: 'As strings in ISO 8601 format with a time zone, for example `"2027-02-14T10:30:00Z"`, and parse them on the other side.' },
      { type: 'w', tag: 'core', step: 2, q: 'What is the difference between 415 and 406?', a: '415 Unsupported Media Type: the server cannot read the body format the client sent (Content-Type). 406 Not Acceptable: the server cannot produce any format the client accepts (Accept).' },
      { type: 'w', tag: 'core', step: 6, q: 'Why not store uploaded files directly in the database?', a: 'Large blobs make the database big, slow to back up and expensive. Object storage is built for files and is cheaper; the database keeps only the key and metadata.' },
      { type: 'w', tag: 'new', step: 3, q: 'Does schema validation protect you from SQL injection?', a: 'No. Validation checks shape and values; a valid string can still carry SQL. Use parameterized queries (lesson 14).' },
    ]},
    { title: 'C. Scenarios', qs: [
      { type: 'w', tag: 'new', step: 5, q: '`GET /users/7` returns the whole database row, including `password_hash`. How do you fix it?', a: 'Return a response model (for example `UserOut` with id, name, email) instead of the raw row, so only allowed fields are serialized.' },
      { type: 'w', tag: 'new', step: 6, q: 'People upload 2 GB videos to an endpoint meant for profile photos. What do you add?', a: 'A size limit (reject with 413) and a type check on the content (reject other types with 415), before anything is stored.' },
      { type: 'w', tag: 'new', step: 4, q: 'The app shows "something went wrong" when a user enters quantity 0. How should the API help?', a: 'Return 422 with field-level details (which field, what is wrong, for example `qty: must be greater than 0`), so the app can highlight that field.' },
    ]},
    { title: 'D. MCQ and true/false', qs: [
      { type: 'mcq', tag: 'mcq', step: 2, q: 'Which header says what format the request body is in?', opts: ['Accept', 'Content-Type', 'Authorization', 'Cache-Control'], ans: 1, a: 'Content-Type describes the body being sent; Accept is about the response.' },
      { type: 'mcq', tag: 'mcq', step: 6, q: 'A browser form that uploads a file sends its body as:', opts: ['application/json', 'text/plain', 'multipart/form-data', 'application/xml'], ans: 2, a: 'multipart/form-data carries file bytes and normal fields in one request.' },
      { type: 'mcq', tag: 'mcq', step: 3, q: 'In FastAPI, request bodies are validated with:', opts: ['Pydantic models', 'SQL constraints', 'middleware only', 'Jinja templates'], ans: 0, a: 'A Pydantic model describes the fields, types and limits; FastAPI returns 422 when the body does not match.' },
      { type: 'tf', tag: 'new', step: 3, q: 'If the mobile app validates every field, the backend can skip validation.', ans: false, a: 'Anyone can call the API without the app. The server must validate every input.' },
      { type: 'tf', tag: 'new', step: 1, q: 'JSON has a built-in date type.', ans: false, a: 'JSON has strings, numbers, booleans, null, objects and arrays only. Dates travel as ISO 8601 strings.' },
      { type: 'tf', tag: 'new', step: 6, q: 'The best practice is to store uploaded audio files as blobs in the main database.', ans: false, a: 'Store the file in object storage and keep only its key in the database.' },
    ]},
  ],
});
