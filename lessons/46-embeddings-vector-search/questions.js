/* Question bank: Lesson 46. "verified" = the question appears on the interview lists named in src (counted in notes/research/R5-ai-eng.md). */
BK.bank('embeddings-vector-search', {
  intro: 'Ranked from 15 AI-engineering interview lists and roadmaps (DataCamp, Aced, Analytics Vidhya, Masai, Scaler, lets-code, dev.to, three GitHub lists, roadmap.sh). The first section holds the questions that appear on the most lists.',
  sections: [
    { title: 'A. Most asked', note: 'Seen on real interview lists. Learn these answers well.', qs: [
      { type: 'w', tag: 'verified', pri: 'must', step: 1, src: 'DataCamp AI Eng; Aced; amitshekhariitbhu; KalyanKS RAG hub; llmgenai; Analytics Vidhya LLM; Analytics Vidhya RAG; Masai; dev.to playbook; Scaler; lets-code; roadmap.sh (12 of 15 lists)',
        q: 'What are embeddings? What is semantic similarity?', a: 'An embedding is a fixed-length vector of numbers produced by an embedding model to represent the meaning of a text. Texts with similar meaning get vectors that are close together, so similarity can be measured as a distance or angle (usually cosine). That lets you search by meaning instead of exact words.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 5, src: 'DataCamp RAG; amitshekhariitbhu; KalyanKS RAG hub; llmgenai; Analytics Vidhya LLM; Analytics Vidhya RAG; dev.to playbook; Scaler; lets-code; roadmap.sh (10 of 15 lists)',
        q: 'What is a vector database? How is it different from a normal database?', a: 'It stores vectors with their text and metadata and answers "nearest vectors to this query", usually with an approximate index such as HNSW plus metadata filters. A normal database index (B+ tree) finds exact matches on values. Examples: pgvector (a PostgreSQL extension), Qdrant, Pinecone, Chroma; FAISS is a library.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 6, src: 'DataCamp RAG; amitshekhariitbhu; KalyanKS RAG hub; llmgenai; Analytics Vidhya RAG; Masai; dev.to playbook; Scaler; lets-code (9 of 15 lists)',
        q: 'Keyword (BM25) vs semantic vs hybrid search: when do you use which?', a: 'Keyword search matches words and is best for exact IDs, codes and names. Semantic search matches meaning and handles paraphrases, but can miss exact tokens. Hybrid runs both and merges the ranked lists (for example with reciprocal rank fusion); it is the usual default for RAG.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 3, src: 'amitshekhariitbhu; KalyanKS RAG hub; llmgenai; dev.to playbook; Scaler; lets-code (6 of 15 lists)',
        q: 'Cosine similarity vs dot product vs Euclidean distance?', a: 'Cosine measures only the angle between vectors; the dot product also depends on their lengths; Euclidean is the straight-line distance. When vectors have unit length, cosine equals the dot product and cosine and Euclidean rank results in the same order. Use the metric the embedding model recommends, usually cosine.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 4, src: 'amitshekhariitbhu; KalyanKS RAG hub; llmgenai; lets-code (4 of 15 lists)',
        q: 'What is approximate nearest neighbour search? How does HNSW work?', a: 'Instead of comparing the query with every vector, an ANN index checks only a small part and returns neighbours that are very likely, not guaranteed, the closest. HNSW builds a layered graph: sparse top layers for long jumps, the bottom layer with every vector. The search hops greedily toward the query and moves down the layers. Settings like M, ef_construction and ef_search trade recall against speed and memory.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 1, src: 'KalyanKS RAG hub; llmgenai; dev.to playbook; lets-code (4 of 15 lists)',
        q: 'How do you choose an embedding model?', a: 'Measure retrieval quality on your own data and languages, then weigh vector size (storage and speed), price, limits and whether it can be self-hosted. Remember that switching models later means re-embedding every document.' },
    ]},
    { title: 'B. Concepts', qs: [
      { type: 'w', tag: 'core', step: 1, q: 'Why must documents and queries use the same embedding model?', a: 'Each model has its own vector space. Vectors from different models are not comparable, so similarity between them is meaningless.' },
      { type: 'w', tag: 'core', step: 2, q: 'Why does semantic search find "refund policy" for "how do I get my money back?"', a: 'Both texts mean similar things, so their embeddings are close, even though they share almost no words. Keyword search would need matching words.' },
      { type: 'w', tag: 'core', step: 2, q: 'Does a high similarity score mean the result is correct?', a: 'No. It only means the texts are close in meaning. A score is not a probability of relevance, so RAG systems still re-rank and evaluate retrieval.' },
      { type: 'w', tag: 'core', step: 5, q: 'Why store metadata next to vectors?', a: 'To filter (tenant, language, date, access rights) and to cite sources (document, page). Filters also stop one customer\'s documents from appearing in another customer\'s answers.' },
      { type: 'w', tag: 'core', step: 4, q: 'What does raising ef_search in HNSW do?', a: 'The search explores more candidates, so recall goes up but each query gets slower.' },
    ]},
    { title: 'C. Scenarios', qs: [
      { type: 'w', tag: 'new', step: 6, q: 'Support agents search by transaction ID like UPI4821 and the vector search returns unrelated policies. Fix?', a: 'Add keyword (BM25) search and merge it with vector search (hybrid). Exact IDs are a keyword job; embeddings do not preserve them reliably.' },
      { type: 'w', tag: 'new', step: 1, q: 'After upgrading to a new embedding model, search results became nonsense. Why?', a: 'The stored document vectors came from the old model, the query vectors from the new one: different spaces. Re-embed all documents with the new model (or keep using the old one for queries).' },
      { type: 'w', tag: 'new', step: 5, q: 'In a multi-company support bot, one company\'s answer quoted another company\'s document. What was missing?', a: 'A metadata filter on tenant in every vector query (and ideally access checks), so search only sees the caller\'s documents.' },
    ]},
    { title: 'D. MCQ and true/false', qs: [
      { type: 'mcq', tag: 'mcq', step: 3, q: 'For unit-length embeddings, which pair always ranks results in the same order?', opts: ['cosine and Euclidean', 'BM25 and cosine', 'dot product and BM25', 'none of these'], ans: 0, a: 'With unit vectors, cosine similarity and Euclidean distance give the same ranking (sorted in opposite directions), and cosine equals the dot product.' },
      { type: 'mcq', tag: 'mcq', step: 4, q: 'HNSW gives up a little of what, to gain speed?', opts: ['storage', 'recall (it may miss a true nearest neighbour)', 'security', 'consistency'], ans: 1, a: 'It is an approximate index: very fast, but it can miss a true neighbour.' },
      { type: 'mcq', tag: 'mcq', step: 5, q: 'Which of these is a library, not a database?', opts: ['pgvector', 'Qdrant', 'FAISS', 'Pinecone'], ans: 2, a: 'FAISS is a similarity-search library; you manage storage around it.' },
      { type: 'tf', tag: 'new', step: 4, q: 'A vector index like HNSW always returns the exact nearest neighbours.', ans: false, a: 'It is approximate; only a brute-force (exact) search guarantees perfect recall.' },
      { type: 'tf', tag: 'new', step: 6, q: 'Semantic search makes keyword search unnecessary.', ans: false, a: 'Keyword search still wins for exact IDs, codes and rare names; hybrid uses both.' },
    ]},
  ],
});
