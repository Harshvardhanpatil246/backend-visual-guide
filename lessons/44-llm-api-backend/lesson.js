/* Lesson 44: Calling an LLM API from Your Backend (research: notes/research/R5-ai-eng.md, lesson L2) */
(() => {
  // --- clients, the backend, the model provider ---
  const BASE = {
    cpad: { type: 'pad', pos: [-275, 40], size: [110, 110, 12], label: 'Clients' },
    bpad: { type: 'pad', pos: [-30, 0], size: [150, 130, 12], label: 'Backend' },
    laptop: { type: 'laptop', on: 'cpad', pos: [-270, 8], label: 'Browser', top: 'ShopIn chat' },
    api: { type: 'server', on: 'bpad', pos: [-22, -18], label: 'API server', sub: 'Python · FastAPI' },
    llm: { type: 'cloud', pos: [270, -40], w: 150, top: 'LLM API', label: 'Model provider' },
  };
  const LINKS = { l1: { from: 'laptop', to: 'api' }, l2: { from: 'api', to: 'llm', label: 'HTTPS' } };
  const DATA = {
    dpad: { type: 'pad', pos: [150, 125], size: [110, 100, 12], label: 'Data' },
    chats: { type: 'db', on: 'dpad', pos: [158, 100], label: 'Chats DB' },
  };
  const DATA_LINKS = { l3: { from: 'api', to: 'chats', label: 'SQL' } };

  BK.lesson({
    id: 'llm-api-backend',
    summary: 'One LLM call is a stateless HTTPS request priced in tokens. Your backend keeps the chat history, streams the answer, retries safely and controls the cost.',
    minutes: 9,
    pronounce: { max_tokens: 'max tokens', stop_reason: 'stop reason', 'Retry-After': 'retry after', ShopIn: 'Shop In', SDKs: 'S D Ks', SDK: 'S D K' },
    goals: [
      { text: 'What a request and response to an LLM API contain', step: 1 },
      { text: 'Why the API is stateless and how chat memory works', step: 2 },
      { text: 'Streaming answers and timeouts', step: 3 },
      { text: 'Handling 429 rate limits and retries', step: 4 },
      { text: 'Estimating and capping the cost', step: 5 },
      { text: 'Levers for latency and cost, including caching', step: 6 },
    ],
    steps: [
      {
        short: 'The request', kind: 'concept', title: 'One LLM call is one HTTPS request',
        body: [
          'Your backend calls the model over HTTPS, like any third-party API. The request names the **model**, sends the **messages** (each with a role: user or assistant), an optional **system** prompt with the rules, and **max_tokens**, a cap on the answer length.',
          'The response holds the text, a **stop reason** (finished, or cut off by max_tokens) and **usage**: input and output tokens, which is what you pay for. The API key stays on your server, never in the browser or app.',
        ],
        blocks: [{ type: 'code', lang: 'python', lines: [
          'client = anthropic.Anthropic()',
          'msg = client.messages.create(',
          '    model="claude-opus-5-6",',
          '    max_tokens=500,',
          '    system="You are ShopIn support.",',
          '    messages=history,   # the chat',
          ')',
          'print(msg.stop_reason, msg.usage)'], caption: 'Anthropic Python SDK, as in its docs. Other providers use the same idea.' }],
        scene: { ents: { ...BASE,
            req: { type: 'card', pos: [120, -118], title: 'Request', icon: 'arrow', color: 'blue', lines: ['model, system,', 'messages, max_tokens'] },
            res: { type: 'card', pos: [120, 158], title: 'Response', icon: 'check', color: 'green', lines: ['text: "It ships today"', 'stop_reason: end_turn', 'usage: 812 in, 95 out'] },
            tg1: { type: 'tag', of: 'api', text: 'API key lives here', dx: -40, dy: -40, tone: 'accent' } },
          links: LINKS,
          flows: [{ path: ['laptop', 'api', 'llm'], kind: 'req', label: 'Where is my order?', back: { kind: 'res', label: 'text + usage' }, every: 6.5 }] },
      },
      {
        short: 'Stateless', kind: 'concept', title: 'The API remembers nothing',
        body: [
          'Each call is **stateless**: the model does not remember your last message. To hold a conversation, your backend stores the chat in a database and sends the whole history with every new call.',
          'So every turn sends more tokens. That costs more and slowly fills the context window. When a chat grows long, keep the last few turns plus a short summary of the older ones.',
        ],
        blocks: [{ type: 'steps', items: ['Load this user\'s chat from the database.', 'Append the new message and send **all** of it.', 'Save the reply. Trim or summarize when the chat gets long.'] }],
        scene: { ents: { ...DATA, req: null, res: null, tg1: null,
            hist: { type: 'card', pos: [-230, -112], title: 'Sent on every turn', icon: 'list', lines: ['user: Where is my order?', 'bot: It ships today.', 'user: Change the address?'] },
            tg2: { type: 'tag', of: 'llm', text: 'no memory between calls', dy: -30, tone: 'bad' } },
          links: DATA_LINKS,
          flows: [{ path: ['api', 'chats'], kind: 'sql', label: 'load chat', back: { kind: 'data', label: '2 turns' }, every: 7 },
            { path: ['api', 'llm'], kind: 'req', label: 'all 3 turns', back: { kind: 'res', label: 'reply' }, delay: 2.2, every: 7 },
            { path: ['api', 'chats'], kind: 'sql', label: 'save reply', delay: 5.4, every: 7 }] },
      },
      {
        short: 'Streaming', kind: 'how', title: 'Stream the answer, and set a timeout',
        body: [
          'A long answer can take many seconds. With **streaming**, the provider sends tokens as server-sent events while it writes them, and your backend relays them to the browser over SSE (lesson 9). The user sees words in a moment, not a blank screen.',
          'Measure **time to first token** apart from the total time. Put a **timeout** on every model call, and cancel it when the user closes the page, so the server stops working for nobody.',
        ],
        blocks: [
          { type: 'code', lang: 'python', lines: [
            'with client.messages.stream(',
            '    model="claude-opus-5-6",',
            '    max_tokens=500,',
            '    messages=history,',
            ') as stream:',
            '    for text in stream.text_stream:',
            '        yield text  # to the browser'], caption: 'Streaming with the same SDK (as in its docs).' }
        ],
        scene: { ents: { hist: null, tg2: null,
            api: { badge: 'SSE' },
            tg3: { type: 'tag', of: 'laptop', text: 'words appear as they arrive', dx: 30, dy: -34, tone: 'good' },
            tg4: { type: 'tag', of: 'llm', text: 'stream: true', dy: -30, tone: 'info' } },
          links: { l1: { anim: true }, l2: { anim: true } },
          flows: [{ path: ['llm', 'api', 'laptop'], kind: 'token', count: 5, gap: 0.42, labels: ['Your', 'order', 'ships', 'today', '.'], every: 5 }] },
      },
      {
        short: 'Rate limits', kind: 'problem', title: 'Rate limits: 429 and safe retries',
        body: [
          'Providers cap **requests per minute** and **tokens per minute**. Over the limit you get `429 Too Many Requests`. When the provider is overloaded, you get an error such as `503` or `529`.',
          'Both are temporary: retry with exponential backoff plus jitter, and honor `Retry-After` when it is sent. Official SDKs already retry by default, so do not add a second retry loop. Lessons 25 and 26 explain backoff and rate limits.',
        ],
        blocks: [{ type: 'table', head: ['Status', 'What to do'], rows: [['`429`, `503`, `529`', 'temporary: back off, then retry'], ['`400`, `401`', 'your mistake: fix it, never retry']] }],
        scene: { ents: { tg3: null, tg4: null,
            rate: { type: 'meter', pos: [280, -150], value: 1, w: 130, top: 'tokens per minute: 100%', color: 'red' },
            tg5: { type: 'tag', of: 'api', text: 'wait 1s → 2s → 4s + jitter', dx: 10, dy: -44, tone: 'accent' },
            llm: { state: 'bad' } },
          links: { l1: { anim: false }, l2: { anim: false } },
          flows: [{ path: ['api', 'llm'], kind: 'fail', label: '429', drop: true, every: 6.5 },
            { path: ['api', 'llm'], kind: 'fail', label: '429', drop: true, delay: 1.6, every: 6.5 },
            { path: ['api', 'llm'], kind: 'req', label: 'retry', back: { kind: 'ok', label: '200' }, delay: 3.6, every: 6.5 }] },
      },
      {
        short: 'Cost', kind: 'concept', title: 'Cost is tokens times price',
        body: [
          'You pay per token, for input and output, and output tokens usually cost several times more. A support bot that sends a 2,000-token prompt and gets a 300-token answer pays for 2,300 tokens on every message.',
          'Control it in code: set **max_tokens**, record `usage` per user and per feature, and give each user or feature a daily budget that stops or downgrades heavy use.',
        ],
        blocks: [
          { type: 'formula', text: 'cost = input tokens × input price + output tokens × output price', note: 'Example prices (they change: check the provider page): $2 per million input, $10 per million output → 2,000 in + 300 out = $0.004 + $0.003 = $0.007 per message.' },
          { type: 'callout', tone: 'warning', text: 'A lakh messages a day at $0.007 is about $700 a day. Tokens add up fast.' },
        ],
        scene: { ents: { rate: null, tg5: null,
            bill: { type: 'card', pos: [-150, 178], title: 'One message', icon: 'coin', color: 'yellow', lines: ['input:  2,000 tokens', 'output:   300 tokens', 'cost:  ≈ $0.007'] },
            budget: { type: 'meter', pos: [-275, -120], value: 0.8, w: 130, top: 'Asha today: 80% of budget', color: 'yellow' },
            api: { state: 'hl', badge: 'max 500' },
            tg6: { type: 'tag', of: 'chats', text: 'usage saved per user', dx: 120, dy: 40, tone: 'info' } },
          flows: [{ path: ['laptop', 'api', 'llm'], kind: 'req', label: '2,000 in', back: { kind: 'token', label: '300 out' }, every: 6 },
            { path: ['api', 'chats'], kind: 'sql', label: 'usage', delay: 4.2, every: 6 }] },
      },
      {
        short: 'Cut cost & latency', kind: 'how', title: 'Five levers for latency and cost',
        body: [
          'Send **fewer tokens**: a shorter prompt, only the history you need. **Route** easy requests to a smaller, cheaper model. **Prompt caching**: the provider reuses an identical prompt prefix, like a long system prompt, at a fraction of the price.',
          'A **semantic cache** in your backend returns a saved answer when a new question means the same as an old one. And work that can wait, like summarizing yesterday\'s calls, goes to a queue and the cheaper **batch** API.',
        ],
        blocks: [
          { type: 'callout', tone: 'interview', title: 'Prompt cache vs semantic cache', text: 'Prompt caching is the provider\'s: an exact same prefix, and the model still runs. A semantic cache is yours: a similar question skips the model, but a look-alike question can get a wrong answer.' },
        ],
        scene: { ents: { bill: null, budget: null, tg6: null,
            cache: { type: 'cache', pos: [-140, -112], label: 'Semantic cache' },
            jobs: { type: 'queue', pos: [100, -150], items: ['c1', 'c2', 'c3'], itemColor: 'teal', label: 'Batch jobs', sub: 'call summaries' },
            tg7: { type: 'tag', of: 'llm', text: 'prompt cache: same prefix', dy: -30, tone: 'info' } },
          links: { l4: { from: 'api', to: 'cache' }, l5: { from: 'jobs', to: 'llm', dashed: true } },
          flows: [{ path: ['laptop', 'api', 'cache'], kind: 'req', label: 'same question', back: { kind: 'ok', label: 'cached answer' }, every: 6 },
            { path: ['jobs', 'llm'], kind: 'job', count: 3, gap: 0.5, delay: 1.5, every: 6 }] },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['Interviewers want to hear that you treat the model like any slow, paid, rate-limited third-party API, and design around it.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'An LLM API call is a stateless HTTPS request: you send the model name, the messages and a token limit, and get back text, a stop reason and token usage, which is what you pay for.' },
          { type: 'say', title: '30-second answer', text: 'The backend holds the API key and the chat history, because the API remembers nothing; it resends the history and trims or summarizes it when long. It streams tokens to the user over SSE and sets timeouts. On 429 or overload errors it retries with exponential backoff and jitter, without stacking retries on the SDK\'s. It caps max_tokens, tracks usage per user, and cuts cost with shorter prompts, smaller models, prompt caching, a semantic cache and batch jobs for offline work.' },
          { type: 'qa', items: [
            { q: 'How do you give a chatbot memory?', a: 'Store the conversation in a database and resend it on every call. When it gets long, keep the recent turns plus a summary of older ones.' },
            { q: 'How do you reduce latency and cost?', a: 'Fewer tokens, a smaller model for easy requests, prompt caching, a semantic cache, streaming for perceived speed, and batch jobs for work that can wait.' },
            { q: 'What do you do on a 429?', a: 'Back off exponentially with jitter, honor Retry-After, and let only one layer (the SDK or your code) retry.' }] },
        ],
        scene: { ents: { cache: null, jobs: null, tg7: null },
          flows: [{ path: ['api', 'chats'], kind: 'sql', label: 'history', every: 7 },
            { path: ['laptop', 'api', 'llm'], kind: 'req', label: 'message', delay: 0.8, every: 7 },
            { path: ['llm', 'api', 'laptop'], kind: 'token', count: 4, gap: 0.4, delay: 3, every: 7 }] },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['Your backend wraps every model call: memory, streaming, retries and budgets live in your code, not in the model.'],
        blocks: [{ type: 'checklist', items: [
          'Request: model, system, messages, max_tokens. Response: text, stop reason, usage.',
          'Stateless: store the chat and resend it; trim or summarize long chats.',
          'Stream over SSE; set timeouts; cancel when the user leaves.',
          '429 or overload: exponential backoff with jitter, one retry layer only.',
          'Cost = tokens × price; cut it with fewer tokens, smaller models, caching and batch.'] }],
        scene: { ents: { api: { state: 'hl' } },
          flows: [{ path: ['laptop', 'api', 'llm'], kind: 'req', label: 'message', back: { kind: 'res', label: 'streamed reply' }, every: 6 }] },
      },
    ],
  });
})();
