/*
 * Lead tool: mark lessons ready in assets/js/course.js and set their question counts.
 *   node tools/sync-course.mjs [id ...]      (no ids = every lesson folder that has lesson.js)
 * A lesson is marked ready only when lesson.js registers itself; q = number of questions in questions.js.
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const coursePath = join(repo, 'assets/js/course.js');
let src = readFileSync(coursePath, 'utf8');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(src + '\nthis.COURSE = COURSE;', ctx);
const all = ctx.COURSE.modules.flatMap(m => m.lessons);
const want = process.argv.slice(2);
let changed = 0;
for (const l of all) {
  if (want.length && !want.includes(l.id)) continue;
  const dir = join(repo, 'lessons', `${String(l.n).padStart(2, '0')}-${l.id}`);
  if (!existsSync(join(dir, 'lesson.js'))) continue;
  const reg = {}; const c = { BK: { lesson: d => { reg.l = d; }, bank: (i, d) => { reg.b = d; } } }; vm.createContext(c);
  try { vm.runInContext(readFileSync(join(dir, 'lesson.js'), 'utf8'), c); } catch (e) { console.log(`skip ${l.id}: lesson.js error ${e.message}`); continue; }
  if (!reg.l) { console.log(`skip ${l.id}: lesson.js did not register`); continue; }
  let q = 0;
  if (existsSync(join(dir, 'questions.js'))) { try { vm.runInContext(readFileSync(join(dir, 'questions.js'), 'utf8'), c); q = (reg.b?.sections || []).reduce((a, s) => a + (s.qs || []).length, 0); } catch (e) { console.log(`warn ${l.id}: questions.js error ${e.message}`); } }
  const re = new RegExp(`(\\{ n: ${l.n}, id: '${l.id}', title: '(?:[^'\\\\]|\\\\.)*', priority: '\\w+',)(?: ready: \\w+, q: \\d+,)?`);
  const before = src;
  src = src.replace(re, `$1 ready: true, q: ${q},`);
  if (src !== before) { changed++; console.log(`ready ${String(l.n).padStart(2, '0')} ${l.id}: ${reg.l.steps.length} steps, ${q} questions`); }
  else console.log(`could not find the course.js entry for ${l.id}`);
}
writeFileSync(coursePath, src);
console.log(`${changed} lesson(s) updated`);
