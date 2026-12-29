# Build status: paused 2026-12-29 (night), resume from here

Building is **paused** at the learner's request. Do not start new lessons until the learner says so.
The full table with a Status column is in `01_ROADMAP.md`.

| State | Lessons |
|---|---|
| ✅ Reviewed by the lead, marked ready, live on the site | 01, 02, 03, 10, 11, 16, 17, 18, 32, 33, 43, 44 (12) |
| 🟡 Built, lead's test passed (ERRORS: none), screenshots not yet looked at | 04, 05, 12, 13, 19, 20, 21, 34, 36, 45, 46, 47 (12) |
| 🟡 Built, lead's test interrupted | 14, 35 |
| Lesson 21 has no question bank yet; its step 1 card scrolls 234px (trim) | 21 |
| ⬜ Not started | 06–09, 15, 22–31, 37–42, 48–51 (25) |

## Next steps (in this order)
1. **The learner's last request:** switch on every built lesson and keep the table current. For each of the 14 built lessons: `CDP_PORT=<port> node tools/test-lesson.mjs <id> <shotDir>`, look at the screenshots, fix what is wrong, then `node tools/sync-course.mjs <id>`, update the Status column in `01_ROADMAP.md`, commit, push.
2. Lesson 21: write `questions.js` (research: R3 L6) and trim step 1.
3. Only when the learner says to continue building: restart 5 builders with `02_BUILD_BRIEF.md` (A = 06–09, B = 15, 25, 28–31, C = 22–24, 26, 27, D = 37–42, E = 48–51; research in `notes/research/`).

Push from this PC: personal token in an http extraheader (`gh auth token --user Harshvardhanpatil246`); the active gh account is the org one.
