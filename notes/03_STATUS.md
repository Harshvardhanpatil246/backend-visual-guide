# Build status (paused 2026-12-29, 22:55 IST, at the learner's request)

Building is **paused**. Do not start new lessons until the learner says so.

| State | Lessons |
|---|---|
| Reviewed by the lead, marked ready, live on the site | 01, 02, 03, 10, 11, 16, 17, 18, 32, 33, 43, 44 |
| Finished and passed the builder's test, **not yet reviewed** by the lead (not marked ready) | 04, 12, 13, 19, 20, 34, 35, 45, 46 |
| Cut off while being built or tested: re-test, finish, review | 05, 14, 21 (no question bank yet), 36, 47 |
| Not started | 06–09, 15, 22–31, 37–42, 48–51 |

## To resume
1. Review the 9 finished lessons: `CDP_PORT=<port> node tools/test-lesson.mjs <id> <shotDir>`, look at every screenshot, then `node tools/sync-course.mjs <id>` to mark ready, commit, push.
2. Finish 05, 14, 21, 36, 47 (re-run the test; lesson 21 needs its `questions.js`).
3. Start builders again with `notes/02_BUILD_BRIEF.md` (assignments: A = 05–09, B = 14, 15, 25, 28–31, C = 21–24, 26, 27, D = 36–42, E = 47–51; research in `notes/research/`).
