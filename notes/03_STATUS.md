# Build status

Resumed 2026-12-30. The live count and per-lesson status are in the Status column of `01_ROADMAP.md` (`node tools/update-roadmap.mjs` keeps it current).

**Phase 1 (done 2026-12-30):** the 5 builders finished the lessons cut off by the pause; the lead reviewed all built lessons; 26 lessons live.

**Phase 2 (now):** the remaining 25 lessons, **one at a time, in course order**: 06, 07, 08, 09, 15, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 37, 38, 39, 40, 41, 42, 48, 49, 50, 51.
For each lesson: focused research first (`notes/research/lessons/NN-<id>.md`, rules section 9a) → build → test (ERRORS: none) → every screenshot checked → lead review → `node tools/sync-course.mjs <id>` → `node tools/update-roadmap.mjs` → commit → push → next lesson.
Builders by domain (same 5 agents, brief in `02_BUILD_BRIEF.md`): A = 06–09, B = 15, 25, 28–31, C = 22–24, 26, 27, D = 37–42, E = 48–51.

## Status, 2026-12-30 (evening)
- 48 of 51 lessons built and reviewed. GitHub has 01–42 + 43–47 (last pushed commit e1deae9, lesson 42).
- Lesson 48 is committed **locally only**: the learner paused pushing while working on another GitHub account. Push only when they say so.
- Not started: 49 tool-calling-agents, 50 guardrails-prompt-injection, 51 rag-finetuning-serving (builder E). Start only when the learner says.

## Status, 2026-12-30 (late night): COURSE COMPLETE
- All 51 lessons built, researched (notes/research/lessons/), reviewed and live on GitHub Pages.
