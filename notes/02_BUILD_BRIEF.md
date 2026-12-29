# Build brief (all 5 lesson agents)

Repo: c:\Users\HARSHVARDHAN\OneDrive\Desktop\cs\backend-visual-guide  (static site; open index.html)

1. Read, in this order, completely:
   - notes/00_RULES.md (the rules: format, scene engine, question bank, testing, THE NO-OVERLOAD RULE)
   - lessons/01-backend-request-lifecycle/lesson.js and questions.js (the finished example: copy its style and quality)
   - your research report in notes/research/ (sources, ranked question table, proposed lesson outlines, skip list, key facts)
   - assets/js/course.js (your lesson ids, numbers and titles: use them exactly)
2. Build your lessons in order, one folder each: lessons/NN-<id>/lesson.js and lessons/NN-<id>/questions.js (NN = two-digit lesson number).
3. Write ONLY your own lesson folders. Never edit shared files (assets/, index.html, course.js, notes/, tools/). Never run git. Never kill msedge/Edge processes by name (other sessions use Edge too); the test tool closes its own browser.
4. Teach only what the research says is asked. One concept per lesson, 6-8 steps, <= 95 spoken words per step, 15-25 questions per bank, most-asked first, honest tags (verified only with src from your report). Facts must be supported by your report's key facts or by docs you open; if unsure, leave it out.
5. The picture matters as much as the text: every step changes the scene to show its idea (rules section 7.5). Stay inside the layout budget (rules 7.2).
6. Test each lesson: CDP_PORT=<your port> node tools/test-lesson.mjs <id> <shotDir>, where shotDir = a folder in your own scratchpad or temp directory. It must end "ERRORS: none". Then open and look at every step-NN.png and fix what looks wrong (cut-off, overlap, cramped, picture not matching the step). Re-test after fixes.
7. Phase 1: build ONLY your first lesson, test it, keep its screenshots, and stop. Reply with: lesson id, steps, questions, test result, the screenshot folder, anything in the engine that limited you, and pronunciations you added. The lead reviews it and then tells you to continue with the rest.
