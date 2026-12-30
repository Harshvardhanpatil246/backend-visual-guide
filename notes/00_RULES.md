# Backend Visual Guide: rules (read before building or changing any lesson)

The topic order is in `01_ROADMAP.md`. The research behind every lesson is in `notes/research/R1…R5`.
The finished example to copy is **Lesson 1**: `lessons/01-backend-request-lifecycle/` (lesson.js + questions.js).

---

## 1. Who the learner is

- 2026 B.Tech CSE graduate preparing for interviews (Feb–Apr 2027): fresher/junior **backend engineer**, **data engineer** and **AI engineer** roles, plus fresher SWE interviews at service and product companies.
- Has built things (Python/FastAPI, Node.js, ETL scripts, an AI calling agent) but the **concepts are not clear yet**. Treat as a beginner in each concept.
- Has separate courses on Computer Networks, Operating Systems and DBMS. **Do not re-teach them.** Link in one line ("Threads are from the OS course").

## 2. THE RULE: teach only what is relevant (no overload)

The learner said: *"Don't overload the content. Teach relevant content as per what is required. Don't put anything extra, because if I learn extra, it will not be of any use."* So:

1. **Question-first.** The lesson exists to answer the questions in your research report (ranked by how many interview lists ask them). Teach those clearly. Nothing else gets a step.
2. **One concept per lesson.** Rare sub-topics get one line (in a callout) or nothing. History, vendor trivia, config flags, internals: skip.
3. **Short.** 6–8 steps (5–9 allowed). Each step body: 1–3 short paragraphs, **at most 95 words** (the test enforces it). At most 3 blocks per step.
4. **Cut before you hand over.** Remove every sentence, block or question that does not serve the concept or a real question.

## 3. How to explain

- **Simple English.** Short sentences. Explain a term before using it. Friendly, like a good senior explaining at a whiteboard.
- **WHY → WHAT → HOW**, then a real example, then the interview answer.
- **Real examples:** food delivery (Swiggy/Zomato-style), UPI payments, e-commerce orders, a college portal, a call-transcription AI app. Indian names where people appear (Asha, Rahul, Priya).
- **Don't guess.** Only state facts your research report supports or that are standard and certain. Numbers (status codes, defaults, limits) must come from the report's "key facts" or from docs you open. If unsure, leave it out.
- Use the research report's "Key facts" to avoid the common wrong answers (e.g. *a JWT is signed, not encrypted*; *POST is not idempotent, PUT and DELETE are*).

## 4. Priority and question tags

Lesson priority (in `course.js`): `must` (asked very often) · `imp` (common follow-up) · `aware` (know it in 1–2 lines).

Question tags: `verified` (on the interview lists in your report; `src` names them) · `core` (standard question, no single source) · `mcq` (test-style practice) · `new` (written to check a tricky point). Question priority `pri`: `must` / `imp` / `aware` (optional).

## 5. Files (repo `Harshvardhanpatil246/backend-visual-guide`, GitHub Pages)

```
index.html                       app shell
assets/js/iso.js                 isometric stage engine (shared; lead only)
assets/js/app.js                 router, player, voice, exercises, reference (shared; lead only)
assets/js/course.js              course outline (shared; lead only)
assets/css/app.css               styles (shared; lead only)
lessons/NN-<id>/lesson.js        BK.lesson({...})          ← one per lesson
lessons/NN-<id>/questions.js     BK.bank('<id>', {...})    ← one per lesson
notes/research/R1…R5             research reports (sources, ranked questions, proposed lessons)
tools/test-lesson.mjs            CDP_PORT=<port> node tools/test-lesson.mjs <id> [shotDir]
```

**Agents write only their own `lessons/NN-<id>/` folders.** Never edit shared files, never run git. If the engine lacks something you need, report it to the lead instead of working around it badly. New words for the voice go into the lesson's own `pronounce` map (section 8).

---

## 6. Lesson format (`lesson.js`)

