/* Lesson 46: Embeddings and Vector Search (research: notes/research/R5-ai-eng.md, lesson L4) */
(() => {
  const dot = (pos, color, extra) => ({ type: 'box', pos, size: [18, 18, 16], color, ...extra });
  // --- the meaning map (steps 2-3) ---
  const MAP = {
    space: { type: 'zone', pos: [0, 10], size: [420, 220] },
    spaceT: { type: 'note', pos: [-20, -178], text: 'Meaning space, sketched in 2-D', size: 'small', tone: 'muted' },
    r1: dot([-170, -75], 'blue'), r2: dot([-130, -70], 'blue'), r3: dot([-155, -45], 'blue'),
    nr: { type: 'note', pos: [-150, -16], text: 'refund · money back · returns', size: 'small', tone: 'info' },
    d1: dot([130, -80], 'teal'), d2: dot([168, -60], 'teal'), d3: dot([122, -48], 'teal'),
    nd: { type: 'note', pos: [150, -18], text: 'track order · delivery time', size: 'small', tone: 'muted' },
    u1: dot([40, 82], 'yellow'), u2: dot([78, 98], 'yellow'),
    nu: { type: 'note', pos: [60, 130], text: 'UPI PIN · payment failed', size: 'small', tone: 'muted' },
    q: dot([-80, -50], 'accent', { state: 'hl' }),
  };
  // --- search over a vector DB (steps 5-8) ---
  const SEARCH = {
    api: { type: 'server', pos: [-262, 110], label: 'API server' },
    vdb: { type: 'db', pos: [20, 50], r: 40, h: 62, color: 'purple', label: 'Vector DB', sub: 'vectors + text + metadata' },
  };
  const HYBRID = {
    kw: { type: 'box', pos: [30, -118], size: [70, 70, 40], color: 'teal', icon: 'search', label: 'Keyword index', sub: 'BM25' },
    merge: { type: 'box', pos: [225, -10], size: [62, 62, 36], color: 'accent', icon: 'filter', label: 'Merge', sub: 'rank fusion' },
    top: { type: 'card', pos: [262, 176], title: 'hybrid top 3', icon: 'list', color: 'green', lines: ['1. txn UPI4821 record', '2. refund policy, p4', '3. UPI refunds, p2'] },
  };
  const HYBRID_LINKS = { h1: { from: 'api', to: 'kw' }, h2: { from: 'kw', to: 'merge' }, h3: { from: 'vdb', to: 'merge' }, h4: { from: 'merge', to: 'top' } };
  const HYBRID_FLOWS = [{ path: ['api', 'kw', 'merge'], kind: 'req', label: 'UPI4821 refund', every: 6.5 },
    { path: ['api', 'vdb', 'merge'], kind: 'event', label: 'query vector', delay: 0.3, every: 6.5 },
    { path: ['merge', 'top'], kind: 'ok', label: 'top 3', delay: 3.4, every: 6.5 }];

  BK.lesson({
    id: 'embeddings-vector-search',
    summary: 'An embedding turns meaning into a vector of numbers. Similar meanings sit close together, and a vector index finds the nearest ones fast, approximately.',
    minutes: 9,
    pronounce: { HNSW: 'H N S W', ANN: 'A N N', BM25: 'B M 25', pgvector: 'P G vector', Qdrant: 'Q drant', FAISS: 'face', ef_search: 'E F search', UPI: 'U P I' },
    goals: [
      { text: 'What an embedding is, and choosing a model', step: 1 },
      { text: 'Semantic search: meaning as distance', step: 2 },
      { text: 'Cosine vs dot product vs Euclidean', step: 3 },
      { text: 'Fast approximate search: ANN and HNSW', step: 4 },
      { text: 'What a vector database adds', step: 5 },
      { text: 'Keyword vs semantic vs hybrid search', step: 6 },
    ],
    steps: [
      {
        short: 'Embeddings', kind: 'concept', title: 'An embedding turns text into a vector',
        body: [
          'An **embedding model** turns a piece of text into a **vector**: a fixed-length list of numbers, for example 1,536 of them. Texts with similar meaning get vectors that sit close together, even when they share no words.',
          'Embed your documents once and store the vectors. At question time, embed the question with the **same model**: vectors from different models cannot be compared, so a model change means re-embedding everything. Choose the model by testing it on your own data and languages.',
        ],
        blocks: [
          { type: 'code', lang: 'python', lines: [
            'client = OpenAI()',
            'resp = client.embeddings.create(',
            '    model="text-embedding-3-small",',
            '    input="How to get money back?",',
            ')',
            'vec = resp.data[0].embedding  # 1536'], caption: 'OpenAI Python SDK, as in its docs. Other providers work the same way.' }
        ],
        scene: { ents: {
            docs: { type: 'stack', pos: [-300, -50], n: 4, color: 'white', top: 'docs', label: 'Help docs' },
            rahul: { type: 'user', pos: [-300, 120], label: 'Rahul' },
            emb: { type: 'box', pos: [-110, 20], size: [70, 70, 46], color: 'purple', icon: 'sparkle', label: 'Embedding model' },
            vec: { type: 'card', pos: [80, -100], title: 'vector · 1,536 numbers', icon: 'hash', color: 'purple', lines: ['[0.021, -0.113, 0.087,', '  0.004, …, -0.054]'] },
            vdb: { type: 'db', pos: [240, 60], r: 36, color: 'purple', label: 'Vector DB' },
            tg1: { type: 'tag', of: 'emb', text: 'same model for both', dy: -34, tone: 'accent' } },
          links: { e1: { from: 'docs', to: 'emb' }, e2: { from: 'rahul', to: 'emb' }, e3: { from: 'emb', to: 'vdb' } },
          flows: [{ path: ['docs', 'emb'], kind: 'data', label: 'chunk text', every: 7 },
            { path: ['emb', 'vdb'], kind: 'event', label: 'vector', delay: 1.4, every: 7 },
            { path: ['rahul', 'emb'], kind: 'req', label: 'money back?', delay: 3.4, every: 7 },
            { path: ['emb', 'vdb'], kind: 'req', label: 'query vector', delay: 4.8, every: 7 }] },
      },
      {
        short: 'Meaning = distance', kind: 'concept', title: 'Similar meaning, nearby points',
        body: [
          'Picture every vector as a point. *Refund policy*, *money back* and *returns* land close together. *Track my order* lands in another region, far away.',
          '**Semantic search** means: embed the question, then find the stored vectors nearest to it. *How do I get my money back?* finds the refund policy even though the words differ. Plain keyword search cannot do that.',
        ],
        blocks: [{ type: 'callout', tone: 'warning', text: 'A high similarity score means *close in meaning*. It does not tell you the answer is correct, or even surely relevant.' }],
        scene: { reset: true, ents: { ...MAP,
            tg2: { type: 'tag', of: 'q', text: 'how do I get my money back?', dx: 70, dy: -40, tone: 'accent' } },
          links: { m1: { from: 'q', to: 'r2', dashed: true, color: 'green' }, m2: { from: 'q', to: 'r3', dashed: true, color: 'green' } },
          flows: [{ path: ['r2', 'q'], kind: 'ok', label: 'nearest', every: 3.6 }, { path: ['r3', 'q'], kind: 'ok', delay: 0.6, every: 3.6 }] },
      },
      {
        short: 'Similarity metrics', kind: 'compare', title: 'Cosine, dot product and Euclidean distance',
        body: [
          '**Cosine similarity** looks only at the angle between two vectors. The **dot product** also grows with the vectors\' lengths. **Euclidean distance** is the straight-line gap between the points.',
          'Many embedding models return unit-length vectors. Then cosine equals the dot product, and cosine and Euclidean rank results in the same order. Use what your model\'s docs recommend: usually cosine.',
        ],
        blocks: [{ type: 'table', head: ['Metric', 'Measures', 'More similar when'], rows: [['Cosine', 'angle only', 'higher (max 1)'], ['Dot product', 'angle and length', 'higher'], ['Euclidean', 'straight-line gap', 'lower']] }],
        scene: { ents: { tg2: null,
            o: { type: 'box', pos: [-265, 135], size: [16, 16, 8], color: 'slate', label: 'origin' },
            tg3: { type: 'tag', of: 'r2', text: 'small angle → similar', dx: -40, dy: -40, tone: 'good' },
            tg4: { type: 'tag', of: 'd2', text: 'big angle → different', dx: 30, dy: -40, tone: 'bad' } },
          links: { m1: null, m2: null, v1: { from: 'o', to: 'q', color: 'accent' }, v2: { from: 'o', to: 'r2', color: 'blue' }, v3: { from: 'o', to: 'd2', color: 'teal' } },
          flows: [{ path: ['o', 'q'], kind: 'req', every: 3.4 }, { path: ['o', 'r2'], kind: 'data', delay: 0.4, every: 3.4 }, { path: ['o', 'd2'], kind: 'sql', delay: 0.8, every: 3.4 }] },
      },
      {
        short: 'ANN & HNSW', kind: 'how', title: 'Fast search: approximate nearest neighbours (HNSW)',
        body: [
          'Comparing the question with every stored vector is exact, but slow at millions of vectors. **Approximate nearest neighbour** (ANN) indexes trade a little accuracy for a lot of speed.',
          'The common one is **HNSW**: a graph in layers. Top layers have few nodes and long jumps; the bottom layer has every vector. A search starts at the top, hops toward the question, and drops a layer when it gets no closer. Settings like `ef_search` trade recall for speed.',
        ],
        blocks: [{ type: 'compare', left: { title: 'Brute force (exact)', items: ['checks every vector', 'perfect recall', 'slow at millions'] }, right: { title: 'HNSW (approximate)', items: ['checks a small part', 'can miss a true neighbour', 'fast, needs memory'] } }],
        scene: { reset: true, ents: {
            L0: { type: 'pad', pos: [-170, 130], size: [170, 110, 6], color: 'white', label: 'Layer 0 · all' },
            L1: { type: 'pad', pos: [0, 50], z: 50, size: [150, 100, 6], label: 'Layer 1' },
            L2: { type: 'pad', pos: [170, -30], z: 100, size: [130, 90, 6], label: 'Layer 2 · few' },
            a2: dot([130, -40], 'purple', { on: 'L2' }), b2: dot([200, -18], 'purple', { on: 'L2' }),
            a1: dot([-40, 50], 'blue', { on: 'L1' }), b1: dot([12, 78], 'blue', { on: 'L1' }), c1: dot([42, 42], 'blue', { on: 'L1' }),
            a0: dot([-222, 128], 'blue', { on: 'L0' }), b0: dot([-182, 156], 'blue', { on: 'L0' }), c0: dot([-140, 122], 'blue', { on: 'L0' }),
            d0: dot([-200, 104], 'blue', { on: 'L0' }), t0: dot([-118, 152], 'green', { on: 'L0', state: 'good' }),
            tg5: { type: 'tag', of: 'a2', text: 'start at the top', dx: -60, dy: -30, tone: 'accent' },
            tg6: { type: 'tag', of: 't0', text: 'nearest found', dx: 70, dy: -10, tone: 'good' } },
          links: { g1: { from: 'a2', to: 'b2' }, g2: { from: 'a1', to: 'b1' }, g3: { from: 'b1', to: 'c1' }, g4: { from: 'a1', to: 'c1' },
            g5: { from: 'a0', to: 'b0' }, g6: { from: 'b0', to: 't0' }, g7: { from: 'c0', to: 't0' }, g8: { from: 'd0', to: 'a0' }, g9: { from: 'd0', to: 'c0' },
            down1: { from: 'b2', to: 'c1', dashed: true }, down2: { from: 'a1', to: 'c0', dashed: true } },
          flows: [{ path: ['a2', 'b2', 'c1', 'a1', 'c0', 't0'], kind: 'req', label: 'query', every: 6, speed: 150 }] },
      },
      {
        short: 'Vector database', kind: 'concept', title: 'A vector database: vectors plus text plus metadata',
        body: [
          'A **vector database** stores each chunk\'s vector next to its text and **metadata**: source, page, date, tenant. It answers *give me the 5 nearest vectors*, usually with filters like *only this company\'s documents*.',
          'A normal B+ tree index finds exact matches; a vector index finds approximate nearest neighbours. Options: **pgvector** inside PostgreSQL, Qdrant, Pinecone, Chroma. FAISS is a library, not a database.',
        ],
        blocks: [{ type: 'code', lang: 'sql', lines: [
          'SELECT id, text',
          'FROM chunks',
          'WHERE tenant = \'shopin\'',
          'ORDER BY embedding <=> :q  -- cosine',
          'LIMIT 5;'], caption: 'pgvector: `<=>` is cosine distance. B+ trees are in the DBMS course.' }],
        scene: { reset: true, ents: { ...SEARCH,
            rec: { type: 'card', pos: [-170, -78], title: 'one record', icon: 'db', color: 'purple', lines: ['id: chunk_812', 'vector: [0.021, …] (1,536)', 'text: "Refunds reach in 5 days"', 'meta: tenant=shopin, page=4'] },
            res: { type: 'card', pos: [250, -60], title: 'top 3 by similarity', icon: 'list', color: 'green', lines: ['0.91  refund policy, p4', '0.88  UPI refunds, p2', '0.84  returns, p7'] },
            tg7: { type: 'tag', of: 'vdb', text: 'filter: tenant = shopin', dx: 90, dy: 40, tone: 'info' } },
          links: { s1: { from: 'api', to: 'vdb' }, s2: { from: 'vdb', to: 'res', dashed: true } },
          flows: [{ path: ['api', 'vdb'], kind: 'req', label: 'top 5 + filter', back: { kind: 'res', label: 'chunks' }, every: 5.5 },
            { path: ['vdb', 'res'], kind: 'ok', delay: 2, every: 5.5 }] },
      },
      {
        short: 'Hybrid search', kind: 'compare', title: 'Keyword vs semantic vs hybrid search',
        body: [
          '**Keyword search**, usually BM25, scores documents by matching words. It nails exact things: transaction IDs, error codes, product names. **Semantic search** finds the same meaning in other words, but can miss an exact code.',
          '**Hybrid search** runs both and merges the two ranked lists, often with reciprocal rank fusion. For *refund for UPI4821*, keywords find the transaction and vectors find the refund policy.',
        ],
        blocks: [{ type: 'table', head: ['Query', 'Keyword', 'Semantic'], rows: [['`UPI4821`', 'finds it', 'may miss it'], ['money back', 'misses *refund*', 'finds it']] }],
        scene: { ents: { rec: null, res: null, tg7: null, ...HYBRID,
            tg8: { type: 'tag', of: 'kw', text: 'exact IDs and codes', dx: -110, dy: -10, tone: 'info' },
            tg9: { type: 'tag', of: 'vdb', text: 'same meaning', dx: -150, dy: 30, tone: 'info' } },
          links: { s2: null, ...HYBRID_LINKS },
          flows: HYBRID_FLOWS },
      },
      {
        short: 'Interview', kind: 'interview', title: 'Say it in the interview',
        body: ['Expect this as the first half of every RAG question. Define embeddings, then explain how the nearest ones are found fast.'],
        blocks: [
          { type: 'say', title: 'Interview definition', text: 'An embedding is a vector of numbers that represents the meaning of a text, so that similar meanings are close together. A vector database stores these vectors with their text and metadata and finds the nearest ones to a query.' },
          { type: 'say', title: '30-second answer', text: 'I embed document chunks once and store vectors, text and metadata in a vector database such as pgvector or Qdrant. At query time I embed the question with the same model and search for the nearest vectors, usually by cosine similarity. For speed it uses an approximate index like HNSW, a layered graph that trades a little recall for big speed. I add metadata filters, and I combine BM25 keyword search with vector search in a hybrid, because keywords catch exact IDs that embeddings miss.' },
          { type: 'qa', items: [
            { q: 'Vector DB vs a normal database?', a: 'A normal index finds exact matches on values; a vector database finds the nearest vectors by similarity, approximately, and stores metadata for filtering. pgvector adds this to PostgreSQL.' },
            { q: 'Cosine vs Euclidean?', a: 'Cosine uses the angle, Euclidean the straight-line gap. On unit-length vectors they rank results the same.' },
            { q: 'Why hybrid search?', a: 'Semantic search misses exact tokens like IDs and codes; keyword search misses paraphrases. Merging both lists gets the best of each.' }] },
        ],
        scene: { ents: { tg8: null, tg9: null }, flows: HYBRID_FLOWS },
      },
      {
        short: 'Recap', kind: 'recap', title: 'Recap',
        body: ['Embeddings and vector search are the retrieval half of RAG, which is the next lesson.'],
        blocks: [{ type: 'checklist', items: [
          'An embedding is a vector; similar meaning = nearby vectors. Same model for documents and queries.',
          'Cosine (angle) is the usual metric; on unit vectors cosine, dot and Euclidean rank the same.',
          'Brute force is exact but slow; HNSW is approximate, layered and fast.',
          'A vector DB stores vector + text + metadata and filters (pgvector, Qdrant, Pinecone).',
          'Hybrid = BM25 keywords + vectors, merged: catches IDs and paraphrases.'] }],
        scene: { ents: { merge: { state: 'hl' } }, flows: HYBRID_FLOWS },
      },
    ],
  });
})();
