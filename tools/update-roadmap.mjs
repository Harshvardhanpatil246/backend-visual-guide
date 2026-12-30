/*
 * Lead tool: rewrite the Status column of notes/01_ROADMAP.md from assets/js/course.js and the lesson folders.
 *   node tools/update-roadmap.mjs
 * ✅ Live = marked ready in course.js · 🟡 Built, review pending = folder exists, not ready · ⬜ Not started.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(readFileSync(join(repo, 'assets/js/course.js'), 'utf8') + '\nthis.COURSE = COURSE;', ctx);
const lessons = ctx.COURSE.modules.flatMap(m => m.lessons);
const status = {};
let live = 0, built = 0, todo = 0;
for (const l of lessons) {
  const dir = join(repo, 'lessons', `${String(l.n).padStart(2, '0')}-${l.id}`);
  if (l.ready) { status[l.n] = `✅ Live (${l.q || 0} questions)`; live++; }
  else if (existsSync(join(dir, 'lesson.js'))) { status[l.n] = '🟡 Built, review pending'; built++; }
  else { status[l.n] = '⬜ Not started'; todo++; }
}
const p = join(repo, 'notes/01_ROADMAP.md');
let s = readFileSync(p, 'utf8');
s = s.split('\n').map(line => {
  const m = line.match(/^\| (\d\d) \|/);
  if (!m) return line;
  const cells = line.split('|');           // ['', ' 01 ', ' title ', ..., ' status ', '']
  cells[cells.length - 2] = ' ' + status[+m[1]] + ' ';
  return cells.join('|');
}).join('\n');
const today = new Date().toISOString().slice(0, 10);
s = s.replace(/^Status on .*$/m, `Status on ${today}: ${live} live, ${built} built and waiting for review, ${todo} not started.`);
writeFileSync(p, s);
console.log(`${live} live, ${built} built, ${todo} not started`);
