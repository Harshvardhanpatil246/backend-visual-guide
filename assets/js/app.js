/*
 * Backend Visual Guide: the app (router, sidebar, lesson player, voice, exercises, reference, search).
 * Lessons register themselves with BK.lesson({...}); question banks with BK.bank(id, {...}).
 */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pad2 = n => String(n).padStart(2, '0');
  const store = { get(k, d) { try { const v = localStorage.getItem('bk-' + k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem('bk-' + k, JSON.stringify(v)); } catch (_) {} } };
  const ic = (name, size = 18, cls = '') => { const p = Iso.ICON_PATHS[name]; return p ? `<svg class="icon ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>` : ''; };
  const md = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
  const PRI = { must: ['Must learn', '#e0574f'], imp: ['Important', '#e0a83a'], aware: ['Awareness', '#56b37c'] };
  const KINDS = { concept: 'Concept', why: 'Why it matters', how: 'How it works', example: 'Example', compare: 'Compare', tradeoff: 'Trade-off', problem: 'Problem', mistake: 'Common mistake', interview: 'Interview', recap: 'Recap', depth: 'Deep dive' };

  /* ---------- registry ---------- */
  const BK = window.BK = { lessons: {}, banks: {},
    lesson(def) { BK.lessons[def.id] = def; },
    bank(id, def) { BK.banks[id] = def; } };
  const DEV = store.get('dev', false); // lesson builders: localStorage['bk-dev'] = 'true' opens lessons that are not marked ready
  const ALL = []; COURSE.modules.forEach((m, mi) => m.lessons.forEach(l => { l.module = m; l.mi = mi; if (DEV) l.ready = true; ALL.push(l); }));
  const byId = id => ALL.find(l => l.id === id);
  const dir = l => `lessons/${pad2(l.n)}-${l.id}/`;
  const scripts = {};
  const load = src => scripts[src] || (scripts[src] = new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete scripts[src]; no(new Error('Could not load ' + src)); }; document.head.appendChild(s); }));
  const loadLesson = l => BK.lessons[l.id] ? Promise.resolve(BK.lessons[l.id]) : load(dir(l) + 'lesson.js').then(() => BK.lessons[l.id]);
  const loadBank = l => BK.banks[l.id] ? Promise.resolve(BK.banks[l.id]) : load(dir(l) + 'questions.js').then(() => BK.banks[l.id]);

  /* ---------- progress ---------- */
  const prog = store.get('progress', {});
  const isDone = id => !!(prog[id] && prog[id].done);
  function mark(id, step, total) { const p = prog[id] || (prog[id] = { max: 0 }); p.max = Math.max(p.max, step); if (step >= total - 1) p.done = true; store.set('progress', prog); }

  /* ---------- theme ---------- */
  const root = document.documentElement;
  function setTheme(t) { root.setAttribute('data-theme', t); store.set('theme', t); const b = $('[data-theme-toggle]'); if (b) b.innerHTML = t === 'dark' ? ic('sun', 17) : ic('moon', 17); }

  /* ---------- voice ---------- */
  const SAY = [
    [/\bAPIs\b/g, 'A P Is'], [/\bAPI\b/g, 'A P I'], [/\bJSON\b/g, 'Jason'], [/\bNoSQL\b/g, 'no sequel'], [/\bSQL\b/g, 'sequel'], [/\bHTTPS\b/g, 'H T T P S'], [/\bHTTP\/2\b/g, 'H T T P 2'], [/\bHTTP\b/g, 'H T T P'],
    [/\bURLs\b/g, 'U R Ls'], [/\bURL\b/g, 'U R L'], [/\bURIs?\b/g, 'U R I'], [/\bRESTful\b/g, 'restful'], [/\bREST\b/g, 'rest'], [/\bCRUD\b/g, 'crud'], [/\bJWTs\b/g, 'J W Ts'], [/\bJWT\b/g, 'J W T'],
    [/\bOAuth\b/g, 'oh-auth'], [/\bOIDC\b/g, 'O I D C'], [/\bSSO\b/g, 'S S O'], [/\bCORS\b/g, 'cors'], [/\bCSRF\b/g, 'C S R F'], [/\bXSS\b/g, 'X S S'], [/\bTLS\b/g, 'T L S'], [/\bSSL\b/g, 'S S L'],
    [/\bDNS\b/g, 'D N S'], [/\bTCP\b/g, 'T C P'], [/\bUDP\b/g, 'U D P'], [/\bCDNs?\b/g, 'C D N'], [/\bTTL\b/g, 'T T L'], [/\bLRU\b/g, 'L R U'], [/\bLFU\b/g, 'L F U'], [/\bDB\b/g, 'database'],
    [/\bETL\b/g, 'E T L'], [/\bELT\b/g, 'E L T'], [/\bCDC\b/g, 'C D C'], [/\bOLTP\b/g, 'O L T P'], [/\bOLAP\b/g, 'O L A P'], [/\bLLMs\b/g, 'L L Ms'], [/\bLLM\b/g, 'L L M'], [/\bRAG\b/g, 'rag'],
    [/\bGPUs?\b/g, 'G P U'], [/\bCPUs?\b/g, 'C P U'], [/\bgRPC\b/g, 'G R P C'], [/\bRPC\b/g, 'R P C'], [/\bSSE\b/g, 'S S E'], [/\bUI\b/g, 'U I'], [/\bIDs\b/g, 'I Ds'], [/\bID\b/g, 'I D'], [/\bMVC\b/g, 'M V C'],
    [/\bORMs?\b/g, 'O R M'], [/\bCI\/CD\b/g, 'C I C D'], [/\bK8s\b/g, 'kubernetes'], [/\bSLAs?\b/g, 'S L A'], [/\bSLOs?\b/g, 'S L O'], [/\bSLIs?\b/g, 'S L I'], [/\bMCP\b/g, 'M C P'], [/\bAI\b/g, 'A I'], [/\bML\b/g, 'M L'],
    [/\bDAGs\b/g, 'dags'], [/\bDAG\b/g, 'dag'], [/\bYAML\b/g, 'yamel'], [/\bXML\b/g, 'X M L'], [/\bHTML\b/g, 'H T M L'], [/\bVMs\b/g, 'V Ms'], [/\bVM\b/g, 'V M'], [/\bOS\b/g, 'O S'], [/\bI\/O\b/g, 'I O'],
    [/\bGET\b/g, 'get'], [/\bPOST\b/g, 'post'], [/\bPUT\b/g, 'put'], [/\bPATCH\b/g, 'patch'], [/\bDELETE\b/g, 'delete'], [/\bHEAD\b/g, 'head'], [/\bOPTIONS\b/g, 'options'], [/\bSOAP\b/g, 'soap'], [/\bACID\b/g, 'acid'],
    [/(\d)\s?ms\b/g, '$1 milliseconds'], [/\bp(\d\d)\b/g, 'P $1'], [/\be\.g\./g, 'for example'], [/\bi\.e\./g, 'that is'], [/\bvs\.?\b/g, 'versus'], [/→/g, ' to '], [/&/g, ' and '], [/\bQPS\b/g, 'Q P S'], [/\bRPS\b/g, 'R P S'],
  ];
  const Voice = {
    on: store.get('voice', true), rate: store.get('rate', 1), name: store.get('voice-name', ''), voices: [], token: 0, extra: [],
    ok: 'speechSynthesis' in window,
    init() { if (!this.ok) return; const f = () => { this.voices = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); renderVoiceMenu(); }; f(); speechSynthesis.onvoiceschanged = f; },
    pick() { const v = this.voices; return v.find(x => x.name === this.name) || v.find(x => /en[-_]IN/i.test(x.lang)) || v.find(x => /en[-_]GB/i.test(x.lang)) || v.find(x => /en[-_]US/i.test(x.lang)) || v[0] || null; },
    text(s) { let t = String(s).replace(/`([^`]+)`/g, '$1').replace(/\*\*?([^*]+)\*\*?/g, '$1');
      for (const [k, v] of this.extra) t = t.replace(k, v);
      for (const [k, v] of SAY) t = t.replace(k, v); return t; },
    speak(s, done) {
      const tok = ++this.token; const text = this.text(s);
      if (!this.ok || !this.on || !this.voices.length) { const ms = Math.max(2500, text.split(/\s+/).length / 2.6 * 1000 / this.rate); this.timer = setTimeout(() => tok === this.token && done && done(), ms); return; }
      speechSynthesis.cancel();
      const parts = text.match(/[^.!?]+[.!?]*\s*/g) || [text]; const chunks = [];
      parts.forEach(p => { if (chunks.length && (chunks[chunks.length - 1] + p).length < 220) chunks[chunks.length - 1] += p; else chunks.push(p); });
      const voice = this.pick();
      chunks.forEach((c, i) => { const u = new SpeechSynthesisUtterance(c.trim()); if (voice) { u.voice = voice; u.lang = voice.lang; } u.rate = this.rate;
        if (i === chunks.length - 1) u.onend = () => tok === this.token && done && done();
        u.onerror = e => { if (e.error !== 'interrupted' && e.error !== 'canceled' && tok === this.token && i === chunks.length - 1) done && done(); };
        speechSynthesis.speak(u); });
    },
    stop() { this.token++; clearTimeout(this.timer); if (this.ok) speechSynthesis.cancel(); },
  };
  function renderVoiceMenu() {
    const m = $('#voice-menu'); if (!m) return;
    const cur = Voice.pick();
    m.innerHTML = `<div class="row"><b>Voice narration</b><label style="margin:0;display:flex;gap:6px;align-items:center;color:var(--ink)"><input type="checkbox" data-v-on ${Voice.on ? 'checked' : ''}> On</label></div>
      <label>Voice</label><select data-v-name>${Voice.voices.length ? Voice.voices.map(v => `<option ${cur && v.name === cur.name ? 'selected' : ''}>${esc(v.name)}</option>`).join('') : '<option>No voices found in this browser</option>'}</select>
      <label>Speed: <span data-v-rate-t>${Voice.rate.toFixed(2)}×</span></label><input type="range" min="0.7" max="1.4" step="0.05" value="${Voice.rate}" data-v-rate>
      <p style="margin:10px 0 0;font-size:12.5px;color:var(--ink-muted)">Press <kbd>Space</kbd> in a lesson to play: it reads each step aloud and moves on by itself. Indian-English voices are picked first when the browser has them.</p>`;
    $('[data-v-on]', m).onchange = e => { Voice.on = e.target.checked; store.set('voice', Voice.on); updateVoiceBtn(); };
    $('[data-v-name]', m).onchange = e => { Voice.name = e.target.value; store.set('voice-name', Voice.name); };
    $('[data-v-rate]', m).oninput = e => { Voice.rate = +e.target.value; store.set('rate', Voice.rate); $('[data-v-rate-t]', m).textContent = Voice.rate.toFixed(2) + '×'; };
  }
  function updateVoiceBtn() { const b = $('[data-voice]'); if (b) { b.setAttribute('aria-pressed', Voice.on); b.title = Voice.on ? 'Voice narration: on' : 'Voice narration: off'; } }

  /* ---------- sidebar ---------- */
  const open = new Set();
  function renderSidebar(curId) {
    const sb = $('#sidebar'); const cur = curId && byId(curId);
    if (cur) open.add(cur.module.id);
    const done = ALL.filter(l => isDone(l.id)).length;
    sb.innerHTML = `<div class="tree-root">${ic('layers', 17)}<span>Course</span><small>${ALL.length} lessons</small></div>
      <nav class="toc">${COURSE.modules.map((m, mi) => `<section class="toc-chapter${open.has(m.id) ? ' is-open' : ''}${cur && cur.module === m ? ' is-active' : ''}" data-mod="${m.id}">
        <button class="toc-chapter__head" type="button"><svg class="icon toc-chapter__chev" viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>${ic(m.icon || 'box', 16)}<span class="toc-chapter__title">${pad2(mi + 1)}. ${esc(m.title)}</span><span class="toc-chapter__count">${m.lessons.filter(l => isDone(l.id)).length}/${m.lessons.length}</span></button>
        <ul class="toc-chapter__lessons">${m.lessons.map(l => `<li class="toc-lesson${l.ready ? '' : ' is-soon'}${isDone(l.id) ? ' is-done' : ''}${curId === l.id ? ' is-current' : ''}"><a href="#/learn/${l.id}/1"><span class="toc-mark"></span><span>${esc(l.title)}</span><i class="pri pri--${l.priority}" title="${(PRI[l.priority] || [''])[0]}"></i></a></li>`).join('')}</ul></section>`).join('')}</nav>
      <div class="course-progress"><span>Progress</span><span class="meter"><i style="width:${(done / ALL.length * 100).toFixed(1)}%"></i></span><small>${done} / ${ALL.length}</small></div>`;
    $$('.toc-chapter__head', sb).forEach(b => b.onclick = () => { const s = b.parentElement; s.classList.toggle('is-open'); s.classList.contains('is-open') ? open.add(s.dataset.mod) : open.delete(s.dataset.mod); });
    const c = $('.toc-lesson.is-current', sb); if (c) c.scrollIntoView({ block: 'nearest' });
  }
  function setTab(t) { $$('.topnav__item').forEach(a => a.classList.toggle('is-active', a.dataset.tab === t)); }

  /* ---------- blocks ---------- */
  const KW = {
    python: 'def|return|if|else|elif|for|while|in|import|from|as|class|with|async|await|try|except|raise|None|True|False|and|or|not|yield|lambda|pass',
    js: 'const|let|var|function|return|if|else|for|while|await|async|new|class|import|from|export|try|catch|throw|null|true|false|of|in',
    sql: 'SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|JOIN|LEFT|RIGHT|INNER|ON|GROUP|BY|ORDER|LIMIT|OFFSET|AND|OR|NOT|NULL|AS|CREATE|TABLE|INDEX|BEGIN|COMMIT|ROLLBACK|COUNT|DISTINCT|HAVING|UNION|PRIMARY|KEY|FOR',
    http: 'GET|POST|PUT|PATCH|DELETE|HEAD|OPTIONS|HTTP',
    bash: 'curl|docker|git|npm|pip|python|cd|export|kubectl|echo',
  };
  function hl(line, lang) {
    const kw = KW[lang === 'javascript' || lang === 'ts' ? 'js' : lang] || '';
    const cm = lang === 'python' || lang === 'bash' || lang === 'yaml' ? '#' : lang === 'sql' ? '--' : (lang === 'js' || lang === 'javascript' || lang === 'ts') ? '//' : null;
    let code = line, com = '';
    if (cm) { const i = line.indexOf(cm); if (i >= 0 && !/["'][^"']*$/.test(line.slice(0, i))) { code = line.slice(0, i); com = line.slice(i); } }
    const re = new RegExp(`("(?:[^"\\\\]|\\\\.)*"|'(?:[^'\\\\]|\\\\.)*')|(\\b\\d+(?:\\.\\d+)?\\b)${kw ? `|(\\b(?:${kw})\\b)` : ''}`, 'g');
    let out = '', last = 0, m;
    while ((m = re.exec(code))) { out += esc(code.slice(last, m.index)); out += m[1] ? `<span class="s">${esc(m[1])}</span>` : m[2] ? `<span class="n">${m[2]}</span>` : `<span class="k">${esc(m[3])}</span>`; last = re.lastIndex; }
    out += esc(code.slice(last));
    return out + (com ? `<span class="c">${esc(com)}</span>` : '');
  }
  function block(b) {
    switch (b.type) {
      case 'callout': return `<div class="blk blk-callout tone-${b.tone || 'note'}">${b.title ? `<b class="t">${esc(b.title)}</b>` : `<b class="t">${esc({ insight: 'Key idea', tip: 'Tip', warning: 'Watch out', interview: 'Interview tip', mistake: 'Common mistake', real: 'In real life', note: 'Note' }[b.tone || 'note'])}</b>`}${md(b.text)}</div>`;
      case 'table': return `<div class="blk"><table class="blk-table">${b.head ? `<tr>${b.head.map(h => `<th>${md(h)}</th>`).join('')}</tr>` : ''}${b.rows.map(r => `<tr>${r.map(c => `<td>${md(c)}</td>`).join('')}</tr>`).join('')}</table>${b.caption ? `<div class="blk-cap">${md(b.caption)}</div>` : ''}</div>`;
      case 'code': return `<div class="blk"><pre class="blk-code">${(b.lines || []).map(l => hl(l, b.lang || '')).join('\n')}</pre>${b.caption ? `<div class="blk-cap">${md(b.caption)}</div>` : ''}</div>`;
      case 'checklist': return `<ul class="blk-check">${b.items.map(i => `<li><span>${md(i)}</span></li>`).join('')}</ul>`;
      case 'steps': case 'seq': return `<ol class="blk-seq">${b.items.map(i => `<li><span>${md(i)}</span></li>`).join('')}</ol>`;
      case 'compare': return `<div class="blk blk-compare"><div><h4>${md(b.left.title)}</h4><ul>${b.left.items.map(i => `<li>${md(i)}</li>`).join('')}</ul></div><div><h4>${md(b.right.title)}</h4><ul>${b.right.items.map(i => `<li>${md(i)}</li>`).join('')}</ul></div></div>`;
      case 'formula': return `<div class="blk blk-formula">${md(b.text)}${b.note ? `<small>${md(b.note)}</small>` : ''}</div>`;
      case 'number': return `<div class="blk blk-number"><b>${esc(b.value)}</b><span>${md(b.text)}</span></div>`;
      case 'say': return `<div class="blk blk-say"><b class="t">${ic('user', 14)} ${esc(b.title || 'Say it like this')}</b><p>${md(b.text)}</p></div>`;
      case 'qa': return `<div class="blk blk-qa">${b.items.map(i => `<details><summary>${md(i.q)}</summary><div>${md(i.a)}</div></details>`).join('')}</div>`;
      case 'layers': return `<div class="blk blk-layers">${b.items.map(i => `<div class="${i.hl ? 'is-hl' : ''}"><span>${md(i.title)}</span>${i.sub ? `<small>${md(i.sub)}</small>` : ''}</div>`).join('')}</div>`;
      case 'flow': return `<div class="blk blk-flow">${b.items.map((i, k) => `${k ? '<span class="a">→</span>' : ''}<span class="n${(b.hl || []).includes(k) ? ' is-hl' : ''}">${md(i)}</span>`).join('')}</div>`;
      case 'pre': return `<pre class="blk blk-pre">${esc(b.text)}</pre>`;
      default: console.error('[block] unknown block type: ' + b.type); return '';
    }
  }

  /* ---------- lesson player ---------- */
  const P = window.P = { l: null, meta: null, i: 0, playing: false, stage: null };
  function lessonShell(meta, L) {
    const view = $('#view'); view.className = 'view is-lesson';
    const pri = PRI[meta.priority] || PRI.imp;
    view.innerHTML = `
      <section class="lesson">
        <div class="lesson__top">
          <div class="lesson__intro"><h1 class="lesson__title">${esc(meta.title)}</h1><p class="lesson__summary">${md(L.summary || '')}</p></div>
          <nav class="crumbs" aria-label="Breadcrumb"><a href="#/">${ic('layers', 14)} Tutorials</a><a class="is-current" href="#/learn/${meta.module.lessons[0].id}/1">${ic(meta.module.icon || 'box', 14)} ${esc(meta.module.title)}</a><span class="prio-chip"><i style="background:${pri[1]}"></i>${pri[0]}</span></nav>
        </div>
        <div class="stage" id="stage"></div>
        <div class="stage__hud"><button class="hud-btn" data-replay title="Replay this step">${ic('refresh', 14)} Replay step</button></div>
      </section>
      <aside class="rail" aria-label="Step">
        <section class="card step-card"><header class="step-card__head"><span data-count></span><span data-kind></span></header><div class="step-card__view" aria-live="polite"></div></section>
        <section class="card learn-card"><h3 class="learn-card__title">${ic('search', 16)}<span>You'll learn</span><small data-goals-n></small></h3><ol class="goals"></ol></section>
      </aside>
      <footer class="lessonbar">
        <div class="lessonbar__meta"><span class="lessonbar__icon">${ic(meta.module.icon || 'box', 20)}</span><span class="lessonbar__text"><small>Lesson ${meta.n} of ${ALL.length} · ${L.minutes || 8} min</small><strong>${esc(meta.title)}</strong></span></div>
        <nav class="stepper" aria-label="Steps"></nav>
        <div class="lessonbar__nav"><button class="btn" data-go="prev">${ic('arrow', 16, '')}<span>Previous</span></button><button class="btn btn--play" data-play title="Play with voice (Space)">${ic('play', 15)}<span>Play</span></button><button class="btn btn--primary" data-go="next"><span>Next</span>${ic('arrow', 16)}</button></div>
      </footer>`;
    $('[data-go=prev] .icon', view).style.transform = 'scaleX(-1)';
    P.stage = new Iso.Stage($('#stage'));
    const errs = P.stage.load(L);
    if (errs.length) { window.__bkErrors = (window.__bkErrors || []).concat(errs); }
    if (L.pronounce) Voice.extra = Object.entries(L.pronounce).map(([k, v]) => [new RegExp(`\\b${k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'g'), v]); else Voice.extra = [];
    $('[data-go=prev]', view).onclick = () => step(P.i - 1, true);
    $('[data-go=next]', view).onclick = () => next(true);
    $('[data-play]', view).onclick = () => togglePlay();
    $('[data-replay]', view).onclick = () => { P.stage.go(P.i, false); requestAnimationFrame(() => { P.stage.load(L); P.stage.go(P.i, true); }); };
  }
  function renderStep(dirn) {
    const L = P.l, st = L.steps[P.i], n = L.steps.length, view = $('#view');
    $('[data-count]', view).textContent = `Step ${P.i + 1} of ${n}`;
    $('[data-kind]', view).innerHTML = `<span class="kind kind--${st.kind || 'concept'}">${esc(KINDS[st.kind] || 'Concept')}</span>`;
    const body = (st.body || []).map(p => `<p>${md(p)}</p>`).join('');
    const bank = P.meta.q ? `<a class="btn" style="margin-top:14px" href="#/exercises/${P.meta.id}">${ic('check', 15)} Practice: ${P.meta.q} questions</a>` : '';
    $('.step-card__view', view).innerHTML = `<div class="step-card__content" style="--slide:${dirn < 0 ? -28 : 28}px"><h2 class="step-card__title">${md(st.title)}</h2><div class="step-card__body">${body}</div>${(st.blocks || []).map(block).join('')}${P.i === n - 1 ? bank : ''}</div>`;
    $('.step-card__view', view).scrollTop = 0;
    const goals = L.goals || [];
    $('.goals', view).innerHTML = goals.map(g => `<li class="goal${P.i + 1 >= g.step ? ' is-done' : ''}" data-step="${g.step}"><span class="goal__mark">${P.i + 1 >= g.step ? ic('check', 10) : ''}</span><span>${md(g.text)}</span></li>`).join('');
    $('[data-goals-n]', view).textContent = `${goals.filter(g => P.i + 1 >= g.step).length}/${goals.length}`;
    $$('.goal', view).forEach(g => g.onclick = () => step(+g.dataset.step - 1, true));
    $('.stepper', view).innerHTML = L.steps.map((s, k) => `<a href="#/learn/${L.id}/${k + 1}" class="${k < P.i ? 'is-done' : k === P.i ? 'is-current' : ''}" title="${esc(s.short || s.title)}"><span class="stepper__num">${k + 1}</span><span class="stepper__title">${esc(s.short || s.title)}</span></a>`).join('');
    $('[data-go=prev]', view).disabled = P.i === 0;
    const nx = ALL[ALL.indexOf(P.meta) + 1];
    $('[data-go=next] span', view).textContent = P.i < n - 1 ? 'Next' : nx ? 'Next lesson' : 'Finish';
    mark(L.id, P.i, n);
    $$('.toc-lesson', $('#sidebar')).forEach(li => { const a = $('a', li); const id = a && a.getAttribute('href').split('/')[2]; li.classList.toggle('is-done', isDone(id)); });
  }
  function step(i, user) {
    if (!P.l) return; i = Math.max(0, Math.min(P.l.steps.length - 1, i));
    if (user && P.playing) Voice.stop();
    const dirn = i - P.i; P.i = i;
    history.replaceState(null, '', `#/learn/${P.l.id}/${i + 1}`);
    P.stage.go(i, true); renderStep(dirn);
    if (P.playing) speakStep();
  }
  function next(user) {
    if (P.i < P.l.steps.length - 1) return step(P.i + 1, user);
    const nx = ALL[ALL.indexOf(P.meta) + 1];
    stopPlay(); if (nx && nx.ready) location.hash = `#/learn/${nx.id}/1`; else location.hash = '#/';
  }
  function stepText(st) {
    if (st.say) return st.say;
    let t = `${st.title}. ${(st.body || []).join(' ')}`;
    if (st.kind === 'interview') (st.blocks || []).filter(b => b.type === 'say').forEach(b => { t += ` Say it like this: ${b.text}`; });
    return t;
  }
  function speakStep() {
    const at = P.i, id = P.l.id;
    Voice.speak(stepText(P.l.steps[at]), () => {
      if (!P.playing || !P.l || P.l.id !== id || P.i !== at) return;
      setTimeout(() => { if (!P.playing || P.i !== at || P.l.id !== id) return;
        if (P.i < P.l.steps.length - 1) step(P.i + 1, false); else stopPlay(); }, 900);
    });
  }
  function togglePlay() { P.playing ? stopPlay() : startPlay(); }
  function startPlay() { P.playing = true; const b = $('[data-play]'); if (b) { b.classList.add('is-playing'); b.innerHTML = `${ic('pause', 15)}<span>Pause</span>`; } speakStep(); }
  function stopPlay() { P.playing = false; Voice.stop(); const b = $('[data-play]'); if (b) { b.classList.remove('is-playing'); b.innerHTML = `${ic('play', 15)}<span>Play</span>`; } }

  async function showLesson(id, n) {
    const meta = byId(id);
    if (!meta) return notFound();
    setTab('learn'); renderSidebar(id);
    if (!meta.ready) return soon(meta);
    let L;
    try { L = await loadLesson(meta); } catch (e) { return soon(meta, e.message); }
    if (!L) return soon(meta, 'The lesson file did not register itself.');
    const fresh = P.l !== L || !$('#stage');
    if (fresh) { stopPlay(); P.l = L; P.meta = meta; P.i = 0; lessonShell(meta, L); }
    const i = Math.max(0, Math.min(L.steps.length - 1, (n || 1) - 1));
    if (fresh) { P.i = i; P.stage.go(i, true); renderStep(1); }
    else if (i !== P.i) step(i, true);
    document.title = `${meta.title} · Backend Visual Guide`;
  }
  function soon(meta, err) {
    P.l = null; stopPlay();
    const v = $('#view'); v.className = 'view';
    v.innerHTML = `<div class="page"><div class="empty"><h2 style="margin:0 0 6px">${esc(meta.title)}</h2><p>${err ? esc(err) : 'This lesson is being built. It will appear here soon.'}</p><p><a class="btn" href="#/">Back to the course</a></p></div></div>`;
  }
  function notFound() { const v = $('#view'); v.className = 'view'; v.innerHTML = `<div class="page"><div class="empty">Page not found. <a href="#/">Go to the course</a></div></div>`; }

  /* ---------- home ---------- */
  function showHome() {
    P.l = null; stopPlay(); setTab('learn'); renderSidebar(null); document.title = 'Backend Visual Guide: backend, data and AI engineering concepts';
    const v = $('#view'); v.className = 'view';
    const ready = ALL.filter(l => l.ready), qn = ALL.reduce((a, l) => a + (l.q || 0), 0);
    const cont = ALL.find(l => l.ready && !isDone(l.id)) || ready[0];
    v.innerHTML = `<div class="page">
      <section class="hero"><div>
        <h1>Backend concepts, <em>explained with animations</em></h1>
        <p>${md(COURSE.intro)}</p>
        <div class="tracks">${(COURSE.tracks || []).map(t => `<span class="track-chip">${esc(t)}</span>`).join('')}</div>
        <div class="hero__stats"><span><b>${ready.length}</b>of ${ALL.length} lessons ready</span><span><b>${qn}</b>practice questions</span><span><b>${COURSE.modules.length}</b>modules</span></div>
        <div class="hero__cta">${cont ? `<a class="btn btn--primary" href="#/learn/${cont.id}/1">${ic('play', 15)} ${isDone(ready[0]?.id) ? 'Continue' : 'Start learning'}</a>` : ''}<a class="btn" href="#/exercises">${ic('check', 15)} Question banks</a><a class="btn" href="#/reference">${ic('file', 15)} Cheat sheet</a></div>
        <div class="legend">${Object.entries(PRI).map(([k, [t, c]]) => `<span class="prio-chip"><i style="background:${c}"></i>${t}</span>`).join('')}</div>
      </div><div class="hero__art" id="hero-art"></div></section>
      <div class="mods">${COURSE.modules.map((m, mi) => `<section class="mod"><h3>${ic(m.icon || 'box', 17)} ${pad2(mi + 1)}. ${esc(m.title)}<small>${m.lessons.filter(l => isDone(l.id)).length}/${m.lessons.length}</small></h3>${m.blurb ? `<p>${md(m.blurb)}</p>` : ''}<ol>${m.lessons.map(l => `<li class="${l.ready ? '' : 'is-soon'}${isDone(l.id) ? ' is-done' : ''}"><a href="#/learn/${l.id}/1"><span class="n">${pad2(l.n)}</span><span>${esc(l.title)}</span>${l.ready ? `<i class="pri pri--${l.priority}"></i>` : '<span class="soon">soon</span>'}</a></li>`).join('')}</ol></section>`).join('')}</div></div>`;
    const art = new Iso.Stage($('#hero-art'));
    art.load(HERO); art.go(0, true);
  }
  const HERO = { id: 'hero', steps: [{ scene: {
    ents: {
      client: { type: 'laptop', pos: [-235, 10], label: 'Client' },
      api: { type: 'server', pos: [-20, -40], label: 'API server', units: 3 },
      cache: { type: 'cache', pos: [175, -95], label: 'Cache' },
      db: { type: 'db', pos: [190, 60], label: 'Database' },
      q: { type: 'queue', pos: [-10, 130], label: 'Queue', items: ['', '', ''] },
    },
    links: { a: { from: 'client', to: 'api' }, b: { from: 'api', to: 'cache' }, c: { from: 'api', to: 'db' }, d: { from: 'api', to: 'q' } },
    flows: [{ path: ['client', 'api', 'db'], kind: 'req', label: 'GET', back: { kind: 'res', label: '200' }, every: 5 },
      { path: ['api', 'cache'], kind: 'data', every: 2.6, delay: 1 }, { path: ['api', 'q'], kind: 'event', every: 3.4, delay: 2 }],
  } }] };

  /* ---------- exercises ---------- */
  async function showExercises(id) {
    P.l = null; stopPlay(); setTab('exercises'); renderSidebar(id || null);
    const v = $('#view'); v.className = 'view';
    if (!id) {
      document.title = 'Question banks · Backend Visual Guide';
      v.innerHTML = `<div class="page"><h1 class="pt">Question banks</h1><p class="pd">Practice questions for every lesson, most asked first. Tags: <b>verified</b> = found on real interview lists (the source is shown), <b>core</b> = standard question, <b>mcq</b> = test-style practice, <b>new</b> = written to check a tricky point.</p>
        ${COURSE.modules.map(m => `<h2 class="ref-mod">${esc(m.title)}</h2><div class="bank-list">${m.lessons.map(l => `<a class="${l.ready && l.q ? '' : 'is-soon'}" href="#/exercises/${l.id}"><b>${pad2(l.n)}. ${esc(l.title)}</b><small>${l.ready && l.q ? l.q + ' questions' : 'soon'}</small></a>`).join('')}</div>`).join('')}</div>`;
      return;
    }
    const meta = byId(id); if (!meta) return notFound();
    document.title = `Questions: ${meta.title} · Backend Visual Guide`;
    let B; try { B = await loadBank(meta); } catch (e) { v.innerHTML = `<div class="page"><div class="empty">${esc(e.message)}</div></div>`; return; }
    if (!B) { v.innerHTML = `<div class="page"><div class="empty">No questions yet.</div></div>`; return; }
    const seen = store.get('seen', {});
    let filter = 'all', k = 0;
    const draw = () => {
      k = 0;
      const pass = q => filter === 'all' || (filter === 'verified' && q.tag === 'verified') || (filter === 'mcq' && (q.type === 'mcq' || q.type === 'tf')) || (filter === 'written' && q.type === 'w') || (filter === 'must' && q.pri === 'must');
      v.innerHTML = `<div class="page"><a href="#/exercises" style="font-size:13px;color:var(--ink-muted);text-decoration:none">← All question banks</a>
        <h1 class="pt">${pad2(meta.n)}. ${esc(meta.title)}</h1><p class="pd">${B.intro ? B.intro : ''} <a href="#/learn/${meta.id}/1">Open the lesson →</a></p>
        <div class="filters">${[['all', 'All'], ['verified', 'Most asked (verified)'], ['must', 'Must learn'], ['written', 'Written'], ['mcq', 'MCQ / True-False']].map(([f, t]) => `<button data-f="${f}" class="${f === filter ? 'is-on' : ''}">${t}</button>`).join('')}</div>
        ${B.sections.map(s => { const qs = s.qs.filter(pass); return qs.length ? `<h2 class="qsec">${esc(s.title)}</h2>${s.note ? `<p>${md(s.note)}</p>` : ''}${qs.map(q => qHTML(q, ++k, meta)).join('')}` : ''; }).join('')}</div>`;
      $$('.filters button', v).forEach(b => b.onclick = () => { filter = b.dataset.f; draw(); });
      $$('.q', v).forEach(el => {
        const r = $('.q__reveal', el), a = $('.q__a', el);
        if (r) r.onclick = () => { a.hidden = !a.hidden; r.textContent = a.hidden ? 'Show answer' : 'Hide answer'; seen[el.dataset.key] = 1; store.set('seen', seen); };
        $$('.q__opts button', el).forEach(b => b.onclick = () => {
          const ok = b.dataset.ok === '1'; b.classList.add(ok ? 'is-right' : 'is-wrong');
          if (!ok) $$('.q__opts button', el).forEach(x => x.dataset.ok === '1' && x.classList.add('is-right'));
          a.hidden = false; seen[el.dataset.key] = 1; store.set('seen', seen); });
      });
    };
    draw();
  }
  function qHTML(q, k, meta) {
    const tags = [q.tag, q.pri === 'must' ? 'must' : '', q.type === 'mcq' ? 'MCQ' : q.type === 'tf' ? 'True / False' : ''].filter(Boolean);
    let opts = '';
    if (q.type === 'mcq') opts = `<div class="q__opts">${q.opts.map((o, i) => `<button data-ok="${i === q.ans ? 1 : 0}">${String.fromCharCode(65 + i)}. ${md(o)}</button>`).join('')}</div>`;
    if (q.type === 'tf') opts = `<div class="q__opts" style="grid-template-columns:1fr 1fr"><button data-ok="${q.ans ? 1 : 0}">True</button><button data-ok="${q.ans ? 0 : 1}">False</button></div>`;
    const ans = q.type === 'mcq' ? `<b>Answer: ${String.fromCharCode(65 + q.ans)}.</b> ` : q.type === 'tf' ? `<b>${q.ans ? 'True' : 'False'}.</b> ` : '';
    return `<div class="q" data-key="${meta.id}:${k}"><div class="q__head"><span class="q__n">${k}.</span><span class="q__q">${md(q.q)}</span></div>
      <div class="q__tags">${tags.map(t => `<span class="qtag t-${esc(t)}">${esc(t)}</span>`).join('')}</div>${q.src ? `<div class="q__src">Seen on: ${esc(q.src)}</div>` : ''}
      ${opts}${q.type === 'w' || !q.type ? '<button class="q__reveal">Show answer</button>' : ''}
      <div class="q__a" hidden>${ans}${md(q.a || '')}${q.step ? `<br><a class="go" href="#/learn/${meta.id}/${q.step}">See it in step ${q.step} →</a>` : ''}</div></div>`;
  }

  /* ---------- reference (cheat sheet built from the lessons) ---------- */
  async function showReference() {
    P.l = null; stopPlay(); setTab('reference'); renderSidebar(null); document.title = 'Cheat sheet · Backend Visual Guide';
    const v = $('#view'); v.className = 'view';
    v.innerHTML = `<div class="page"><h1 class="pt">Cheat sheet</h1><p class="pd">The interview answer and the key takeaways of every ready lesson, in one place. Good for the night before an interview.</p><input class="ref-search" type="search" placeholder="Filter: JWT, cache, idempotent, RAG…"><div data-ref><div class="empty">Loading…</div></div></div>`;
    const ready = ALL.filter(l => l.ready);
    await Promise.all(ready.map(l => loadLesson(l).catch(() => null)));
    const html = COURSE.modules.map(m => { const ls = m.lessons.filter(l => l.ready && BK.lessons[l.id]); if (!ls.length) return '';
      return `<h2 class="ref-mod">${esc(m.title)}</h2>` + ls.map(l => { const L = BK.lessons[l.id];
        const says = L.steps.flatMap(s => (s.blocks || []).filter(b => b.type === 'say'));
        const recap = L.steps.flatMap(s => (s.blocks || []).filter(b => b.type === 'checklist')).pop();
        return `<div class="ref" data-text="${esc((l.title + ' ' + (l.keys || '') + ' ' + says.map(s => s.text).join(' ') + ' ' + (recap ? recap.items.join(' ') : '')).toLowerCase())}"><h3><span class="pri pri--${l.priority}" style="margin:0"></span><a href="#/learn/${l.id}/1">${pad2(l.n)}. ${esc(l.title)}</a></h3>${says.map(s => `<p><b>${esc(s.title || 'Say it like this')}:</b> ${md(s.text)}</p>`).join('')}${recap ? `<ul>${recap.items.map(i => `<li>${md(i)}</li>`).join('')}</ul>` : ''}</div>`; }).join(''); }).join('');
    const box = $('[data-ref]', v); box.innerHTML = html || '<div class="empty">No lessons are ready yet.</div>';
    $('.ref-search', v).oninput = e => { const q = e.target.value.toLowerCase().trim(); $$('.ref', box).forEach(r => r.style.display = !q || r.dataset.text.includes(q) ? '' : 'none'); };
  }

  /* ---------- search ---------- */
  function openSearch() {
    const pop = $('#search'); pop.hidden = false; const inp = $('input', pop); inp.value = ''; inp.focus(); let sel = 0;
    const run = () => { const q = inp.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
      const hits = ALL.map(l => ({ l, s: (l.title + ' ' + l.module.title + ' ' + (l.keys || '')).toLowerCase() })).filter(h => q.every(w => h.s.includes(w))).slice(0, 14);
      sel = Math.min(sel, Math.max(0, hits.length - 1));
      $('ul', pop).innerHTML = hits.map((h, i) => `<li class="${i === sel ? 'is-sel' : ''}"><a href="#/learn/${h.l.id}/1"><span>${pad2(h.l.n)}. ${esc(h.l.title)}</span><small>${esc(h.l.module.title)}${h.l.ready ? '' : ' · soon'}</small></a></li>`).join('') || '<li style="padding:12px;color:var(--ink-muted)">No lesson matches.</li>';
      return hits; };
    let hits = run();
    inp.oninput = () => { sel = 0; hits = run(); };
    inp.onkeydown = e => { if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, hits.length - 1); hits = run(); e.preventDefault(); } else if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); hits = run(); e.preventDefault(); } else if (e.key === 'Enter' && hits[sel]) { location.hash = `#/learn/${hits[sel].l.id}/1`; closeSearch(); } };
    pop.onclick = e => { if (e.target === pop || e.target.closest('a')) closeSearch(); };
  }
  function closeSearch() { $('#search').hidden = true; }

  /* ---------- router ---------- */
  function route() {
    document.body.classList.remove('menu-open');
    const parts = (location.hash.replace(/^#\/?/, '') || '').split('/').filter(Boolean);
    if (parts[0] === 'learn' && parts[1]) return showLesson(parts[1], parseInt(parts[2], 10) || 1);
    if (parts[0] === 'exercises') return showExercises(parts[1]);
    if (parts[0] === 'reference') return showReference();
    return showHome();
  }

  /* ---------- boot ---------- */
  setTheme(root.getAttribute('data-theme') || 'dark');
  $('[data-theme-toggle]').onclick = () => setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  $('[data-search]').onclick = openSearch;
  $('[data-menu]').onclick = () => document.body.classList.toggle('menu-open');
  $('.scrim').onclick = () => document.body.classList.remove('menu-open');
  $('[data-voice]').onclick = e => { e.stopPropagation(); const m = $('#voice-menu'); m.hidden = !m.hidden; renderVoiceMenu(); };
  document.addEventListener('click', e => { const m = $('#voice-menu'); if (!m.hidden && !e.target.closest('.voice-wrap')) m.hidden = true; });
  document.addEventListener('keydown', e => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '');
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); return; }
    if (e.key === 'Escape') { closeSearch(); $('#voice-menu').hidden = true; return; }
    if (typing || !P.l) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); next(true); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); step(P.i - 1, true); }
    else if (e.key === ' ') { e.preventDefault(); togglePlay(); }
  });
  Voice.init(); updateVoiceBtn();
  window.addEventListener('hashchange', route);
  route();
})();
