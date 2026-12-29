/* Lesson 45: Prompts and Structured Output (research: notes/research/R5-ai-eng.md, lesson L3) */
(() => {
  // --- the pipeline: user → your backend (builds the prompt) → model → validator → database ---
  const BASE = {
    asha: { type: 'user', pos: [-340, 70], label: 'Asha' },
    api: { type: 'server', pos: [-190, 20], label: 'Your backend', sub: 'builds the prompt' },
    llm: { type: 'chip', pos: [20, -10], top: 'LLM', label: 'Model' },
  };
  const LINKS = { l1: { from: 'asha', to: 'api' }, l2: { from: 'api', to: 'llm', label: 'prompt' } };
  const CHECK = {
    gate: { type: 'box', pos: [205, 70], size: [30, 84, 52], color: 'green', icon: 'shield', label: 'Validator' },
    rows: { type: 'db', pos: [330, 135], label: 'Disputes DB' },
  };
  const CHECK_LINKS = { l3: { from: 'llm', to: 'gate' }, l4: { from: 'gate', to: 'rows' } };
  const JSON_CARD = { type: 'card', pos: [215, -96], title: 'Model output', icon: 'code', color: 'teal', lines: ['{ "txn_id": "UPI4821",', '  "amount": 500,', '  "issue": "not_credited" }'] };

  BK.lesson({
    id: 'prompting-structured-output',
    summary: 'A prompt is built by your code: the system prompt sets the rules, examples steer the format, and a JSON schema plus validation makes the output safe to use.',
    minutes: 9,
    pronounce: { Pydantic: 'pie-dantic', UPI: 'U P I', ShopIn: 'Shop In' },
    goals: [
      { text: 'System, user and assistant messages', step: 1 },
      { text: 'Clear instructions, with data kept apart', step: 2 },
      { text: 'Zero-shot vs few-shot prompting', step: 3 },
      { text: 'Chain-of-thought: when it helps, what it costs', step: 4 },
      { text: 'Getting reliable JSON out of a model', step: 5 },
      { text: 'Validating output and versioning prompts', step: 6 },
    ],
    steps: [
      {
        short: 'Roles', kind: 'concept', title: 'A prompt is a list of messages with roles',
        body: [
          'The **system** prompt holds your app\'s rules: who the model is, what it may do, the tone. **User** messages carry what the person typed. **Assistant** messages are the model\'s earlier replies, sent back for context.',
          'Your backend assembles this list on every call: the fixed rules from your template, the history, and the new user text. The user never writes the system prompt.',
        ],
        blocks: [{ type: 'callout', tone: 'warning', text: 'Models are trained to treat the system prompt as the app\'s rules, but it is not a security wall. Lesson 50 shows how user text can try to override it.' }],
        scene: { ents: { ...BASE,
            msgs: { type: 'card', pos: [-215, -92], title: 'messages', icon: 'list', lines: ['system: You are ShopIn support.', 'user: Where is my order?', 'assistant: It ships today.', 'user: Change the address?'] },
            tg1: { type: 'tag', of: 'api', text: 'adds the system rules', dx: 70, dy: 60, tone: 'accent' } },
          links: LINKS,
          flows: [{ path: ['asha', 'api'], kind: 'req', label: 'user text', every: 6 },
            { path: ['api', 'llm'], kind: 'req', label: 'all messages', back: { kind: 'res', label: 'assistant' }, delay: 1.2, every: 6 }] },
      },
      {
        short: 'Clear instructions', kind: 'how', title: 'Write it like a brief for a new colleague',
        body: [
          'State the **role**, the **task**, the **rules** and the exact **output format**. Vague prompts get vague answers.',
          'Keep instructions and data apart: wrap the documents or the user\'s text in tags like `<docs>`, so the model does not mistake data for orders. For a docs chatbot, add the rule: answer only from the documents, and say *I don\'t know* when the answer is not there.',
        ],
        blocks: [{ type: 'pre', text: 'You are ShopIn\'s support assistant.\nAnswer ONLY from <docs>. If the answer\nis not there, say "I don\'t know".\nReply in at most 3 sentences.\n<docs>{retrieved_text}</docs>\n<question>{user_question}</question>' }],
        scene: { ents: { msgs: null, tg1: null,
            tpl: { type: 'card', pos: [-215, -92], title: 'system prompt template', icon: 'file', color: 'purple', lines: ['role: ShopIn support assistant', 'rule: answer only from <docs>', 'else: say "I don\'t know"', 'format: max 3 sentences'] },
            docs: { type: 'stack', pos: [-40, 140], n: 4, color: 'white', top: 'docs', label: 'Help docs' },
            tg2: { type: 'tag', of: 'docs', text: 'goes inside <docs> tags', dx: 110, dy: -10, tone: 'info' } },
          links: { l5: { from: 'docs', to: 'api' } },
          flows: [{ path: ['docs', 'api'], kind: 'data', label: '<docs>', every: 6 },
            { path: ['asha', 'api'], kind: 'req', label: '<question>', delay: 0.6, every: 6 },
            { path: ['api', 'llm'], kind: 'req', label: 'rules + data', back: { kind: 'ok', label: 'grounded answer' }, delay: 2, every: 6 }] },
      },
      {
        short: 'Few-shot', kind: 'how', title: 'Zero-shot vs few-shot: show, don\'t just tell',
        body: [
          '**Zero-shot** means instructions only. **Few-shot** adds a few worked examples: an input, then the exact output you want. Examples are one of the most reliable ways to fix the format, the tone and the labels.',
          'Use about 3 to 5 examples that look like real inputs and cover the tricky cases. They are sent on every call, so they cost input tokens: keep them short.',
        ],
        blocks: [{ type: 'pre', text: 'Complaint: money debited, not received\nLabel: not_credited\nComplaint: charged twice for one order\nLabel: charged_twice\nComplaint: {new_complaint}\nLabel:' }],
        scene: { ents: { tpl: null, docs: null, tg2: null,
            ex: { type: 'card', pos: [-215, -92], title: 'few-shot examples', icon: 'list', color: 'yellow', lines: ['in:  "money debited, not received"', 'out: not_credited', 'in:  "charged twice for one order"', 'out: charged_twice'] },
            lab: { type: 'card', pos: [215, -96], title: 'Model output', icon: 'tag', color: 'green', lines: ['Label: not_credited'] },
            llm: { state: 'hl' } },
          links: { l6: { from: 'llm', to: 'lab' } },
          flows: [{ path: ['asha', 'api'], kind: 'req', label: 'new complaint', every: 6 },
            { path: ['api', 'llm'], kind: 'req', label: 'examples + input', delay: 1, every: 6 },
            { path: ['llm', 'lab'], kind: 'ok', label: 'same format', delay: 2.8, every: 6 }] },
      },
      {
        short: 'Chain-of-thought', kind: 'how', title: 'Chain-of-thought: reason first, then answer',
        body: [
          'For multi-step problems, like working out a refund from several transactions, ask the model to **think step by step** before the final answer. Writing out the steps helps on such tasks.',
          'Ask for the final answer inside its own tag, like `<answer>`, so your code can pull it out. The cost is more output tokens and more time, so skip it for simple lookups. Newer reasoning models think by themselves: you just turn thinking on.',
        ],
        blocks: [{ type: 'compare', left: { title: 'Use it for', items: ['multi-step maths or logic', 'comparing several records', 'decisions with rules'] }, right: { title: 'Skip it for', items: ['simple lookups', 'labels and extraction', 'tight latency budgets'] } }],
        scene: { ents: { ex: null, lab: null,
            think: { type: 'card', pos: [215, -96], title: 'reasoning (more tokens)', icon: 'brain', color: 'white', lines: ['1. 10:02 debit of ₹500', '2. 10:30 reversal of ₹500', '3. net loss = ₹0'] },
            ans: { type: 'card', pos: [250, 110], title: '<answer>', icon: 'check', color: 'green', lines: ['No refund due: reversed', 'at 10:30.'] },
            llm: { state: 'busy' } },
          links: { l7: { from: 'llm', to: 'think', dashed: true }, l8: { from: 'llm', to: 'ans' } },
          flows: [{ path: ['api', 'llm'], kind: 'req', label: 'think step by step', every: 6.5 },
            { path: ['llm', 'think'], kind: 'token', count: 3, gap: 0.4, delay: 1.2, every: 6.5 },
            { path: ['llm', 'ans'], kind: 'ok', label: 'answer', delay: 3.4, every: 6.5 }] },
      },
      {
        short: 'JSON output', kind: 'how', title: 'Structured output: JSON your code can use',
        body: [
          'Your code cannot parse a friendly paragraph. Ask for **JSON** that matches a **schema**: field names, types and allowed values. Best is the provider\'s **structured output** mode: you pass the JSON schema, and the reply is constrained to it.',
          'Plain *JSON mode* only promises valid JSON, not your fields. Tool calling can also return arguments that follow a schema (lesson 49). Use a low temperature for extraction.',
        ],
        blocks: [{ type: 'code', lang: 'json', lines: ['{"type": "object",', ' "properties": {', '  "txn_id": {"type": "string"},', '  "amount": {"type": "number"},', '  "issue": {"enum": ["not_credited",', '    "charged_twice"]}},', ' "required": ["txn_id", "amount",', '   "issue"]}'], caption: 'A JSON schema for the UPI-dispute assistant.' }],
        scene: { ents: { think: null, ans: null,
            cmp: { type: 'card', pos: [-215, -92], title: 'complaint (free text)', icon: 'mail', color: 'blue', paper: true, mono: false, lines: ['I paid 500 to a shop by UPI,', 'ref UPI4821. Money gone,', 'shop says not received!'] },
            out: { ...JSON_CARD },
            schema: { type: 'stack', pos: [-30, -150], n: 2, color: 'purple', top: 'schema', label: 'JSON schema' } },
          links: { l9: { from: 'llm', to: 'out' }, l10: { from: 'schema', to: 'llm', dashed: true } },
          flows: [{ path: ['asha', 'api', 'llm'], kind: 'req', label: 'complaint', every: 6 },
            { path: ['schema', 'llm'], kind: 'event', label: 'schema', delay: 0.8, every: 6 },
            { path: ['llm', 'out'], kind: 'data', label: 'JSON', delay: 2.6, every: 6 }] },
      },
      {
        short: 'Validate', kind: 'how', title: 'Validate before you trust it',
        body: [
          'Never use model output blindly. Parse it and check it against the schema in code, for example with **Pydantic**. Even structured output can be cut off by max_tokens or come back as a refusal.',
          'If the check fails, retry once with the error message in the prompt, then fall back: a safe default, a human queue, or a clear error. Keep prompts in code with a version, and run your eval set before changing one (lesson 48).',
        ],
        blocks: [{ type: 'code', lang: 'python', lines: [
          'class Claim(BaseModel):',
          '    txn_id: str',
          '    amount: float',
          '    issue: str',
          'try:',
          '    c = Claim.model_validate_json(s)',
          'except ValidationError as e:',
          '    retry_with_error(e)  # once'], caption: 'Pydantic v2. On a second failure: fall back.' }],
        scene: { ents: { cmp: null, schema: null, ...CHECK, gate: { ...CHECK.gate, state: 'hl' },
            tg3: { type: 'tag', of: 'gate', text: 'schema check', dx: -90, dy: -6, tone: 'good' } },
          links: { l9: null, l10: null, ...CHECK_LINKS },
          flows: [{ path: ['llm', 'gate', 'rows'], kind: 'ok', label: 'valid JSON', every: 7 },
            { path: ['llm', 'gate'], kind: 'fail', label: 'missing amount', drop: true, delay: 3, every: 7 },
            { path: ['gate', 'llm'], kind: 'event', label: 'retry + error', delay: 4.4, every: 7 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['Interviewers check whether you treat prompts as engineered, tested code, and model output as untrusted input.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'Prompt engineering is designing the model\'s input so it does a task reliably: clear rules in the system prompt, data kept apart in tags, a few examples for the format, and a schema for the output.' },
          { type: 'say', title: '30-second answer', text: 'The system prompt holds the app\'s rules; user messages hold the person\'s text, and my backend assembles both on every call. I give a clear role, task, constraints and output format, and wrap documents in tags. Zero-shot works for simple tasks; few-shot examples fix the format and labels. Chain-of-thought helps multi-step reasoning but costs tokens and time. For machine-readable output I use structured output with a JSON schema, validate it with Pydantic, retry once with the error, then fall back. Prompts are versioned and every change runs the evals.' },
          { type: 'qa', items: [
            { q: 'System prompt vs user prompt?', a: 'The system prompt is set by the developer: role, rules, format. The user prompt is what the person typed. The backend combines them on each call.' },
            { q: 'Zero-shot vs few-shot?', a: 'Zero-shot gives only instructions; few-shot adds a few input→output examples, which makes the format and labels much more consistent.' },
            { q: 'How do you get reliable JSON?', a: 'Use the provider\'s structured output with a JSON schema (or a tool schema), keep temperature low, validate in code, retry once with the error, then fall back.' }] },
        ],
        scene: { ents: { tg3: null, out: { ...JSON_CARD } },
          flows: [{ path: ['asha', 'api', 'llm'], kind: 'req', label: 'complaint', every: 7 },
            { path: ['llm', 'gate', 'rows'], kind: 'ok', label: 'valid JSON', delay: 2.4, every: 7 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['A good prompt is built by code, tested like code, and its output is checked like any user input.'],
        blocks: [{ type: 'checklist', items: [
          'System prompt = the app\'s rules; user messages = the person\'s text; your code joins them.',
          'Be clear: role, task, rules, format. Put data inside tags, apart from instructions.',
          'Few-shot examples fix format and labels; chain-of-thought helps multi-step tasks but costs tokens.',
          'Structured output with a JSON schema; JSON mode alone does not enforce fields.',
          'Validate with a schema, retry once, then fall back; version prompts and run evals.'] }],
        scene: { ents: { gate: { state: 'good' } },
          flows: [{ path: ['asha', 'api', 'llm', 'gate', 'rows'], kind: 'req', label: 'complaint → row', every: 7, speed: 300 }] },
      },
    ],
  });
})();
