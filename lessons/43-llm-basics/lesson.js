/* Lesson 43: What an LLM Does: Tokens, Context Window, Temperature (research: notes/research/R5-ai-eng.md, lesson L1) */
(() => {
  // --- the token row (world coordinates: +x = down-right on screen) ---
  const Y0 = 40, X0 = -134, GAP = 58;
  const tok = (i, t, extra) => ({ type: 'box', at: [X0 + GAP * i, Y0], size: [50, 50, 24], color: 'blue', top: t, fs: 14, ...extra });
  const TEXT = {
    txt: { type: 'card', pos: [-320, -140], lines: ['Asha paid', 'Rahul but he'] },
    tkz: { type: 'box', at: [-224, Y0], size: [60, 60, 40], color: 'purple', icon: 'filter', label: 'Tokenizer' },
  };
  const TOKENS = { t0: tok(0, 'As'), t1: tok(1, 'ha'), t2: tok(2, 'paid'), t3: tok(3, 'Rahul'), t4: tok(4, 'but'), t5: tok(5, 'he') };
  const ROW_LINKS = { k0: { from: 'txt', to: 'tkz' }, k1: { from: 'tkz', to: 't0' } };
  // --- the model and its next-token odds ---
  const PRED = {
    llm: { type: 'chip', pos: [170, -60], top: 'LLM', label: 'Model' },
    oddsT: { type: 'note', pos: [320, -196], text: 'Next-token odds', size: 'small', tone: 'muted' },
    p1: { type: 'meter', pos: [320, -150], value: 0.41, top: 'never  41%', color: 'green' },
    p2: { type: 'meter', pos: [320, -105], value: 0.22, top: 'did  22%', color: 'slate' },
    p3: { type: 'meter', pos: [320, -60], value: 0.08, top: 'forgot  8%', color: 'slate' },
    t6: tok(6, 'never', { color: 'yellow' }),
  };
  const PRED_LINKS = { k2: { from: 't5', to: 'llm' } };
  const LOOP = [
    { path: ['txt', 'tkz'], kind: 'data', label: 'text', every: 6 },
    { path: ['t5', 'llm'], kind: 'token', label: 'all tokens', delay: 1, every: 6 },
    { path: ['p1', 't6'], kind: 'token', label: 'never', delay: 2.6, every: 6 },
  ];

  BK.lesson({
    id: 'llm-basics',
    summary: 'An LLM turns text into tokens and predicts the next token, one at a time, inside a fixed context window. Temperature shapes the choice; missing facts cause hallucinations.',
    minutes: 9,
    pronounce: { 'top-p': 'top P', RLHF: 'R L H F', UPI: 'U P I' },
    goals: [
      { text: 'What a token is and why it sets cost and limits', step: 1 },
      { text: 'How an LLM writes: next-token prediction', step: 2 },
      { text: 'Transformers and attention in one picture', step: 3 },
      { text: 'The context window and what happens when it overflows', step: 4 },
      { text: 'Temperature, top-p and why answers vary', step: 5 },
      { text: 'Why LLMs hallucinate (and what fixes it)', step: 6 },
    ],
    steps: [
      {
        short: 'Tokens', kind: 'concept', title: 'Text becomes tokens',
        body: [
          'An LLM never reads letters or words. A **tokenizer** first cuts the text into **tokens**: whole words, pieces of words, or punctuation. Rare words, like many names, split into several pieces. Each token becomes a number the model works with.',
          'In English, one token is about 4 characters, or three quarters of a word. Other languages differ. Tokens are the unit of everything: the context limit, the price and the rate limit are all counted in tokens.',
        ],
        blocks: [
          { type: 'formula', text: '1 token ≈ 4 characters ≈ ¾ of a word  ·  100 tokens ≈ 75 words', note: 'English rule of thumb. For exact numbers, use the provider\'s token counter.' },
          { type: 'callout', tone: 'real', text: 'A support chatbot pays for every token it reads and writes, on every request: a long system prompt is paid for again each time. Lesson 44 does the cost math.' },
        ],
        scene: { ents: { ...TEXT, ...TOKENS,
            tg1: { type: 'tag', of: 't1', text: 'Asha = 2 tokens', num: '1', dx: 60, dy: -40, tone: 'accent' },
            tg2: { type: 'tag', of: 't4', text: '≈ 4 characters each', num: '2', dx: 40, dy: -40 },
            hint: { type: 'note', pos: [150, 176], text: 'Example split: every model\'s tokenizer differs', size: 'small', tone: 'muted' } },
          links: ROW_LINKS,
          flows: [{ path: ['txt', 'tkz'], kind: 'data', label: 'text', every: 5 },
            { path: ['tkz', 't5'], kind: 'token', count: 6, gap: 0.32, delay: 1.1, every: 5 }] },
      },
      {
        short: 'Next token', kind: 'how', title: 'It predicts the next token, again and again',
        body: [
          'The model does one job. Given all the tokens so far, it gives a **probability for every possible next token**. The app picks one, adds it to the end, and runs the model again.',
          'So the answer grows one token at a time, until a stop token or a length limit. That is why answers can stream word by word (lesson 9 shows SSE), and why long answers take longer.',
        ],
        blocks: [
          { type: 'code', lang: 'python', lines: [
            'tokens = tokenize(prompt)',
            'while len(tokens) < LIMIT:',
            '    probs = model(tokens)  # odds',
            '    nxt = sample(probs)',
            '    if nxt == STOP:',
            '        break',
            '    tokens.append(nxt)'], caption: 'Pseudo-code of the generation loop (not a real SDK).' },
        ],
        scene: { ents: { ...PRED, tg1: null, tg2: null, hint: null, llm: { ...PRED.llm, state: 'busy' }, p1: { ...PRED.p1, state: 'hl' }, t6: { ...PRED.t6, state: 'good' },
            tg3: { type: 'tag', of: 't6', text: 'added, then repeat', dx: 112, dy: -6, tone: 'good' } },
          links: PRED_LINKS,
          flows: [{ path: ['t5', 'llm'], kind: 'token', label: 'all tokens', every: 5.5 },
            { path: ['llm', 'p2'], kind: 'data', count: 3, gap: 0.3, delay: 1, every: 5.5 },
            { path: ['p1', 't6'], kind: 'token', label: 'never', delay: 2.4, every: 5.5 }] },
      },
      {
        short: 'Attention', kind: 'how', title: 'Inside: a transformer with attention',
        body: [
          'Inside the model is a neural network called a **transformer**. Its key idea is **attention**: for each token, the model looks at every other token in the context and weighs which ones matter for it.',
          'In *Asha paid Rahul but he*, attention links *he* to *Rahul*. That is how the model keeps track of meaning across a long text. It reads all the input tokens in parallel, then writes the answer one token at a time.',
        ],
        blocks: [{ type: 'callout', tone: 'insight', title: 'Where the odds come from', text: '**Pretraining** on huge amounts of text taught the transformer to predict the next token. Human feedback (**RLHF**) then taught it to follow instructions. Interviews for app roles stop here: no formulas.' }],
        scene: { ents: { txt: null, tkz: null, llm: null, oddsT: null, p1: null, p2: null, p3: null, t6: null, tg3: null,
            t5: { at: [60, 170], color: 'accent', state: 'hl' },
            t3: { state: 'hl' },
            head: { type: 'note', pos: [-170, -150], text: 'Inside the transformer: attention', tone: 'accent' },
            tg4: { type: 'tag', of: 't5', text: 'looks at every token', dx: -110, dy: -10, tone: 'accent' },
            tg5: { type: 'tag', of: 't3', text: 'matters most for "he"', dx: 90, dy: -34, tone: 'good' } },
          links: { a0: { from: 't5', to: 't0', dashed: true }, a1: { from: 't5', to: 't1', dashed: true }, a2: { from: 't5', to: 't2', dashed: true },
            a3: { from: 't5', to: 't3', color: 'green' }, a4: { from: 't5', to: 't4', dashed: true } },
          flows: [{ path: ['t3', 't5'], kind: 'ok', label: 'Rahul', every: 3.2 },
            { path: ['t0', 't5'], kind: 'event', delay: 0.6, every: 3.2 }, { path: ['t2', 't5'], kind: 'event', delay: 1.1, every: 3.2 },
            { path: ['t4', 't5'], kind: 'event', delay: 1.6, every: 3.2 }] },
      },
      {
        short: 'Context window', kind: 'concept', title: 'The context window: working memory with a hard limit',
        body: [
          'The **context window** is the most tokens the model can handle in one request. Everything counts: the system prompt, the chat history, any documents, the question, *and* the answer it writes. It is working memory, not training data.',
          'If the input is too long, the API rejects the request with an error. If the answer hits the limit, it is cut off. And more is not always better: very long inputs make the model miss details.',
        ],
        blocks: [
          { type: 'formula', text: 'input tokens + output tokens ≤ context window', note: 'Input = system prompt + history + documents + question.' },
          { type: 'callout', tone: 'real', text: 'The call-transcript summarizer gets a two-hour call that does not fit. It splits the transcript into parts, summarizes each part, then summarizes the summaries.' },
        ],
        scene: { reset: true, ents: {
            win: { type: 'zone', at: [-10, 20], size: [560, 130], label: 'Context window' },
            sys: { type: 'box', at: [-180, 20], size: [60, 60, 34], color: 'purple', icon: 'gear', label: 'System prompt' },
            hist: { type: 'box', at: [-80, 20], size: [60, 60, 34], color: 'blue', icon: 'list', label: 'Chat history' },
            docs: { type: 'box', at: [20, 20], size: [60, 60, 34], color: 'teal', icon: 'file', label: 'Documents' },
            q: { type: 'box', at: [120, 20], size: [60, 60, 34], color: 'accent', icon: 'search', label: 'Question' },
            ans: { type: 'box', at: [220, 20], size: [60, 60, 34], color: 'yellow', icon: 'sparkle', label: 'Answer', state: 'hl' },
            used: { type: 'meter', pos: [-250, 112], value: 0.96, w: 130, top: 'window used: 96%', color: 'red' },
            trans: { type: 'stack', at: [120, -150], n: 4, color: 'white', top: '2h call', label: 'Call transcript' },
            tg6: { type: 'tag', of: 'ans', text: 'the answer counts too', dx: 112, dy: -10, tone: 'accent' } },
          flows: [{ path: ['sys', 'hist', 'docs', 'q', 'ans'], kind: 'token', count: 5, gap: 0.3, every: 6 },
            { path: ['trans', 'docs'], kind: 'fail', label: 'too long', drop: true, delay: 2.2, every: 6 }] },
      },
      {
        short: 'Temperature', kind: 'how', title: 'Temperature and top-p: how the next token is picked',
        body: [
          'The app does not always take the top token: it **samples** one. **Temperature** reshapes the odds. Low temperature sharpens them, so the likely token almost always wins: focused, repeatable. High temperature flattens them, so rarer tokens get picked: varied, less predictable.',
          '**Top-p** cuts the list instead: keep only the top tokens whose odds add up to p. Change one of the two, not both. Since tokens are sampled, one prompt can give different answers; even temperature 0 is not fully deterministic.',
        ],
        blocks: [
          { type: 'table', head: ['Task', 'Setting'], rows: [['Support answers, extraction, JSON', 'low temperature'], ['Taglines, brainstorming ideas', 'higher temperature']], caption: 'Some newer models fix these settings and reject changes: check the provider docs.' },
        ],
        scene: { reset: true, ents: {
            llm: { type: 'chip', pos: [0, 40], top: 'LLM', label: 'Same prompt', state: 'busy' },
            loT: { type: 'note', pos: [-230, -190], text: 'Low temperature: sharp', tone: 'info' },
            lo1: { type: 'meter', pos: [-230, -140], value: 0.86, top: 'never  86%', color: 'green' },
            lo2: { type: 'meter', pos: [-230, -98], value: 0.1, top: 'did  10%', color: 'slate' },
            lo3: { type: 'meter', pos: [-230, -56], value: 0.04, top: 'forgot  4%', color: 'slate' },
            hiT: { type: 'note', pos: [230, -190], text: 'High temperature: flat', tone: 'accent' },
            hi1: { type: 'meter', pos: [230, -140], value: 0.48, top: 'never  48%', color: 'yellow' },
            hi2: { type: 'meter', pos: [230, -98], value: 0.34, top: 'did  34%', color: 'yellow' },
            hi3: { type: 'meter', pos: [230, -56], value: 0.18, top: 'forgot  18%', color: 'slate', state: 'dim' },
            tg7: { type: 'tag', of: 'hi3', text: 'top-p 0.8 cuts the tail', dx: -150, dy: 26, tone: 'bad' },
            outLo: { type: 'card', pos: [-230, 152], title: '3 runs', icon: 'refresh', lines: ['he never', 'he never', 'he never'] },
            outHi: { type: 'card', pos: [230, 152], title: '3 runs', icon: 'refresh', lines: ['he never', 'he did', 'he never'] } },
          links: { w1: { from: 'llm', to: 'outLo', dashed: true }, w2: { from: 'llm', to: 'outHi', dashed: true } },
          flows: [{ path: ['llm', 'outLo'], kind: 'token', count: 3, gap: 0.7, labels: ['never', 'never', 'never'], every: 5 },
            { path: ['llm', 'outHi'], kind: 'token', count: 3, gap: 0.7, labels: ['never', 'did', 'never'], delay: 0.35, every: 5 }] },
      },
      {
        short: 'Limits', kind: 'problem', title: 'What an LLM cannot do',
        body: [
          'An LLM knows only its training data, up to a **knowledge cutoff** date. It cannot see your database or today\'s events. And it was trained to write *plausible* text, not checked facts.',
          'So when it does not know, it can still answer fluently and wrongly: a **hallucination**. Ask the UPI-dispute assistant if Asha\'s refund arrived, and it may invent *Yes, credited yesterday*. The fix: give it the facts, documents through RAG (lesson 47) and live data through tool calls (lesson 49).',
        ],
        blocks: [{ type: 'compare', left: { title: 'Model alone', items: ['Frozen at a cutoff', 'Cannot see your data', 'Guesses when unsure'] },
          right: { title: 'Model + your backend', items: ['RAG: adds the documents', 'Tools: fetch live data', 'Evals: measure errors (L48)'] } }],
        scene: { reset: true, ents: {
            asha: { type: 'user', pos: [-310, 60], label: 'Asha' },
            ask: { type: 'card', pos: [-250, -80], title: 'Question', icon: 'user', color: 'blue', lines: ['Did my ₹500 refund', 'reach my account?'] },
            llm: { type: 'chip', pos: [-40, 30], top: 'LLM', label: 'LLM', sub: 'training data only' },
            wrong: { type: 'card', pos: [180, -60], title: 'Answer', icon: 'warn', color: 'red', lines: ['Yes, it was credited', 'yesterday.'], state: 'bad' },
            tg8: { type: 'tag', of: 'wrong', text: 'confident, but made up', dy: -20, tone: 'bad' },
            pay: { type: 'db', pos: [120, 130], label: 'Payments DB', state: 'off' },
            pol: { type: 'stack', pos: [300, 90], color: 'white', label: 'Refund policy', state: 'off' },
            tg9: { type: 'tag', of: 'pay', text: 'tools → lesson 49', tone: 'info' },
            tg10: { type: 'tag', of: 'pol', text: 'RAG → lesson 47', tone: 'info' } },
          links: { u1: { from: 'asha', to: 'llm' }, u2: { from: 'llm', to: 'wrong' }, u3: { from: 'llm', to: 'pay', dashed: true }, u4: { from: 'llm', to: 'pol', dashed: true } },
          flows: [{ path: ['asha', 'llm'], kind: 'req', label: 'refund status?', every: 5.5 },
            { path: ['llm', 'wrong'], kind: 'fail', label: 'made up', delay: 1.6, every: 5.5 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['Interviewers ask this to check that you see the model as a component with limits, not magic. Give the pipeline, then the knobs, then the limits.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'A large language model is a neural network trained on a huge amount of text to predict the next token. It writes an answer one token at a time, inside a fixed-size context window.' },
          { type: 'say', title: '30-second answer', text: 'Text is split into tokens, about four English characters each; tokens set the limits and the cost. A transformer uses attention to relate the tokens, then gives a probability for each possible next token. The app samples one, appends it and repeats. Temperature and top-p control how random that choice is, so outputs vary. Prompt plus answer must fit in the context window. The model knows nothing past its cutoff and can hallucinate, so we add RAG, tools and evals.' },
          { type: 'qa', items: [
            { q: 'What is a token?', a: 'The unit an LLM reads and writes: a word, part of a word or punctuation, about 4 characters of English. Context limits, prices and rate limits are all counted in tokens.' },
            { q: 'What happens when you exceed the context window?', a: 'Too much input: the API returns an error. Output reaching the limit: the answer is cut off. Fix it by trimming, summarizing or retrieving only the relevant parts.' },
            { q: 'Why does the same prompt give different answers?', a: 'Each token is sampled from a probability list that temperature and top-p shape. Even temperature 0 is not fully deterministic across API calls.' }] },
        ],
        scene: { reset: true, ents: { ...TEXT, ...TOKENS, ...PRED, llm: { ...PRED.llm, state: 'hl' } }, links: { ...ROW_LINKS, ...PRED_LINKS }, flows: LOOP },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['You now know what happens inside one LLM call. Next lesson: calling an LLM API from your backend.'],
        blocks: [{ type: 'checklist', items: [
          'Text → tokens (about 4 English characters each); tokens set limits and cost.',
          'The model predicts the next token; the app samples one, appends it and repeats.',
          'Attention lets each token weigh all the others: the transformer idea.',
          'Context window = input + output; too long → error or a cut-off answer.',
          'Temperature and top-p shape randomness; with no facts, the model can hallucinate.'] }],
        scene: { ents: { t6: { state: 'good' } }, flows: LOOP },
      },
    ],
  });
})();
