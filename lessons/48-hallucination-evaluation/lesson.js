/* Lesson 48: Hallucinations and Evaluating LLM Apps (research: notes/research/R5-ai-eng.md L6; notes/research/lessons/48-hallucination-evaluation.md) */
(() => {
  // --- the ShopIn support bot from lesson 47 ---
  const BOT = {
    asha: { type: 'user', pos: [-330, 110], label: 'Asha' },
    bot: { type: 'server', pos: [-180, 80], label: 'Support bot', sub: 'RAG API' },
    vdb: { type: 'db', pos: [-20, -70], r: 34, color: 'purple', label: 'Vector DB' },
    llm: { type: 'chip', pos: [70, 110], top: 'LLM', label: 'Model' },
  };
  const BOT_LINKS = { b1: { from: 'asha', to: 'bot' }, b2: { from: 'bot', to: 'vdb' }, b3: { from: 'bot', to: 'llm' } };
  // --- release gate and production (steps 6-8) ---
  const OPS = {
    change: { type: 'card', pos: [-290, -112], title: 'prompt v13', icon: 'code', color: 'purple', lines: ['- answer briefly', '+ cite every claim'] },
    gate: { type: 'box', pos: [-150, -40], size: [30, 84, 52], color: 'green', icon: 'shield', label: 'Eval gate', sub: 'vs baseline v12' },
    prod: { type: 'server', pos: [10, 40], label: 'Production bot' },
    user: { type: 'user', pos: [-150, 150], label: 'Asha' },
    traces: { type: 'db', pos: [190, -70], r: 34, color: 'teal', label: 'Traces', sub: 'prompt, chunks, answer' },
    evals: { type: 'stack', pos: [250, 120], n: 4, color: 'yellow', top: 'evals', label: 'Eval set', sub: '+ new failures' },
  };
  const OPS_LINKS = { o1: { from: 'change', to: 'gate' }, o2: { from: 'gate', to: 'prod' }, o3: { from: 'user', to: 'prod' }, o4: { from: 'prod', to: 'traces' }, o5: { from: 'traces', to: 'evals', dashed: true } };
  const OPS_FLOWS = [
    { path: ['change', 'gate'], kind: 'req', label: 'v13', every: 8 },
    { path: ['gate', 'prod'], kind: 'ok', label: 'passed', delay: 1.6, every: 8 },
    { path: ['user', 'prod'], kind: 'req', label: 'question', back: { kind: 'res', label: 'answer' }, delay: 2.8, every: 8 },
    { path: ['prod', 'traces'], kind: 'event', label: 'trace', delay: 4.4, every: 8 },
    { path: ['traces', 'evals'], kind: 'fail', label: 'failed case', delay: 5.8, every: 8 },
  ];

  BK.lesson({
    id: 'hallucination-evaluation',
    summary: 'Why LLM answers go wrong, how to reduce it, and how to measure quality: an eval set, separate retrieval and answer scores, an LLM judge you check, and monitoring in production.',
    minutes: 10,
    pronounce: { 'recall@k': 'recall at K', 'precision@k': 'precision at K', 'Recall@k': 'Recall at K', 'Precision@k': 'Precision at K', MRR: 'M R R', ShopIn: 'Shop In', UPI: 'U P I' },
    goals: [
      { text: 'What a hallucination is and its causes', step: 1 },
      { text: 'How to reduce hallucinations', step: 2 },
      { text: 'Building an eval set and choosing graders', step: 3 },
      { text: 'Retrieval vs generation failures; recall@k and MRR', step: 4 },
      { text: 'Faithfulness, relevance and LLM-as-a-judge', step: 5 },
      { text: 'Regression gates and production monitoring', step: 6 },
    ],
    steps: [
      {
        short: 'Confident & wrong', kind: 'problem', title: 'Fluent, confident and wrong',
        body: [
          'A **hallucination** is an answer that sounds right but is not supported by the facts or by the documents you gave the model. The ShopIn bot tells Asha that refunds take 7 days; the policy says 5.',
          'Common causes: the knowledge is missing or out of date, retrieval brought the wrong chunk, the model ignored or mixed up the right chunks, or the prompt was vague. The dangerous case is *confident and wrong*, and trying a few questions by hand will not reveal how often it happens.',
        ],
        blocks: [{ type: 'table', head: ['Cause', 'Fix it in'], rows: [['knowledge missing or old', 'RAG, tools (lessons 47, 49)'], ['wrong chunk retrieved', 'retrieval (step 4)'], ['right chunk ignored', 'prompt, model (step 5)'], ['vague prompt', 'instructions (lesson 45)']] }],
        scene: { ents: { ...BOT,
            chunk: { type: 'card', pos: [150, -115], title: 'retrieved chunk', icon: 'file', color: 'red', lines: ['returns-policy p9:', '"pickup within 7 days"'] },
            ans: { type: 'card', pos: [270, 60], title: 'Answer', icon: 'warn', color: 'red', lines: ['Refunds take 7 days.'], state: 'bad' },
            tg1: { type: 'tag', of: 'ans', text: 'confident and wrong', dy: -22, tone: 'bad' } },
          links: { ...BOT_LINKS, b4: { from: 'vdb', to: 'chunk', dashed: true }, b5: { from: 'llm', to: 'ans', dashed: true } },
          flows: [{ path: ['asha', 'bot'], kind: 'req', label: 'refund time?', every: 7 },
            { path: ['bot', 'vdb'], kind: 'req', back: { kind: 'fail', label: 'wrong chunk' }, delay: 1, every: 7 },
            { path: ['bot', 'llm'], kind: 'req', label: 'prompt', delay: 3.4, every: 7 },
            { path: ['llm', 'ans'], kind: 'fail', label: 'made up', delay: 4.8, every: 7 }] },
      },
      {
        short: 'Reduce it', kind: 'how', title: 'Reduce hallucinations: ground, allow I don\'t know, constrain',
        body: [
          'Ground every answer: retrieve the right chunks (lesson 47), tell the model to use only those sources and cite them, and explicitly allow *I don\'t know*. That permission alone can sharply cut made-up answers.',
          'Constrain the output: a JSON schema, fixed labels, a required citation that your code checks. For high-risk answers, like refund amounts, check against real data or send them to a human. These steps reduce hallucinations but never remove them, so you still measure.',
        ],
        blocks: [{ type: 'callout', tone: 'tip', title: 'Cheap warning sign', text: 'Ask the same question a few times. If the answers disagree with each other, treat the answer as a likely hallucination.' }],
        scene: { ents: { tg1: null,
            chunk: { color: 'green', lines: ['refund-policy p4 [1]:', '"refund in 5 working days"'] },
            ans: { color: 'green', icon: 'check', lines: ['Refunds reach your UPI', 'in 5 working days [1].'] },
            tg2: { type: 'tag', of: 'llm', text: 'only from sources + cite', dx: 0, dy: -30, tone: 'good' } },
          flows: [{ path: ['asha', 'bot'], kind: 'req', label: 'refund time?', every: 8 },
            { path: ['bot', 'vdb'], kind: 'req', back: { kind: 'ok', label: 'chunk [1]' }, delay: 1, every: 8 },
            { path: ['bot', 'llm'], kind: 'req', label: 'rules + [1]', delay: 3.4, every: 8 },
            { path: ['llm', 'ans'], kind: 'ok', label: 'cited', delay: 4.8, every: 8 },
            { path: ['asha', 'bot'], kind: 'req', label: 'loan offers?', back: { kind: 'ok', label: 'I don\'t know' }, delay: 5.6, every: 8 }] },
      },
      {
        short: 'Eval set', kind: 'how', title: 'Build an eval set before you trust anything',
        body: [
          'An **eval set**, or golden set, is a list of real questions with the expected answer and the chunk that contains it. Start with a few dozen realistic cases; one guide suggests 30 to 100. Add edge cases: out-of-scope, vague and very long questions.',
          'Grade automatically. **Code checks** are fast and exact, for valid JSON or a citation present. An **LLM judge** grades open-ended text. **Human review** is the gold standard but slow, so use it to check the other two.',
        ],
        blocks: [{ type: 'code', lang: 'python', lines: [
          'for case in eval_set:',
          '    out = rag.answer(case.question)',
          '    hit = case.chunk_id in out.ids[:5]',
          '    ok = judge(out.text, case.answer)',
          '    results.append((hit, ok))',
          'recall5 = mean(h for h, _ in results)'], caption: 'Your own eval runner is just a loop. Libraries such as Ragas give ready-made scores.' }],
        scene: { reset: true, ents: {
            evals: { type: 'stack', pos: [-320, -60], n: 4, color: 'yellow', top: 'evals', label: 'Eval set', sub: '50 real questions' },
            bot: { type: 'server', pos: [-140, 30], label: 'RAG app', sub: 'under test' },
            checks: { type: 'box', pos: [90, -120], size: [64, 64, 36], color: 'teal', icon: 'code', label: 'Code checks' },
            judge: { type: 'chip', pos: [100, 40], top: 'judge', label: 'LLM judge' },
            priya: { type: 'user', pos: [80, 165], label: 'Priya', sub: 'human review' },
            board: { type: 'card', pos: [285, 20], title: 'Scores', icon: 'chart', color: 'green', lines: ['cases run:     50', 'code checks:   48 pass', 'judge correct: 41 pass'] } },
          links: { e1: { from: 'evals', to: 'bot' }, e2: { from: 'bot', to: 'checks' }, e3: { from: 'bot', to: 'judge' }, e4: { from: 'bot', to: 'priya', dashed: true },
            e5: { from: 'checks', to: 'board' }, e6: { from: 'judge', to: 'board' } },
          flows: [{ path: ['evals', 'bot'], kind: 'job', count: 3, gap: 0.5, labels: ['case 1', 'case 2', 'case 3'], every: 7 },
            { path: ['bot', 'checks', 'board'], kind: 'sql', label: 'has citation?', delay: 2.4, every: 7 },
            { path: ['bot', 'judge', 'board'], kind: 'event', label: 'correct?', delay: 3.2, every: 7 },
            { path: ['bot', 'priya'], kind: 'msg', label: 'sample', delay: 4.4, every: 7 }] },
      },
      {
        short: 'Retrieval or generation', kind: 'compare', title: 'Retrieval or generation? Score each half',
        body: [
          'When an answer is wrong, first ask: did retrieval return the right chunk? If not, fix retrieval: chunking, k, hybrid search, filters or embeddings (lessons 46 and 47). If it did, the **generation** step failed: fix the prompt, the chunk order or the model.',
          'Score retrieval on its own. **Recall@k**: is the right chunk in the top k? **Precision@k**: what share of the top k is relevant? **MRR**: on average, how high does the first right chunk appear?',
        ],
        blocks: [{ type: 'table', head: ['Metric', 'What it measures'], rows: [['recall@5', 'share of the right chunks found in the top 5'], ['precision@5', 'share of the top 5 that is right'], ['MRR', 'average of 1 ÷ rank of the first right chunk']], caption: 'Example: first right chunk at ranks 1, 3, 2 → MRR = (1 + 1/3 + 1/2) ÷ 3 ≈ 0.61.' }],
        scene: { reset: true, ents: {
            evals: { type: 'stack', pos: [-320, -60], n: 4, color: 'yellow', top: 'evals', label: 'Eval set' },
            bot: { type: 'server', pos: [-140, 30], label: 'RAG app' },
            vdb: { type: 'db', pos: [40, -105], r: 34, color: 'purple', label: 'Retrieval', state: 'hl' },
            llm: { type: 'chip', pos: [60, 115], top: 'LLM', label: 'Generation', sub: 'faithful to the chunks?' },
            case: { type: 'card', pos: [258, -96], title: 'case 17', icon: 'search', color: 'purple', lines: ['expected: chunk 812', 'got: 640, 812, 233, 51, 77', 'rank 2 → 1/2 = 0.5'] },
            board: { type: 'card', pos: [268, 120], title: 'Retrieval scores', icon: 'chart', color: 'green', lines: ['recall@5   0.84', 'MRR        0.61'] },
            tg3: { type: 'tag', of: 'vdb', text: 'right chunk in top 5?', dx: -110, dy: -10, tone: 'accent' } },
          links: { r1: { from: 'evals', to: 'bot' }, r2: { from: 'bot', to: 'vdb' }, r3: { from: 'bot', to: 'llm' }, r4: { from: 'vdb', to: 'case', dashed: true } },
          flows: [{ path: ['evals', 'bot'], kind: 'job', label: 'case 17', every: 6 },
            { path: ['bot', 'vdb'], kind: 'req', back: { kind: 'res', label: 'top 5' }, delay: 1.2, every: 6 },
            { path: ['vdb', 'case'], kind: 'event', label: 'rank 2', delay: 3.4, every: 6 }] },
      },
      {
        short: 'Answer & judge', kind: 'how', title: 'Score the answer, and check the judge',
        body: [
          'For the answer, **faithfulness** is the share of its claims that the retrieved chunks support: 3 of 4 claims gives 0.75. **Answer relevance** asks whether it addresses the question, not whether it is true. **Correctness** compares it with the expected answer.',
          'An **LLM judge** grades these with a rubric. Judges are biased: they favour the answer shown first, longer answers, and their own style. Ask for pass or fail, or compare two answers; use a different model; and check its verdicts against human labels.',
        ],
        blocks: [{ type: 'callout', tone: 'real', text: 'In the MT-Bench study, strong judges agreed with human preferences over 80% of the time, about as often as two humans agree. Useful, not perfect: keep checking.' }],
        scene: { ents: { case: null, board: null, tg3: null, vdb: { state: 'dim' },
            claims: { type: 'card', pos: [250, -100], title: 'supported by chunks?', icon: 'list', color: 'white', lines: ['refund goes to UPI    yes', 'in 5 working days     yes', 'after pickup          yes', 'plus a ₹50 bonus      NO'] },
            faith: { type: 'note', pos: [250, -10], text: 'faithfulness = 3 / 4 = 0.75', tone: 'accent' },
            judge: { type: 'chip', pos: [250, 110], top: 'judge', label: 'LLM judge', sub: 'rubric: pass / fail', state: 'hl' },
            priya: { type: 'user', pos: [-190, 150], label: 'Priya', sub: 'human labels' },
            tg5: { type: 'tag', of: 'judge', text: 'bias: first, longer, own style', dx: 0, dy: -30, tone: 'bad' } },
          links: { r4: null, j1: { from: 'llm', to: 'judge' }, j2: { from: 'priya', to: 'judge', dashed: true } },
          flows: [{ path: ['bot', 'llm'], kind: 'req', label: 'chunks', every: 6.5 },
            { path: ['llm', 'judge'], kind: 'data', label: 'answer', delay: 1.4, every: 6.5 },
            { path: ['priya', 'judge'], kind: 'msg', label: 'agree?', delay: 3.2, every: 6.5 }] },
      },
      {
        short: 'Gate & monitor', kind: 'how', title: 'Gate every change, then watch production',
        body: [
          'Before launch, the eval set is your regression test. Every prompt edit or model upgrade reruns it and is compared with the last baseline; a drop blocks the release. Then roll out to a small share of traffic first.',
          'After launch, log a **trace** of every request: prompt, retrieved chunks, answer, tokens, latency, cost. Collect thumbs up and down, sample answers for human review, and alert when scores fall. Inputs and documents change, so quality can **drift**. Each new failure becomes a new eval case.',
        ],
        blocks: [
          { type: 'flow', items: ['Change', 'Run evals', 'Beat baseline?', 'Rollout', 'Trace + feedback', 'New cases'], hl: [1, 2] },
          { type: 'callout', tone: 'warning', text: 'Strip personal data (phone numbers, UPI IDs) from traces. Logs and alerts: lesson 28.' },
        ],
        scene: { reset: true, ents: { ...OPS },
          links: OPS_LINKS, flows: OPS_FLOWS },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['This was asked on 14 of the 15 lists in the research. Interviewers listen for a measured loop, not a feeling that it works.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'Evaluating an LLM app means measuring answer quality on a fixed set of real test cases, scoring retrieval and generation separately, before every release and continuously in production.' },
          { type: 'say', title: '30-second answer', text: 'I build an eval set of real questions with expected answers and source chunks, including out-of-scope cases. I score retrieval with recall at k and MRR, and answers with faithfulness, relevance and correctness, using code checks, an LLM judge checked against human labels, and some human review. The set gates every prompt or model change. In production I trace requests, collect feedback and turn failures into new cases. To reduce hallucinations I ground answers with citations, allow I don\'t know, and validate output.' },
          { type: 'qa', items: [
            { q: 'A RAG answer is wrong. How do you debug it?', a: 'Check whether the right chunk was retrieved. If not, fix retrieval (chunking, k, hybrid, filters). If yes, fix generation (prompt, chunk order, model). Score both halves on the eval set.' },
            { q: 'What is faithfulness?', a: 'The share of the answer\'s claims that the retrieved context supports. It catches answers that add facts not in the sources.' },
            { q: 'What can go wrong with LLM-as-a-judge?', a: 'Position, length and self-preference bias, and drift when the judge model changes. Use pass/fail or pairwise grading and calibrate on human labels.' }] },
        ],
        scene: { ents: { gate: { state: 'hl' } }, flows: OPS_FLOWS },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['You cannot see quality by eye. Measure it, gate on it, and keep feeding real failures back into the eval set.'],
        blocks: [{ type: 'checklist', items: [
          'Hallucination = fluent but unsupported. Ground it, allow I don\'t know, constrain and validate output.',
          'Eval set: real questions + expected answers + source chunks, including edge cases.',
          'Wrong answer? Retrieval (recall@k, MRR) or generation (faithfulness, relevance, correctness).',
          'LLM judges are biased: rubric, pass/fail or pairwise, check against human labels.',
          'Rerun evals on every change; trace, collect feedback and watch for drift in production.'] }],
        scene: { ents: { evals: { state: 'hl' } }, flows: OPS_FLOWS },
      },
    ],
  });
})();
