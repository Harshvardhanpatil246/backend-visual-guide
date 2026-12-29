/* Lesson 4: JSON, Content Types and Input Validation (research: notes/research/R1-web-api.md, lesson L4) */
(() => {
  // --- client, backend (validation gate + API server), data ---
  const BASE = {
    cpad: { type: 'pad', pos: [-290, 60], size: [120, 120, 12], label: 'Client' },
    bpad: { type: 'pad', pos: [0, 40], size: [170, 130, 12], label: 'Backend' },
    dpad: { type: 'pad', pos: [290, 60], size: [120, 120, 12], label: 'Data' },
    laptop: { type: 'laptop', on: 'cpad', pos: [-285, 38], label: 'Food app', top: 'App' },
    api: { type: 'server', on: 'bpad', pos: [15, 16], label: 'API server' },
    db: { type: 'db', on: 'dpad', pos: [298, 46], label: 'Database' },
  };
  const LINKS = { l1: { from: 'laptop', to: 'api' }, l2: { from: 'api', to: 'db' } };
  const GATE = { gate: { type: 'box', pos: [-140, 42], size: [26, 64, 44], color: 'purple', icon: 'filter', label: 'Validation', sub: 'schema check' } };
  const GATE_LINKS = { l1: null, g1: { from: 'laptop', to: 'gate' }, g2: { from: 'gate', to: 'api' } };
  const IN = ['laptop', 'gate', 'api', 'db'];

  BK.lesson({
    id: 'json-validation',
    summary: 'How data travels as JSON, how headers say its format, and why the server checks every input against a schema before acting, and filters every output.',
    minutes: 8,
    pronounce: { FastAPI: 'Fast A P I', Pydantic: 'pie-dantic', Zod: 'zod', Joi: 'joy', multipart: 'multi-part', S3: 'S 3' },
    goals: [
      { text: 'Serialization, and why JSON beat XML', step: 1 },
      { text: 'Content-Type, Accept, 415 and 406', step: 2 },
      { text: 'Validate every input on the server with a schema', step: 3 },
      { text: 'Clear errors: 400 vs 422 with field details', step: 4 },
      { text: 'Response models: never leak fields', step: 5 },
      { text: 'File uploads done right', step: 6 },
    ],
    steps: [
      {
        short: 'Serialization', kind: 'concept', title: 'Serialization: objects become JSON',
        body: [
          'Inside your server, an order is an object in memory. To send it over the network, the server turns it into text: that is **serialization**. The client turns the text back into an object: **deserialization**.',
          'Today that text is almost always **JSON**. It is short, easy to read, and maps straight onto Python dicts and JavaScript objects. **XML** carries the same data with more tags; you meet it in SOAP and older enterprise systems.',
        ],
        blocks: [{ type: 'callout', tone: 'tip', text: 'JSON has only strings, numbers, booleans, null, objects and arrays. There is no date type, so send dates as ISO 8601 strings, like `"2027-02-14T10:30:00Z"`.' }],
        scene: { ents: { ...BASE,
            xml: { type: 'card', pos: [-300, -70], title: 'Same data in XML', icon: 'code', color: 'slate', lines: ['<order>', '  <id>501</id>', '  <item>dosa</item>', '  <qty>2</qty>', '</order>'] },
            json: { type: 'card', pos: [-115, -86], title: 'JSON on the wire', icon: 'code', color: 'blue', lines: ['{ "id": 501,', '  "item": "dosa",', '  "qty": 2 }'] },
            obj: { type: 'card', pos: [130, -92], title: 'Python object', icon: 'box', color: 'accent', lines: ['Order(id=501,', '      item="dosa", qty=2)'] } },
          links: LINKS,
          flows: [
            { path: ['api', 'laptop'], kind: 'res', label: 'serialize → JSON', every: 7 },
            { path: ['laptop', 'api'], kind: 'req', label: 'JSON → parse', delay: 3.5, every: 7 }] },
      },
      {
        short: 'Content-Type, Accept', kind: 'how', title: 'Content-Type and Accept',
        body: [
          'Headers tell each side how to read the body. **Content-Type** says what I am sending, like `application/json`. **Accept** says what I want back.',
          'If the client sends a type the server cannot read, such as XML to a JSON-only API, the answer is **415 Unsupported Media Type**. If it asks for a type the server cannot produce, it gets **406 Not Acceptable**. Picking the format from Accept is called **content negotiation**.',
        ],
        blocks: [{ type: 'code', lang: 'http', lines: [
          'POST /orders',
          'Content-Type: application/json',
          'Accept: application/json',
          '',
          '{ "item": "dosa", "qty": 2 }'] }],
        scene: { ents: { xml: null, json: null, obj: null,
            req: { type: 'card', pos: [-140, -86], title: 'Request headers', icon: 'list', color: 'blue', lines: ['Content-Type: application/json', 'Accept: application/json'] } },
          flows: [
            { path: ['laptop', 'api', 'db'], kind: 'req', label: 'JSON in', back: { kind: 'ok', label: '201 · JSON out' }, every: 11 },
            { path: ['laptop', 'api'], kind: 'req', label: 'Content-Type: xml', back: { kind: 'fail', label: '415' }, delay: 4, every: 11 },
            { path: ['laptop', 'api'], kind: 'req', label: 'Accept: text/csv', back: { kind: 'fail', label: '406' }, delay: 7.5, every: 11 }] },
      },
      {
        short: 'Validate input', kind: 'why', title: 'Never trust input: validate at the edge',
        body: [
          'Anyone can call your API with curl or Postman, so checks in the app or web page prove nothing. The server must check every input itself.',
          'Do it once, at the edge, before any business logic runs. Describe the expected body as a **schema**: field names, types and limits. In FastAPI that is a **Pydantic** model; in Node, Zod or Joi. Bad input never reaches your service or database.',
        ],
        blocks: [
          { type: 'code', lang: 'python', lines: [
            'class OrderIn(BaseModel):',
            '    item: str',
            '    qty: int = Field(gt=0, le=20)',
            '    address: str = Field(min_length=10)',
            '',
            '@app.post("/orders")',
            'async def create(order: OrderIn): ...'] },
          { type: 'callout', tone: 'note', text: 'Validation checks shape and values. It does not make SQL safe: that needs parameterized queries (lesson 14).' },
        ],
        scene: { ents: { req: null, ...GATE, gate: { ...GATE.gate, state: 'hl' },
            schema: { type: 'card', pos: [-130, -92], title: 'OrderIn schema', icon: 'filter', color: 'purple', lines: ['item: str', 'qty: int, 1 to 20', 'address: str, 10+ chars'] } },
          links: GATE_LINKS,
          flows: [
            { path: IN, kind: 'req', label: '{ qty: 2 }', back: { kind: 'ok', label: '201' }, every: 9 },
            { path: ['laptop', 'gate'], kind: 'fail', label: '{ qty: -2 }', drop: true, delay: 4.5, every: 9 }] },
      },
      {
        short: '400 vs 422', kind: 'how', title: 'Reject clearly: 400 or 422, with field details',
        body: [
          'You met these codes in Lesson 3. If the body is not even valid JSON, return **400**. If it is valid JSON but breaks the schema, return **422**. FastAPI does this for you.',
          'Say exactly what is wrong: **which field** and **why**. Then the app can highlight the quantity box instead of showing "something went wrong". Return all the errors at once, not one per attempt.',
        ],
        blocks: [{ type: 'code', lang: 'json', caption: 'FastAPI\'s 422 body for `qty: -2`. The full msg is "Input should be greater than 0".', lines: [
          '{"detail": [{',
          '  "type": "greater_than",',
          '  "loc": ["body", "qty"],',
          '  "msg": "Input should be …"',
          '}]}'] }],
        scene: { ents: { schema: null, gate: { state: 'bad' },
            err: { type: 'card', pos: [-150, -88], title: '422 · field errors', icon: 'warn', color: 'red', lines: ['qty      → must be greater than 0', 'address  → too short'] } },
          flows: [
            { path: ['laptop', 'gate'], kind: 'req', label: '{ "qty": 2,', back: { kind: 'fail', label: '400 bad JSON' }, every: 9 },
            { path: ['laptop', 'gate'], kind: 'req', label: '{ "qty": -2 }', back: { kind: 'fail', label: '422 + fields' }, delay: 4.5, every: 9 }] },
      },
      {
        short: 'Response models', kind: 'mistake', title: 'Validate what goes out, too',
        body: [
          'Input is half the story. Asha\'s database row holds a **password hash** and internal flags. If the handler returns the whole row, all of it leaks.',
          'Define a separate **response model** with only the fields the client may see. FastAPI\'s `response_model` filters the output, so a new database column never leaks by accident.',
        ],
        blocks: [{ type: 'code', lang: 'python', lines: [
          'class UserOut(BaseModel):',
          '    id: int',
          '    name: str',
          '    email: str',
          '',
          '@app.get("/users/{id}",',
          '         response_model=UserOut)',
          'async def get_user(id: int): ...'] }],
        scene: { ents: { err: null, api: { state: 'hl' },
            row: { type: 'card', pos: [290, -54], title: 'users row', icon: 'db', color: 'slate', lines: ['id: 7, name: Asha', 'email: asha@mail.in', 'password_hash: $2b$12…', 'is_flagged: false'] },
            out: { type: 'card', pos: [-150, -88], title: 'UserOut (sent)', icon: 'check', color: 'green', lines: ['{ "id": 7, "name": "Asha",', '  "email": "asha@mail.in" }'] },
            t1: { type: 'tag', of: 'api', text: 'hash and flags removed', tone: 'good', dx: 0, dy: -44 } },
          flows: [{ path: IN, kind: 'req', label: 'GET /users/7', back: { kind: 'ok', label: 'UserOut only' }, every: 8 }] },
      },
      {
        short: 'File uploads', kind: 'how', title: 'File uploads: multipart, limits, object storage',
        body: [
          'Files are not sent as JSON. The client uses **multipart/form-data**, which carries the file bytes plus normal form fields in one request.',
          'Check the **size** and **type** first, and reject huge files with **413**. Then store the file in **object storage**, like Amazon S3, and save only its key or URL in the database. Databases are a poor place for big files.',
        ],
        blocks: [{ type: 'code', lang: 'python', caption: 'A transcription app. Bad size or type: 413 or 415. The bytes go to S3; the database keeps only the key.', lines: [
          '@app.post("/calls")',
          'async def upload(audio: UploadFile):',
          '    check_size_and_type(audio)',
          '    key = await s3.upload(audio)',
          '    await calls.save(audio_key=key)'] }],
        scene: { ents: { row: null, out: null, t1: null,
            s3: { type: 'cloud', pos: [250, -84], w: 112, top: 'S3', label: 'Object storage' },
            up: { type: 'card', pos: [-150, -88], title: 'Upload request', icon: 'file', color: 'teal', lines: ['POST /calls', 'Content-Type: multipart/form-data', 'audio: call-0142.mp3 (8 MB)'] } },
          links: { s1: { from: 'api', to: 's3', dashed: true } },
          flows: [
            { path: ['laptop', 'gate', 'api'], kind: 'req', label: 'call.mp3 · 8 MB', every: 10 },
            { path: ['api', 's3'], kind: 'data', label: 'file bytes', delay: 1.6, every: 10 },
            { path: ['api', 'db'], kind: 'sql', label: 'key only', delay: 2.8, every: 10 },
            { path: ['laptop', 'gate'], kind: 'req', label: 'video · 2 GB', back: { kind: 'fail', label: '413 too large' }, delay: 5.5, every: 10 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['These questions test whether you treat every input as untrusted. Walk the data in and out: parse, validate, act, then filter the output.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'Input validation means checking every request against an expected schema (types, required fields, limits) on the server, before any business logic runs, and rejecting bad input with a clear error.' },
          { type: 'say', title: '30-second answer', text: 'The client sends JSON with a Content-Type header. The server deserializes it and validates it against a schema, in FastAPI a Pydantic model. Broken JSON gets 400; schema violations get 422 with field-level details. It must happen on the server, because client checks can be bypassed. On the way out, a response model sends only allowed fields, so secrets like password hashes never leak. Files come as multipart form data, are size and type checked, stored in object storage, and the database keeps only the key.' },
          { type: 'qa', items: [
            { q: 'What is serialization?', a: 'Turning an in-memory object into a format for the wire or disk (usually JSON); deserialization turns it back.' },
            { q: 'Content-Type vs Accept?', a: 'Content-Type describes the body being sent; Accept lists the formats the client wants back.' },
            { q: 'The frontend validates already. Why validate again?', a: 'Anyone can call the API directly with curl or a script, so only server checks can be trusted.' }] },
        ],
        scene: { ents: { up: null, s3: null, gate: { state: 'hl' },
            schema: { type: 'card', pos: [-130, -92], title: 'Parse → validate → act', icon: 'filter', color: 'purple', lines: ['bad JSON       → 400', 'schema broken  → 422 + fields', 'valid          → service'] } },
          flows: [
            { path: IN, kind: 'req', label: 'valid JSON', back: { kind: 'ok', label: 'safe fields' }, every: 9 },
            { path: ['laptop', 'gate'], kind: 'req', label: '{ qty: -2 }', back: { kind: 'fail', label: '422' }, delay: 4.5, every: 9 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['Trust nothing that comes in, and send out only what the client may see.'],
        blocks: [{ type: 'checklist', items: [
          'Serialization: object → JSON text; deserialization: text → object. JSON is shorter than XML and maps to objects.',
          'Content-Type = what I send; Accept = what I want back (415, 406).',
          'Validate every input on the server with a schema (Pydantic), before business logic.',
          '400 = unreadable JSON; 422 = schema broken, with field-level errors.',
          'Response model: only allowed fields go out. Files: multipart, limits, object storage, key in the DB.'] }],
        scene: { ents: { schema: null, api: { state: 'good' } },
          flows: [{ path: IN, kind: 'req', label: 'JSON in', back: { kind: 'ok', label: 'JSON out' }, every: 7 }] },
      },
    ],
  });
})();