```js
(() => {
  const BASE = { /* entities reused by several steps */ };
  BK.lesson({
    id: 'http-methods-idempotency',          // same id as in course.js
    summary: 'One sentence (max ~30 words): what this lesson gives you.',
    minutes: 8,
    pronounce: { FastAPI: 'Fast A P I' },    // optional: how the voice should say new words
    goals: [{ text: 'What safe and idempotent mean', step: 3 }, ...],   // 4–6 goals; step = 1-based step that teaches it
    steps: [
      { short: 'Safe vs idempotent',          // 1–3 words, shown in the stepper (max 26 chars)
        kind: 'concept',                      // concept | why | how | example | compare | tradeoff | problem | mistake | interview | recap | depth
        title: 'Safe and idempotent methods', // no double quotes
        body: ['Paragraph (**bold**, *italic*, `code`).', 'Paragraph.'],   // read aloud; 1–3 paragraphs; ≤ 95 words total
        say: 'optional: different text for the voice',
        blocks: [ /* 0–3 blocks, section 6.2 */ ],
        scene: { ents: {...}, links: {...}, flows: [...] } },          // section 7
    ],
  });
})();
```

### 6.1 Step order (typical)
1. concept / why (the problem it solves) → 2–4. how (one idea per step, the picture changes each time) → example (a real case) → compare / tradeoff (if there is an "X vs Y" question) → **interview** → **recap**.
- The **interview** step must have a `say` block titled *Interview definition* (1–2 lines) and a `say` block titled *30-second answer*, plus a `qa` block with the top 2–4 asked questions (short answers).
- The **recap** step (last) must have a `checklist` block (4–5 takeaways).
- Bodies are spoken: write them as sentences, no tables or code in the body (put those in blocks).

### 6.2 Blocks (shown in the step card)
`callout {tone: insight|tip|warning|interview|mistake|real|note, title?, text}` · `table {head, rows, caption?}` · `code {lang: python|js|sql|http|bash|json, lines, caption?}` · `checklist {items}` · `steps {items}` (numbered) · `compare {left:{title, items}, right:{title, items}}` · `formula {text, note?}` · `number {value, text}` · `say {title?, text}` · `qa {items:[{q, a}]}` · `layers {items:[{title, sub?, hl?}]}` (stacked bars) · `flow {items:[...], hl:[indexes]}` (boxes with arrows) · `pre {text}`.
Keep code to ≤ 8 lines and **≤ 38 characters per line** (the step card is narrow; longer lines scroll sideways). Prefer FastAPI / Python for backend code, SQL where natural, `http` for raw requests. Show code the way it is written in real projects.

---

## 7. Scenes: drawing the isometric picture

Each step has a `scene`. The stage draws it in 3D isometric view and animates the change from the previous step. **The picture must show the idea of the step** (what moves where, what is blocked, what is reused). Look at Lesson 1 and at `notes/research` scene ideas.

### 7.1 Merging between steps
- A step's `scene` is **merged onto the previous step's scene**: entities and links you don't mention stay.
- To change an entity, give only the changed props: `api: { state: 'hl' }`. To move it, give a new `pos`.
- To remove: `id: null`. Removing an entity also removes its links and tags.
- To start from nothing: `scene: { reset: true, ents: {...} }`.
- `state`, `badge` and `flows` belong to one step only: they are **not** carried to the next step (repeat them if you want them again). No `scene` key = same picture, no flows.

### 7.2 Coordinates and layout budget
- `pos: [sx, sy]` = where the entity's base sits **on screen** (+sx right, +sy down), in units ≈ pixels. Centre the picture on `[0, 0]`.
- **Budget:** keep everything of all steps inside about **sx −380…380, sy −210…200** (labels hang ~40 below an entity; tall things rise above their pos). The camera fits all steps of the lesson at once, so one huge step shrinks every step. The test fails below 0.72× scale.
- `at: [x, y]` = world coordinates instead (+x goes down-right on screen, +y goes down-left). Handy for pipelines along the iso axes (Lesson 1, steps 4–8). Screen = `(0.866·(x−y), 0.5·(x+y))`.
- `on: 'padId'` puts an entity on top of a pad (adds the pad height). `z` lifts it further.
- Space neighbours ~90–120 units apart or their labels collide. The test reports overlapping labels; fix every one.

