/* Lesson 51: Prompting vs RAG vs Fine-Tuning, and Serving Models (research: notes/research/R5-ai-eng.md L9; notes/research/lessons/51-rag-finetuning-serving.md) */
(() => {
  // --- serving picture (steps 6-8): users and nightly jobs → load balancer → GPU servers running vLLM ---
  const SERVE = {
    users: { type: 'user', pos: [-330, 110], label: 'Users', sub: 'online' },
    jobs: { type: 'queue', pos: [-260, -120], items: ['c1', 'c2', 'c3'], itemColor: 'teal', label: 'Nightly jobs', sub: 'batch' },
    lb: { type: 'box', pos: [-110, 20], size: [64, 64, 34], color: 'purple', icon: 'arrow', label: 'Load balancer' },
    g1: { type: 'server', pos: [90, -90], label: 'GPU server 1', sub: 'vLLM' },
    g2: { type: 'server', pos: [140, 90], label: 'GPU server 2', sub: 'vLLM' },
    kv: { type: 'meter', pos: [300, -10], value: 0.65, w: 130, top: 'GPU memory: weights + KV', color: 'yellow' },
  };
  const SERVE_LINKS = { s1: { from: 'users', to: 'lb' }, s2: { from: 'jobs', to: 'lb', dashed: true }, s3: { from: 'lb', to: 'g1' }, s4: { from: 'lb', to: 'g2' } };
  const SERVE_FLOWS = [
    { path: ['users', 'lb', 'g1'], kind: 'req', label: 'chat', back: { kind: 'token', label: 'tokens' }, every: 7 },
    { path: ['users', 'lb', 'g2'], kind: 'req', label: 'chat', back: { kind: 'token', label: 'tokens' }, delay: 1.2, every: 7 },
    { path: ['jobs', 'lb', 'g2'], kind: 'job', count: 3, gap: 0.4, delay: 3.4, every: 7 },
  ];

  BK.lesson({
    id: 'rag-finetuning-serving',
    summary: 'Change the prompt for instructions, retrieval for knowledge, weights for behaviour. If you own the weights, you also run the GPUs: hosting, batching and quantization.',
    minutes: 10,
    pronounce: { LoRA: 'Laura', QLoRA: 'Q Laura', PEFT: 'peft', vLLM: 'V L L M', JSONL: 'Jason L' },
    goals: [
      { text: 'The three levers: prompt, RAG, fine-tuning', step: 1 },
      { text: 'When RAG, when fine-tuning (two real cases)', step: 2 },
      { text: 'What fine-tuning needs: data and evals', step: 3 },
      { text: 'LoRA and PEFT in one picture', step: 4 },
      { text: 'Hosted API vs self-hosting; quantization', step: 5 },
      { text: 'Serving: online vs batch, vLLM, KV cache', step: 6 },
    ],
    steps: [
      {
        short: 'Three levers', kind: 'concept', title: 'Three levers: prompt, retrieval, weights',
        body: [
          'When an LLM feature falls short, there are three levers. Change the **prompt** for instructions. Add **retrieval** (RAG) for knowledge it lacks. Change the **weights** with fine-tuning for behaviour: a fixed format, tone or narrow skill.',
          'Pull them in that order. Start with a prompt and an eval set (lesson 48), add RAG when facts are missing, and fine-tune only when prompting cannot make the behaviour consistent. They combine: a fine-tuned model can still use RAG.',
        ],
        blocks: [{ type: 'flow', items: ['Prompt + evals', 'Add RAG', 'Fine-tune'], hl: [0] }],
        scene: { ents: {
            llm: { type: 'chip', pos: [20, 20], top: 'LLM', label: 'Model', state: 'hl' },
            prompt: { type: 'card', pos: [-250, -95], title: 'prompt', icon: 'file', color: 'blue', lines: ['rules + few-shot examples'] },
            vdb: { type: 'db', pos: [-240, 120], r: 32, color: 'purple', label: 'Vector DB', sub: 'knowledge (RAG)' },
            wts: { type: 'stack', pos: [250, -50], n: 5, color: 'slate', top: 'weights', label: 'Weights', sub: 'behaviour (fine-tune)' },
            out: { type: 'card', pos: [230, 160], title: 'better answer', icon: 'check', color: 'green', lines: ['right facts, right style'] } },
          links: { p1: { from: 'prompt', to: 'llm' }, p2: { from: 'vdb', to: 'llm' }, p3: { from: 'wts', to: 'llm' }, p4: { from: 'llm', to: 'out', dashed: true } },
          flows: [{ path: ['prompt', 'llm'], kind: 'req', label: 'instructions', every: 6 },
            { path: ['vdb', 'llm'], kind: 'data', label: 'facts', delay: 1.4, every: 6 },
            { path: ['wts', 'llm'], kind: 'event', label: 'style', delay: 2.8, every: 6 },
            { path: ['llm', 'out'], kind: 'ok', delay: 4.2, every: 6 }] },
      },
      {
        short: 'RAG or fine-tune', kind: 'compare', title: 'RAG or fine-tuning? Two real cases',
        body: [
          'The ShopIn support bot must quote refund policies that change every month, and cite them. That is knowledge, so use **RAG**: update the document, re-index, done. Fine-tuning is not the tool for facts, and it cannot cite sources.',
          'The call-transcript summarizer must write every summary in one fixed house style, thousands of times a day. That is behaviour, so **fine-tune** a small model: it follows the style without long instructions, and a small model is cheaper and faster per call.',
        ],
        blocks: [{ type: 'compare', left: { title: 'RAG', items: ['new or changing facts', 'needs citations', 'update by re-indexing'] }, right: { title: 'Fine-tuning', items: ['fixed format or tone', 'shorter prompt, smaller model', 'retrain to change it'] } }],
        scene: { reset: true, ents: {
            docs: { type: 'stack', pos: [-280, -120], n: 4, color: 'white', top: 'policy', label: 'Policies' },
            vdb: { type: 'db', pos: [-110, -115], r: 30, color: 'purple', label: 'Vector DB' },
            big: { type: 'chip', pos: [70, -110], top: 'LLM', label: 'Support bot' },
            ans: { type: 'card', pos: [265, -90], title: 'answer', icon: 'check', color: 'green', lines: ['5 working days [1]'] },
            calls: { type: 'stack', pos: [-280, 90], n: 4, color: 'yellow', top: 'calls', label: 'Transcripts' },
            small: { type: 'chip', pos: [-40, 110], size: [56, 56], top: 'small', label: 'Fine-tuned model', state: 'hl' },
            sum: { type: 'card', pos: [220, 150], title: 'summary', icon: 'file', color: 'teal', lines: ['Issue: refund delay', 'Action: ticket T-81'] },
            tg1: { type: 'tag', of: 'vdb', text: 'policy changed? re-index', dy: -30, tone: 'info' },
            tg2: { type: 'tag', of: 'small', text: 'style learned in weights', dx: 60, dy: -30, tone: 'accent' } },
          links: { r1: { from: 'docs', to: 'vdb' }, r2: { from: 'vdb', to: 'big' }, r3: { from: 'big', to: 'ans', dashed: true },
            f1: { from: 'calls', to: 'small' }, f2: { from: 'small', to: 'sum', dashed: true } },
          flows: [{ path: ['docs', 'vdb', 'big'], kind: 'data', label: 'policy', every: 6 },
            { path: ['big', 'ans'], kind: 'ok', delay: 2.4, every: 6 },
            { path: ['calls', 'small', 'sum'], kind: 'job', label: 'transcript', delay: 1, every: 6 }] },
      },
      {
        short: 'Data for tuning', kind: 'how', title: 'What fine-tuning needs: examples and evals',
        body: [
          'Training data is a set of example conversations: an input and the exact output you want, in the same format the app will send. Quality beats volume. OpenAI\'s guide needs at least 10 examples and suggests starting with 50 good ones.',
          'Build the eval set first, so you can prove the tuned model beats a good prompt. Check what your provider offers: OpenAI\'s self-serve fine-tuning API shut down in December 2026 and Anthropic\'s API does not currently offer fine-tuning, so teams often tune an open-weight model themselves.',
        ],
        blocks: [{ type: 'pre', text: '{"messages": [\n  {"role": "user",\n   "content": "<transcript>"},\n  {"role": "assistant",\n   "content": "<house-style summary>"}]}' }],
        scene: { reset: true, ents: {
            ex: { type: 'stack', pos: [-300, -60], n: 5, color: 'yellow', top: 'JSONL', label: 'Examples', sub: '50 good ones' },
            train: { type: 'box', pos: [-130, 0], size: [70, 70, 40], color: 'purple', icon: 'gear', label: 'Training job', state: 'busy' },
            small: { type: 'chip', pos: [40, 60], size: [56, 56], top: 'small', label: 'Tuned model' },
            gate: { type: 'box', pos: [190, 10], size: [30, 84, 52], color: 'green', icon: 'shield', label: 'Eval gate', sub: 'beats the prompt?' },
            prod: { type: 'server', pos: [320, 90], units: 2, label: 'Production' } },
          links: { d1: { from: 'ex', to: 'train' }, d2: { from: 'train', to: 'small' }, d3: { from: 'small', to: 'gate' }, d4: { from: 'gate', to: 'prod' } },
          flows: [{ path: ['ex', 'train'], kind: 'data', count: 3, gap: 0.4, every: 7 },
            { path: ['train', 'small'], kind: 'event', label: 'new weights', delay: 2, every: 7 },
            { path: ['small', 'gate', 'prod'], kind: 'ok', label: 'passed', delay: 3.6, every: 7 }] },
      },
      {
        short: 'LoRA & PEFT', kind: 'how', title: 'LoRA: train a small add-on, not the whole model',
        body: [
          'Full fine-tuning updates every weight: heavy on GPU memory, with a full copy of the model per task. **PEFT** methods train only a small number of extra parameters. The common one, **LoRA**, freezes the base weights and trains small low-rank matrices added to each layer.',
          'In the LoRA paper this cut trainable parameters about 10,000 times and GPU memory about 3 times for a huge model, with no extra delay at inference. QLoRA applies LoRA on a 4-bit base model.',
        ],
        blocks: [{ type: 'compare', left: { title: 'Full fine-tuning', items: ['all weights change', 'big GPU memory', 'full copy per task'] }, right: { title: 'LoRA', items: ['base stays frozen', 'tiny adapter trained', 'swap adapters per task'] } }],
        scene: { reset: true, ents: {
            ex: { type: 'stack', pos: [-300, 100], n: 4, color: 'yellow', top: 'data', label: 'Examples' },
            base: { type: 'box', pos: [-60, 40], size: [130, 130, 56], color: 'slate', icon: 'lock', label: 'Base model', sub: 'frozen' },
            a1: { type: 'box', pos: [200, -110], size: [44, 44, 20], color: 'accent', icon: 'layers', label: 'Summary adapter', state: 'hl' },
            a2: { type: 'box', pos: [230, 110], size: [44, 44, 20], color: 'teal', icon: 'layers', label: 'Support adapter' },
            tg3: { type: 'tag', of: 'a1', text: 'only this is trained', dx: -150, dy: -10, tone: 'accent' } },
          links: { l0: { from: 'ex', to: 'base' }, l2: { from: 'base', to: 'a1' }, l3: { from: 'base', to: 'a2', dashed: true } },
          flows: [{ path: ['ex', 'base', 'a1'], kind: 'data', label: 'train', count: 3, gap: 0.5, every: 6 },
            { path: ['ex', 'base'], kind: 'fail', label: 'no change', drop: true, delay: 3.2, every: 6 }] },
      },
      {
        short: 'API or self-host', kind: 'tradeoff', title: 'Hosted API or your own GPUs?',
        body: [
          'A hosted API means no GPUs to manage and pay-per-token pricing, but your data goes to a third party (lesson 50). **Self-hosting** an open-weight model gives control and privacy, but you run the GPUs, scaling and uptime. Rule of thumb: API first; self-host when cost or compliance demands.',
          'The weights must fit in GPU memory: an 8-billion-parameter model needs about 16 GB in 16-bit. **Quantization** stores weights in fewer bits, about 4 to 5 GB at 4-bit, with some accuracy loss. **Distillation** trains a small model to imitate a big one.',
        ],
        blocks: [{ type: 'table', head: ['', 'Hosted API', 'Self-hosted'], rows: [['GPUs', 'the provider\'s', 'yours'], ['pricing', 'per token', 'GPUs you pay for'], ['data', 'sent out', 'stays in-house'], ['ops work', 'low', 'high']] }],
        scene: { reset: true, ents: {
            app: { type: 'server', pos: [-200, 60], label: 'Your backend' },
            cloud: { type: 'cloud', pos: [-200, -110], w: 140, top: 'Hosted API', label: 'per token' },
            gzone: { type: 'zone', pos: [170, 60], size: [240, 200], label: 'Your GPUs' },
            gpu1: { type: 'chip', pos: [160, 30], top: 'GPU', label: 'GPU 1' },
            gpu2: { type: 'chip', pos: [300, 120], top: 'GPU', label: 'GPU 2' },
            m16: { type: 'meter', pos: [160, -150], value: 0.8, w: 150, top: '8B model, 16-bit: ~16 GB', color: 'red' },
            m4: { type: 'meter', pos: [160, -100], value: 0.25, w: 150, top: '4-bit quantized: ~4-5 GB', color: 'green' } },
          links: { h1: { from: 'app', to: 'cloud', dashed: true }, h2: { from: 'app', to: 'gpu1' } },
          flows: [{ path: ['app', 'cloud'], kind: 'req', label: 'data leaves', back: { kind: 'res', label: 'answer' }, every: 6 },
            { path: ['app', 'gpu1'], kind: 'req', label: 'stays in-house', back: { kind: 'ok', label: 'answer' }, delay: 2.6, every: 6 }] },
      },
      {
        short: 'Serving', kind: 'how', title: 'Serving: online, batch, and the KV cache',
        body: [
          '**Online** inference answers a user who is waiting, so latency matters: watch time to first token and tokens per second (lesson 44). **Batch** inference runs offline, like summarizing yesterday\'s calls; cost matters more, and provider batch APIs are cheaper (Anthropic: half price).',
          'If you self-host, a serving engine such as **vLLM** batches incoming requests continuously and exposes an OpenAI-compatible API. It manages the **KV cache**: stored attention data for past tokens, so each new token is fast, at the cost of GPU memory. Scale out with replicas behind a load balancer.',
        ],
        blocks: [{ type: 'compare', left: { title: 'Online', items: ['a user is waiting', 'latency first', 'support chat'] }, right: { title: 'Batch', items: ['nobody is waiting', 'cost first', 'nightly summaries'] } }],
        scene: { reset: true, ents: { ...SERVE, lb: { ...SERVE.lb, state: 'hl' } }, links: SERVE_LINKS, flows: SERVE_FLOWS },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['This was on 11 of the 15 lists. Answer by the problem: instructions, knowledge or behaviour, then say who runs the model.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'Prompting changes the instructions, RAG adds knowledge at question time, and fine-tuning changes the model\'s weights to learn a behaviour such as a format, tone or narrow task.' },
          { type: 'say', title: '30-second answer', text: 'I start with a prompt and an eval set. If the model lacks private or changing facts, I add RAG, which also gives citations. I fine-tune only for consistent behaviour, like a fixed summary format at high volume, usually with LoRA on a smaller open model, and I prove it on the evals. For serving, I use a hosted API first, and self-host when cost or compliance demands, with vLLM, quantization to fit GPU memory, batch jobs for offline work, and replicas behind a load balancer.' },
          { type: 'qa', items: [
            { q: 'Can fine-tuning teach the model our latest policies?', a: 'Not reliably, and it cannot cite them. Facts that change belong in RAG; fine-tuning is for behaviour.' },
            { q: 'What is LoRA?', a: 'A PEFT method: freeze the base weights and train small low-rank matrices added to each layer. Far less memory, and small adapters you can swap.' },
            { q: 'What is quantization?', a: 'Storing weights in fewer bits (8 or 4 instead of 16) to cut memory and cost, with some accuracy loss.' }] },
        ],
        scene: { ents: { lb: { state: 'hl' } }, flows: SERVE_FLOWS },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap: which lever, which way to run it',
        body: ['Pick the lever by the problem, prove it with evals, then pick how to run the model.'],
        blocks: [
          { type: 'table', head: ['You need', 'Use'], rows: [['clearer instructions', 'prompt, few-shot'], ['changing facts', 'RAG + citations'], ['fixed style at scale', 'fine-tune (LoRA)'], ['data stays in-house', 'self-host'], ['big offline jobs', 'batch']] },
          { type: 'checklist', items: [
            'Start with a prompt and evals; fine-tuning is not for facts.',
            'LoRA trains a small adapter on frozen weights.',
            'API first; self-host for cost or compliance; quantize to fit.',
            'Online = latency, batch = cost; vLLM batches and manages the KV cache.'] },
        ],
        scene: { ents: { g1: { state: 'busy' }, g2: { state: 'busy' } }, flows: SERVE_FLOWS },
      },
    ],
  });
})();
