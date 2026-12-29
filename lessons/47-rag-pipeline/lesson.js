/* Lesson 47: RAG End to End (research: notes/research/R5-ai-eng.md, lesson L5) */
(() => {
  // --- online path: user → RAG API → model ---
  const ONLINE = {
    asha: { type: 'user', pos: [-330, 112], label: 'Asha' },
    api: { type: 'server', pos: [-150, 100], label: 'RAG API' },
    llm: { type: 'chip', pos: [270, 120], top: 'LLM', label: 'Model' },
  };
  // --- offline lane: documents → chunker → embedder → vector DB ---
  const OFFLINE = {
    docs: { type: 'stack', pos: [-320, -118], n: 4, color: 'white', top: 'PDF', label: 'Policies & FAQs' },
    chunk: { type: 'box', pos: [-190, -118], size: [64, 64, 36], color: 'teal', icon: 'layers', label: 'Chunker' },
  };
  const STORE = {
    embed: { type: 'box', pos: [-60, -118], size: [64, 64, 40], color: 'purple', icon: 'sparkle', label: 'Embedder' },
    vdb: { type: 'db', pos: [100, -115], r: 36, color: 'purple', label: 'Vector DB', sub: '+ keyword index' },
  };
  const RR = { rr: { type: 'box', pos: [40, 42], size: [60, 60, 36], color: 'accent', icon: 'filter', label: 'Re-ranker' } };
  const ANSWER = { type: 'card', pos: [270, -40], title: 'Answer with sources', icon: 'check', color: 'green', lines: ['Refunds reach your UPI', 'account in 5 days [1].', 'Source: refund-policy p4'] };
  const ALL_FLOWS = [
    { path: ['docs', 'chunk', 'embed', 'vdb'], kind: 'data', label: 'new PDF', every: 8, speed: 200 },
    { path: ['asha', 'api', 'vdb'], kind: 'req', label: 'question', back: { kind: 'res', label: 'top 20' }, delay: 0.5, every: 8 },
    { path: ['api', 'rr'], kind: 'req', label: '20 chunks', back: { kind: 'ok', label: 'best 5' }, delay: 3.6, every: 8 },
    { path: ['api', 'llm'], kind: 'req', label: 'prompt + [1]-[5]', back: { kind: 'ok', label: 'answer [1]' }, delay: 5.2, every: 8 },
  ];

  BK.lesson({
    id: 'rag-pipeline',
    summary: 'Retrieval-augmented generation: at question time, find the relevant pieces of your own documents and put them in the prompt, so the model answers from them and cites its sources.',
    minutes: 10,
    pronounce: { 'top-k': 'top K', UPI: 'U P I', ShopIn: 'Shop In', BM25: 'B M 25' },
    goals: [
      { text: 'Why RAG: private and fresh knowledge', step: 1 },
      { text: 'Chunking: size, overlap and metadata', step: 2 },
      { text: 'Embedding, storing and re-indexing', step: 3 },
      { text: 'Retrieval: hybrid top-k, filters, follow-ups', step: 4 },
      { text: 'Re-ranking and grounded answers with citations', step: 6 },
      { text: 'Designing a RAG chatbot over company docs', step: 7 },
    ],
    steps: [
      {
        short: 'Why RAG', kind: 'why', title: 'The model does not know your documents',
        body: [
          'Ask a plain LLM about ShopIn\'s refund policy and it can only guess: the policy was never in its training data, and it changes every few months. Retraining the model for every change would be slow and costly.',
          '**RAG**, retrieval-augmented generation, fixes this at question time: find the few relevant pieces of your documents, put them in the prompt, and ask the model to answer from them, with sources.',
        ],
        blocks: [{ type: 'flow', items: ['Question', 'Retrieve chunks', 'Add to prompt', 'Answer + sources'], hl: [1, 2] }],
        scene: { ents: { ...ONLINE,
            docs: { ...OFFLINE.docs, state: 'dim' },
            guess: { type: 'card', pos: [270, -40], title: 'Answer (a guess)', icon: 'warn', color: 'red', lines: ['Refunds usually take', '7 to 10 days, I think.'], state: 'bad' },
            tg1: { type: 'tag', of: 'llm', text: 'never saw ShopIn policies', dx: -60, dy: -30, tone: 'bad' },
            tg2: { type: 'tag', of: 'docs', text: 'private, changing data', dx: 40, dy: -30, tone: 'info' } },
          links: { l1: { from: 'asha', to: 'api' }, l2: { from: 'api', to: 'llm' }, l3: { from: 'llm', to: 'guess', dashed: true } },
          flows: [{ path: ['asha', 'api', 'llm'], kind: 'req', label: 'refund time?', back: { kind: 'fail', label: 'a guess' }, every: 6 }] },
      },
      {
        short: 'Ingest & chunk', kind: 'how', title: 'Offline: load the documents and cut them into chunks',
        body: [
          'An offline job loads PDFs, web pages and database rows, and cleans them. Then it cuts them into **chunks**, because you retrieve small focused pieces, not whole files.',
          'Size is a trade-off: too small loses context, too large dilutes the match and wastes tokens. Split on structure, like headings and paragraphs, and add a little **overlap** so a sentence on a boundary is not cut in half. Keep **metadata**: source, page, date, access rights.',
        ],
        blocks: [{ type: 'callout', tone: 'tip', text: 'There is no magic chunk size. Pick a start, then tune it with your eval set (lesson 48).' }],
        scene: { ents: { guess: null, tg1: null, tg2: null, docs: { state: 'hl' }, ...{ chunk: OFFLINE.chunk },
            c1: { type: 'card', pos: [-30, 12], title: 'chunk 812 + metadata', icon: 'file', color: 'teal', lines: ['"...refunds reach your UPI', 'account in 5 working days."', 'src: refund-policy.pdf, p4'] } },
          links: { o1: { from: 'docs', to: 'chunk' }, o2: { from: 'chunk', to: 'c1', dashed: true } },
          flows: [{ path: ['docs', 'chunk'], kind: 'data', label: 'PDF', every: 5 },
            { path: ['chunk', 'c1'], kind: 'data', count: 3, gap: 0.4, delay: 1.4, every: 5 }] },
      },
      {
        short: 'Embed & store', kind: 'how', title: 'Offline: embed each chunk and store it',
        body: [
          'Each chunk goes through the embedding model, and its vector is stored in the vector database with the text and metadata. Index the text for keyword search too, for hybrid retrieval (lesson 46).',
          'Documents change, so this is a pipeline, not a one-time script: when a policy is updated or deleted, re-chunk and re-embed it, and remove the old chunks. Otherwise the bot quotes a stale policy.',
        ],
        blocks: [{ type: 'steps', items: ['New or changed document arrives.', 'Chunk it and embed every chunk.', 'Upsert into the vector DB; delete its old chunks.'] }],
        scene: { ents: { c1: null, docs: {}, ...STORE,
            tg3: { type: 'tag', of: 'vdb', text: 're-index when a doc changes', dx: 70, dy: -14, tone: 'accent' } },
          links: { o3: { from: 'chunk', to: 'embed' }, o4: { from: 'embed', to: 'vdb' } },
          flows: [{ path: ['docs', 'chunk', 'embed', 'vdb'], kind: 'data', label: 'chunk', count: 3, gap: 0.5, every: 6, speed: 200 }] },
      },
      {
        short: 'Retrieve', kind: 'how', title: 'Online: retrieve the right chunks for this user',
        body: [
          'When Asha asks, the API first turns a follow-up like *how long does it take?* into a standalone question, using the chat history. Then it embeds the question and runs a hybrid search for the top **k** chunks, say 20.',
          'It also filters by metadata: only documents this user is allowed to see, in her company and language. Retrieval decides everything after it: if the right chunk is not found here, no prompt can fix the answer.',
        ],
        blocks: [{ type: 'callout', tone: 'warning', text: 'Permission filters belong in the search query itself. Never retrieve everything and hope the model hides what the user may not see.' }],
        scene: { ents: { tg3: null,
            rw: { type: 'card', pos: [-20, 30], title: 'rewritten question', icon: 'refresh', color: 'blue', lines: ['How long does a ShopIn', 'UPI refund take?'] },
            tg4: { type: 'tag', of: 'api', text: 'adds the user filter', dx: 20, dy: -40, tone: 'info' } },
          links: { l4: { from: 'api', to: 'vdb' } },
          flows: [{ path: ['asha', 'api'], kind: 'req', label: 'how long?', every: 6 },
            { path: ['api', 'vdb'], kind: 'req', label: 'query + filter', back: { kind: 'res', label: 'top 20' }, delay: 1.3, every: 6 }] },
      },
      {
        short: 'Re-rank', kind: 'how', title: 'Re-rank: keep only the best few',
        body: [
          'Vector search is fast but rough: it compares two separate vectors. A **re-ranker**, usually a cross-encoder, reads the question and each chunk *together* and scores how well the chunk answers it. That is more accurate, but slower, so you run it only on the top 20.',
          'Keep the best few chunks. Fewer, better chunks mean a cheaper prompt and less noise for the model to get confused by.',
        ],
        blocks: [{ type: 'compare', left: { title: 'Retrieval (stage 1)', items: ['vectors compared apart', 'fast over millions', 'gets ~20 candidates'] }, right: { title: 'Re-ranking (stage 2)', items: ['question + chunk read together', 'slower, more accurate', 'keeps the best few'] } }],
        scene: { ents: { rw: null, tg4: null, ...RR, rr: { ...RR.rr, state: 'hl' },
            tg5: { type: 'tag', of: 'rr', text: 'question + chunk together', dx: 60, dy: -30, tone: 'accent' } },
          links: { l5: { from: 'api', to: 'rr' } },
          flows: [{ path: ['api', 'rr'], kind: 'req', label: '20 chunks', back: { kind: 'ok', label: 'best 5' }, every: 5 }] },
      },
      {
        short: 'Generate', kind: 'how', title: 'Generate a grounded answer with citations',
        body: [
          'The prompt now holds the instructions, the numbered chunks and the question. The instructions say: answer only from these sources, cite them like [1], and say you don\'t know if the answer is not there.',
          'The API returns the answer with its sources, so the user can check them. Citations also make wrong answers easy to debug.',
        ],
        blocks: [{ type: 'pre', text: 'Answer ONLY from the sources below.\nCite them like [1]. If the answer is\nnot there, say you don\'t know.\n[1] refund-policy.pdf p4: ...\n[2] upi-faq.html: ...\nQuestion: How long does a ShopIn\nUPI refund take?' }],
        scene: { ents: { tg5: null, ans: ANSWER, llm: { state: 'hl' } },
          links: { l3: { from: 'llm', to: 'ans', dashed: true } },
          flows: [{ path: ['api', 'llm'], kind: 'req', label: 'prompt + [1]-[5]', back: { kind: 'ok', label: 'answer [1]' }, every: 6 },
            { path: ['llm', 'ans'], kind: 'ok', delay: 2, every: 6 }] },
      },
      {
        short: 'Design', kind: 'example', title: 'Design: a support chatbot over company docs',
        body: [
          'Two paths. The **ingestion path** runs offline: a queue of new or changed documents, workers that chunk, embed and upsert. The **query path** is an API with a latency budget: rewrite, retrieve, re-rank, generate, stream the answer.',
          'Is RAG still needed with huge context windows? For a small, fixed set of documents you can send them all, ideally with prompt caching. For large or changing data, permissions, citations and cost, RAG wins.',
        ],
        blocks: [{ type: 'table', head: ['Path', 'Runs', 'Key concerns'], rows: [['Ingestion', 'offline, queue + workers', 'freshness, re-indexing'], ['Query', 'online, per question', 'latency, permissions, cost']] }],
        scene: { ents: { llm: {},
            tg6: { type: 'tag', of: 'chunk', text: 'offline: queue + workers', dx: 20, dy: -34, tone: 'info' },
            tg7: { type: 'tag', of: 'asha', text: 'online: latency budget', dx: 70, dy: -40, tone: 'accent' } },
          flows: ALL_FLOWS },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['RAG appeared on every one of the 15 lists in the research. Walk the two paths in order and name one decision at each stage.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'RAG, retrieval-augmented generation, retrieves the most relevant pieces of your own data at question time and puts them in the prompt, so the model answers from them and can cite sources.' },
          { type: 'say', title: '30-second answer', text: 'Offline, I load documents, clean them, split them into chunks with some overlap and metadata, embed each chunk and store it in a vector database plus a keyword index, and re-index when documents change. Online, I rewrite follow-ups into standalone questions, run hybrid search with permission filters for the top 20, re-rank with a cross-encoder to keep the best few, and prompt the model to answer only from those numbered chunks with citations, or say it does not know.' },
          { type: 'qa', items: [
            { q: 'How do you choose chunk size?', a: 'Trade context against precision: split on structure, add some overlap, keep metadata, and tune the size on an eval set.' },
            { q: 'Why re-rank?', a: 'Vector search is fast but rough; a cross-encoder reads question and chunk together and scores relevance better, so the prompt gets fewer, better chunks.' },
            { q: 'Long context vs RAG?', a: 'Long context suits a small, fixed corpus. RAG suits large or changing data, per-user permissions, citations and lower cost per question.' }] },
        ],
        scene: { ents: { tg6: null, tg7: null }, flows: ALL_FLOWS },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['RAG is a search problem first and a prompt problem second. Next lesson: how to measure whether it works.'],
        blocks: [{ type: 'checklist', items: [
          'RAG gives the model your private, fresh data at question time, with sources.',
          'Offline: load, chunk (size, overlap, metadata), embed, store; re-index on change.',
          'Online: rewrite follow-ups, hybrid top-k with permission filters.',
          'Re-rank with a cross-encoder; keep the best few chunks.',
          'Prompt: answer only from numbered sources, cite them, else say you don\'t know.'] }],
        scene: { ents: { api: { state: 'hl' } }, flows: ALL_FLOWS },
      },
    ],
  });
})();