### 7.3 Entity types (`ents: { id: { type, ...props } }`)
Common props: `pos` | `at`, `on`, `z`, `label` (caption pill under it), `sub` (2nd line, small), `color`, `state`, `badge` (bubble above it, ≤ 10 chars), `top` (short text painted on the top face), `icon` (icon on the top face), `fs` (font size of `top`).

| type | what it is | extra props |
|---|---|---|
| `pad` | floor slab that groups things ("Clients", "Backend", "Data"); label on its back edge | `size: [w, d, h]` (default 240×160×12; keep w,d ≤ 170) |
| `zone` | dashed outline on the floor ("Private network", "Region A") | `size: [w, d]` |
| `box` | block: service, worker, gateway, load balancer, middleware gate | `size: [w, d, h]` (default 76×76×44), `icon`, `top` |
| `server` | rack server with status lights | `units` (default 3), `size: [w, d]` |
| `db` | database cylinder | `r`, `h`, `top`, `icon` |
| `cache` | in-memory cache (red pucks, bolt) | `r`, `top` |
| `queue` | tray of message cubes | `items: ['m1', {t:'m2', color:'accent'}]`, `slots`, `cell`, `itemColor` |
| `chip` | chip: GPU, "LLM", model | `size`, `top`, `icon` |
| `stack` | stack of files / batches / pages / chunks | `n`, `size: [w, d]`, `top` |
| `laptop`, `phone` | client devices | `top` (text on the laptop screen), `icon` |
| `user` | a person | (use `label` for the name) |
| `card` | upright card: request, response, JSON, token, prompt, log line, table rows | `title`, `icon`, `lines: [...]` (mono; ≤ 34 chars each, ≤ 6 lines; spaces are kept, so columns can be aligned), `mono: false`, `paper: true`, `w` |
| `cloud` | the internet / a third-party service | `top`, `w` |
| `meter` | flat bar with a fill level 0–1 (tokens in a bucket, CPU, budget) | `value`, `top`, `w` |
| `note` | free text on the stage (caption, formula, big number) | `text` (string or lines), `size: 'big'|'small'`, `tone: good|bad|accent|muted|info`, `align` |
| `tag` | callout pill with a dotted stem pointing at an entity | `of` (entity id), `text`, `num`, `dx`, `dy` (offset from the entity top; default dy −36), `tone: good|bad|accent|info` |

Colors: `sand white accent blue green red purple teal yellow pink slate ink`. Defaults suit the type. Use colour with meaning (green = good/ok, red = failure/attack, yellow = keys/tokens, blue = data, purple = routing/logic).
States (one step only): `hl` (glowing focus), `dim` (faded), `off` (grey), `good` (green glow), `bad` (red glow + shake), `busy` (lights blink).
Icons: `user users lock key bolt gear globe clock check x shield sparkle file search mail bell db server code list cloud chart phone arrow refresh box warn eye coin terminal layers filter play pause pipe brain tag hash plug sun moon`.

### 7.4 Links (wires) and flows (moving packets)
- `links: { id: { from, to, bend: 'x'|'y' (L-shaped along an iso axis) | none (straight, default), dashed, anim (moving dashes), label, color } }`.
- `flows: [ { path: ['client', 'api', 'db'], kind, label, back: { kind, label }, every, delay, speed, hold, count, gap, labels, drop, once } ]`
  - `path`: entity ids; it follows the links between them (straight line if there is no link).
  - `kind` sets the colour: `req` (blue) · `res`/`data` (orange) · `ok` (green) · `fail` (red) · `event` (purple) · `token` (yellow) · `sql` (teal) · `msg` (pink) · `job` (grey) · `auth` (amber).
  - `label` ≤ 16 chars ("GET /orders", "201", "Idempotency-Key"). No label = a dot.
  - `back`: the reply travels back along the same path. `drop: true`: the packet fades at the end and the target shakes (blocked, rejected, lost). `count` + `gap` + `labels`: a burst of packets (3 retries, 5 requests). `every` (s): repeat period; `delay` (s): start offset (use it to tell a story in order); `speed` (default 230 units/s).
  - Flows loop while the step is shown. Use them for **what moves**: requests, responses, messages, tokens, rows.

