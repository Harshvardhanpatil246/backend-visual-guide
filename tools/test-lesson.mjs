/*
 * Test one lesson in headless Edge, the way a learner sees it.
 *   CDP_PORT=<your own free port> node tools/test-lesson.mjs <lesson-id> [shotDir] [width] [height] [dark|light]
 * Checks: the lesson file loads and registers, every step renders with no JS errors and no scene errors,
 * the lesson follows the format rules (notes/00_RULES.md), pills on the stage do not overlap, nothing is cut
 * off, the scene is not drawn too small, the step card does not need much scrolling, and the question bank
 * is valid. With shotDir it saves one screenshot per step (step-01.png ...) to look at.
 * The browser profile lives in the temp folder and is deleted at the end.
 */
import { spawn } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';

const [id, shotDir, W = '1440', H = '900', theme = 'dark'] = process.argv.slice(2);
const port = Number(process.env.CDP_PORT);
if (!id || !port) { console.error('Usage: CDP_PORT=<port> node tools/test-lesson.mjs <lesson-id> [shotDir] [width] [height] [dark|light]'); process.exit(2); }
const repo = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const errors = [], warns = [];
const err = m => errors.push(m), warn = m => warns.push(m);

/* ---------- 1. static checks in Node ---------- */
const ctx = { BK: null, console };
vm.createContext(ctx);
vm.runInContext(readFileSync(join(repo, 'assets/js/course.js'), 'utf8') + '\nthis.COURSE = COURSE;', ctx);
const COURSE = ctx.COURSE;
const all = COURSE.modules.flatMap(m => m.lessons.map(l => ({ ...l, module: m.id })));
const meta = all.find(l => l.id === id);
if (!meta) { console.error(`"${id}" is not in assets/js/course.js`); process.exit(1); }
const dir = join(repo, 'lessons', `${String(meta.n).padStart(2, '0')}-${id}`);
const lessons = {}, banks = {};
ctx.BK = { lesson: d => { lessons[d.id] = d; }, bank: (i, d) => { banks[i] = d; } };
try { vm.runInContext(readFileSync(join(dir, 'lesson.js'), 'utf8'), ctx, { filename: 'lesson.js' }); } catch (e) { err(`lesson.js does not run: ${e.message}`); }
const L = lessons[id];
if (!L) err(`lesson.js did not call BK.lesson({ id: '${id}', ... })`);
const KINDS = ['concept', 'why', 'how', 'example', 'compare', 'tradeoff', 'problem', 'mistake', 'interview', 'recap', 'depth'];
const BLOCKS = ['callout', 'table', 'code', 'checklist', 'steps', 'seq', 'compare', 'formula', 'number', 'say', 'qa', 'layers', 'flow', 'pre'];
const words = s => String(s).split(/\s+/).filter(Boolean).length;
if (L) {
  const n = L.steps?.length || 0;
  if (n < 5 || n > 9) err(`${n} steps: use 5 to 9`);
  if (!L.summary) err('no summary'); else if (words(L.summary) > 32) warn(`summary is long (${words(L.summary)} words)`);
  if (!L.minutes) warn('no minutes');
  (L.goals || []).forEach(g => { if (!(g.step >= 1 && g.step <= n)) err(`goal "${g.text}" points to step ${g.step}, which does not exist`); });
  if (!(L.goals || []).length) err('no goals');
  L.steps.forEach((s, i) => {
    const at = `step ${i + 1}`;
    if (!s.short) err(`${at}: no short`); else if (s.short.length > 26) warn(`${at}: short "${s.short}" is long (stepper)`);
    if (!KINDS.includes(s.kind)) err(`${at}: kind "${s.kind}" (use ${KINDS.join(', ')})`);
    if (!s.title) err(`${at}: no title`);
    if (/"/.test(s.title || '')) err(`${at}: title contains a double quote`);
    const body = s.body || [];
    if (!body.length) err(`${at}: no body`);
    if (body.length > 3) err(`${at}: ${body.length} body paragraphs (max 3)`);
    const bw = body.reduce((a, p) => a + words(p), 0);
    if (bw > 95) err(`${at}: body has ${bw} words (max 95: no overload)`);
    (s.blocks || []).forEach(b => { if (!BLOCKS.includes(b.type)) err(`${at}: unknown block "${b.type}"`); });
    if ((s.blocks || []).length > 3) warn(`${at}: ${(s.blocks || []).length} blocks (aim for at most 3)`);
    if (!s.scene && i === 0) err(`${at}: the first step needs a scene`);
  });
  const iv = L.steps.find(s => s.kind === 'interview');
  if (!iv) err('no interview step');
  else if (!(iv.blocks || []).some(b => b.type === 'say')) err('the interview step needs a say block (definition + 30-second answer)');
  const last = L.steps[n - 1];
  if (last && last.kind !== 'recap') err('the last step must be kind: recap');
  if (last && !(last.blocks || []).some(b => b.type === 'checklist')) err('the recap step needs a checklist block');
}
// question bank
const bankFile = join(dir, 'questions.js');
let qCount = 0;
if (existsSync(bankFile)) {
  try { vm.runInContext(readFileSync(bankFile, 'utf8'), ctx, { filename: 'questions.js' }); } catch (e) { err(`questions.js does not run: ${e.message}`); }
  const B = banks[id];
  if (!B) err(`questions.js did not call BK.bank('${id}', {...})`);
  else {
    const seen = new Set();
    (B.sections || []).forEach((sec, si) => (sec.qs || []).forEach((q, qi) => {
      const at = `bank ${si + 1}.${qi + 1}`; qCount++;
      if (!['w', 'mcq', 'tf'].includes(q.type)) err(`${at}: type "${q.type}" (use w, mcq, tf)`);
      if (!q.q) err(`${at}: no question`); if (!q.a) err(`${at}: no answer/explanation`);
      if (!['verified', 'core', 'mcq', 'new'].includes(q.tag)) err(`${at}: tag "${q.tag}" (use verified, core, mcq, new)`);
      if (q.tag === 'verified' && !q.src) err(`${at}: verified needs src`);
      if (q.type === 'mcq' && (!Array.isArray(q.opts) || q.opts.length < 3 || !(q.ans >= 0 && q.ans < q.opts.length))) err(`${at}: mcq needs opts (3+) and ans (0-based index)`);
      if (q.type === 'tf' && typeof q.ans !== 'boolean') err(`${at}: tf needs ans: true/false`);
      if (q.step != null && L && !(q.step >= 1 && q.step <= L.steps.length)) err(`${at}: step ${q.step} does not exist`);
      if (q.pri && !['must', 'imp', 'aware'].includes(q.pri)) err(`${at}: pri "${q.pri}"`);
      const k = String(q.q).toLowerCase().replace(/\W+/g, ' ').trim(); if (seen.has(k)) err(`${at}: duplicate question`); seen.add(k);
    }));
    if (meta.q !== qCount) warn(`course.js says q: ${meta.q}, the bank has ${qCount}`);
  }
} else warn('no questions.js yet');

/* ---------- 2. in the browser ---------- */
const EDGE = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const prof = join(tmpdir(), `bk-test-${port}-${Date.now()}`);
mkdirSync(prof, { recursive: true });
const proc = spawn(EDGE, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--no-first-run', '--mute-audio', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let ws, seq = 0; const pend = {};
const send = (m, p = {}) => new Promise(r => { const i = ++seq; pend[i] = r; ws.send(JSON.stringify({ id: i, method: m, params: p })); });
const ev = async e => { const r = await send('Runtime.evaluate', { expression: e, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || 'eval failed'); return r.result?.value; };
const cleanup = () => { try { ws && ws.close(); } catch (_) {} proc.kill(); setTimeout(() => { try { rmSync(prof, { recursive: true, force: true }); } catch (_) {} }, 800); };
try {
  let t;
  for (let i = 0; i < 160 && !t; i++) { for (const h of ['127.0.0.1', '[::1]']) { try { t = (await (await fetch(`http://${h}:${port}/json`)).json()).find(x => x.type === 'page'); if (t) break; } catch (_) {} } if (!t) await sleep(250); }
  if (!t) throw new Error('Edge did not start (is the port free?)');
  ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise(r => ws.onopen = r);
  ws.onmessage = m => { const d = JSON.parse(m.data);
    if (d.id && pend[d.id]) { pend[d.id](d.result || d); delete pend[d.id]; }
    if (d.method === 'Runtime.exceptionThrown') err('JS: ' + (d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text).split('\n')[0]);
    if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') err('console: ' + d.params.args.map(a => a.value ?? a.description).join(' '));
    if (d.method === 'Log.entryAdded' && d.params.entry.level === 'error' && !/favicon|fonts\.g/.test(d.params.entry.url || '')) err('load: ' + d.params.entry.text + ' ' + (d.params.entry.url || ''));
  };
  await send('Runtime.enable'); await send('Page.enable'); await send('Log.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: +W, height: +H, deviceScaleFactor: 1, mobile: +W < 700 });
  const base = pathToFileURL(join(repo, 'index.html')).href;
  await send('Page.navigate', { url: base });
  for (let i = 0; i < 80; i++) { await sleep(250); try { if (await ev(`document.readyState === 'complete' && typeof P !== 'undefined'`)) break; } catch (_) {} }
  await ev(`localStorage.setItem('bk-theme', '"${theme}"'); localStorage.setItem('bk-voice', 'false'); localStorage.setItem('bk-dev', 'true'); localStorage.setItem('bk-rate', '4'); 1`);
  await send('Page.navigate', { url: 'about:blank' }); await sleep(300);   // a real reload, so the app starts with the settings above
  await send('Page.navigate', { url: `${base}#/learn/${id}/1` });
  let nSteps = 0;
  for (let i = 0; i < 80 && !nSteps; i++) { await sleep(250); try { nSteps = await ev(`typeof P !== 'undefined' && P.l ? P.l.steps.length : 0`); } catch (_) {} }
  if (!nSteps) throw new Error('the lesson did not open in the browser');
  if (shotDir) mkdirSync(shotDir, { recursive: true });
  for (let k = 1; k <= nSteps; k++) {
    await ev(`location.hash = '#/learn/${id}/${k}'; 1`);
    await sleep(1500);
    const r = await ev(`(() => {
      const out = { over: [], cut: [], scale: 0, scroll: 0 };
      const svg = document.querySelector('.stage-svg'); if (!svg) return out;
      out.scale = svg.getScreenCTM().a;
      const sb = document.querySelector('.stage').getBoundingClientRect();
      const boxes = [];
      document.querySelectorAll('.layer-caps .pill > rect, .layer-tags .pill > rect, .layer-tags .note-text, .wire-pill > rect').forEach(el => {
        const b = el.getBoundingClientRect(); if (!b.width) return;
        const g = el.closest('[data-id]') || el.parentNode; const txt = (el.parentNode.textContent || el.textContent || '').trim().slice(0, 28);
        boxes.push({ b, txt });
        if (b.left < sb.left - 2 || b.right > sb.right + 2 || b.top < sb.top - 2 || b.bottom > sb.bottom + 2) out.cut.push(txt);
      });
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
        const a = boxes[i].b, b = boxes[j].b;
        const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (w > 3 && h > 3) out.over.push(boxes[i].txt + ' <> ' + boxes[j].txt);
      }
      document.querySelectorAll('.layer-ents .ent, .layer-floor .ent').forEach(el => { const b = el.getBoundingClientRect();
        if (b.width && (b.left < sb.left - 2 || b.right > sb.right + 2 || b.top < sb.top - 2 || b.bottom > sb.bottom + 2)) out.cut.push('entity ' + el.dataset.id); });
      const v = document.querySelector('.step-card__view'); out.scroll = v ? v.scrollHeight - v.clientHeight : 0;
      return out; })()`);
    if (r.over.length) err(`step ${k}: overlapping labels: ${[...new Set(r.over)].join(' | ')}`);
    if (r.cut.length) err(`step ${k}: cut off by the stage edge: ${[...new Set(r.cut)].join(', ')}`);
    if (r.scale && r.scale < 0.72) err(`step ${k}: scene drawn at ${r.scale.toFixed(2)}x: too small to read; make the scene more compact (about 760 x 460 units)`);
    else if (r.scale && r.scale < 0.85) warn(`step ${k}: scene drawn at ${r.scale.toFixed(2)}x; more compact reads better`);
    const kindK = await ev(`P.l.steps[${k - 1}].kind`);
    if (r.scroll > (kindK === 'interview' ? 420 : 160)) warn(`step ${k}: the step card scrolls ${r.scroll}px at ${W}x${H}: trim text or blocks`);
    if (shotDir) { await sleep(900); const s = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(shotDir, `step-${String(k).padStart(2, '0')}.png`), Buffer.from(s.data, 'base64')); }
  }
  // autoplay reaches the end (voice off: timed)
  await ev(`location.hash = '#/learn/${id}/${nSteps - 1}'; 1`); await sleep(900);
  await ev(`(() => { const b = document.querySelector('[data-play]'); b.click(); return 1; })()`);
  let reached = false; for (let i = 0; i < 60 && !reached; i++) { await sleep(500); reached = await ev(`P.i === P.l.steps.length - 1`); }
  if (!reached) err('autoplay did not move to the last step');
  await ev(`document.querySelector('[data-play]').click(); 1`);
  // exercises page renders
  if (existsSync(bankFile)) { await ev(`location.hash = '#/exercises/${id}'; 1`); let nq = 0; for (let i = 0; i < 60 && nq !== qCount; i++) { await sleep(250); nq = await ev(`document.querySelectorAll('.q').length`); } if (nq !== qCount) err(`exercises page shows ${nq} questions, the bank has ${qCount}`); }
} catch (e) { err(e.message); }
cleanup();
console.log(`Lesson ${id}: ${L ? L.steps.length : 0} steps, ${qCount} questions`);
warns.forEach(w => console.log('  warn: ' + w));
errors.forEach(e => console.log('  ERROR: ' + e));
console.log(errors.length ? `ERRORS: ${errors.length}` : 'ERRORS: none');
setTimeout(() => process.exit(errors.length ? 1 : 0), 1000);