### 7.5 What makes a good picture (the reference look)
- Group with **pads**: clients / backend / data. Put things in the middle or back of a pad.
- One focus per step: highlight it (`state: 'hl'`), dim what does not matter, add a `tag` or a `card` for the key detail.
- Change something every step (add a part, move a packet, block a request, show a card). Never the same picture with only new text.
- Show the failure, then the fix (double POST → idempotency key; stale cache → invalidation).
- Cards and notes are readable text on the stage: use them for the one line that matters (a header, a JSON body, a formula), not paragraphs.

---

## 8. Voice narration

The app reads `title` + `body` aloud (and the interview `say` blocks), then moves to the next step by itself when the learner presses Play (Space). So write bodies as clear spoken English. Common acronyms (API, HTTP, JSON, SQL, JWT, CORS, ETL, LLM, RAG, …) are already handled. Add new words to the lesson's `pronounce: { Word: 'how to say it' }` (e.g. `Kafka`, `Airflow` are fine; `PySpark: 'Pie Spark'`, `OAuth2: 'oh-auth two'`).

## 9. Question bank (`questions.js`)

```js
BK.bank('<id>', {
  intro: 'One line: which lists the ranking comes from (see your research report).',
  sections: [
    { title: 'A. Most asked', note: 'Seen on real interview lists. Learn these answers well.', qs: [
      { type: 'w', tag: 'verified', pri: 'must', step: 2, src: 'roadmap.sh REST; DataCamp REST; Turing (9 of 18 lists)', q: '…', a: '…' } ] },
    { title: 'B. Concepts', qs: [ { type: 'w', tag: 'core', step: 3, q: '…', a: '…' } ] },
    { title: 'C. Scenarios', qs: [ … ] },
    { title: 'D. MCQ and true/false', qs: [
      { type: 'mcq', tag: 'mcq', step: 4, q: '…', opts: ['…', '…', '…', '…'], ans: 2, a: 'why' },
      { type: 'tf', tag: 'new', step: 5, q: '…', ans: false, a: 'why' } ] },
  ] });
```
- **15–25 questions**, most asked first. Section A = the questions from your report's ranked table that this lesson answers (tag `verified`, `src` = the source names/numbers from the report). Then concepts, scenarios (real situations), MCQ/true-false (common misconceptions).
- Answers: 1–4 sentences, interview-ready. `step` = the step that explains it. `ans` for mcq is the 0-based index.
- No padding: if the research has only 5 real questions for this topic, Section A has 5.

## 9a. Research first (every lesson, from 2026-12-30)

Before building a lesson: re-read its section in your report, then open fresh sources (at least 6: the question lists that cover it, plus official docs and practical guides) to confirm the most-asked questions, verify every fact you will state, and collect how it is done in real projects. Write `notes/research/lessons/NN-<id>.md`: sources opened, ranked questions with counts, facts with their source, practical notes, what to skip. The course is for **industry interviews and real project-building knowledge**.

## 10. Test before you hand over

1. `CDP_PORT=<your own port> node tools/test-lesson.mjs <id> <shotDir>` (shotDir inside your scratchpad or temp folder). It must end with `ERRORS: none`. Fix warnings when you can.
2. **Open and look at every step screenshot.** Check: the picture shows the step's idea, nothing is cut off or overlapping, labels are readable, packets move along sensible wires, the step card is not crowded.
3. Delete your screenshots when done. The test deletes its own browser profile.
4. Report back: lesson ids built, number of steps and questions per lesson, any engine limits you hit, and new pronunciations.
