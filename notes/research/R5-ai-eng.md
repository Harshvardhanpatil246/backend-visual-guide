# R5: AI engineering for backend developers (fresher/junior, 2025–2026)

## 1. Sources opened

Question lists and roadmap (counted; 15 sources, so must = 6+, imp = 3–5, aware = 1–2):

| # | Title | URL | Type | Qs |
|---|---|---|---|---|
| 1 | DataCamp: AI Engineer Interview Questions (Jun 2026) | https://www.datacamp.com/blog/ai-engineer-interview-questions | Q-list | 37 |
| 2 | DataCamp: Top 30 RAG Interview Questions (upd. Jan 2026) | https://www.datacamp.com/blog/rag-interview-questions | Q-list | 35 |
| 3 | DataCamp: Top 36 LLM Interview Questions (upd. Jan 2026) | https://www.datacamp.com/blog/llm-interview-questions | Q-list | 36 |
| 4 | DataCamp: Top 30 Agentic AI Interview Questions | https://www.datacamp.com/blog/agentic-ai-interview-questions | Q-list | 30 |
| 5 | Aced (ex-Exponent): AI Engineer Interview Questions (2026) | https://www.aced.io/blog/ai-engineer-interview-questions | Q-list + company loops | 46 |
| 6 | amitshekhariitbhu/ai-engineering-interview-questions (GitHub, 4.0k stars) | https://github.com/amitshekhariitbhu/ai-engineering-interview-questions | GitHub Q-list | 634 |
| 7 | KalyanKS-NLP/RAG-Interview-Questions-and-Answers-Hub (GitHub, 702 stars) | https://github.com/KalyanKS-NLP/RAG-Interview-Questions-and-Answers-Hub | GitHub Q-list | 105 |
| 8 | llmgenai/LLMInterviewQuestions (GitHub, 2.0k stars) | https://github.com/llmgenai/LLMInterviewQuestions | GitHub Q-list | 117 |
| 9 | Analytics Vidhya: 20 LLM Questions (upd. Dec 2026) | https://www.analyticsvidhya.com/?p=250469 | Q-list | 20 |
| 10 | Analytics Vidhya: 40 RAG Interview Questions (Feb 2026) | https://www.analyticsvidhya.com/?p=250742 | Q-list | 40 |
| 11 | Masai: AI Engineer Interview Questions 2027 (checked Dec 2026) | https://www.masaischool.com/resources/ai-engineer-interview-questions-2027/index.md | Q-list | 24 |
| 12 | dev.to: The AI Engineer Interview Playbook (Jul 2026) | https://dev.to/truongpx396/the-ai-engineer-interview-playbook-45pb | Q-list (practitioner) | 80 |
| 13 | Scaler: 50+ Generative AI Interview Questions (Sep 2026) | https://www.scaler.com/topics/generative-ai-interview-questions-answers/ | Q-list (has fresher band) | 54 |
| 14 | lets-code.co.in: GenAI, LLM and RAG Interview Questions 2026 (for freshers) | https://lets-code.co.in/interview/generative-ai-interview-questions/ | Q-list | 66 |
| 15 | roadmap.sh AI Engineer (PDF version; the live page did not show nodes) | https://roadmap.sh/pdfs/roadmaps/ai-engineer.pdf | roadmap | n/a |

Docs (opened for facts, not counted): D1 Anthropic glossary https://platform.claude.com/docs/en/about-claude/glossary · D2 Anthropic streaming https://platform.claude.com/docs/en/api/messages-streaming · D3 OpenAI rate limits https://developers.openai.com/api/docs/guides/rate-limits · D4 OpenAI tokens https://help.openai.com/en/articles/4936856-what-are-tokens-and-how-to-count-them · D5 OpenAI embeddings https://developers.openai.com/api/docs/guides/embeddings · D6 Pinecone HNSW https://www.pinecone.io/learn/series/faiss/hnsw/ · D7 MCP intro + architecture https://modelcontextprotocol.io/docs/getting-started/intro , https://modelcontextprotocol.io/docs/2026-07-28/learn/architecture.md · D8 OWASP LLM01:2025 https://genai.owasp.org/llmrisk/llm01-prompt-injection/ · D9 Anthropic tool use https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview · D10 Anthropic "Building effective agents" https://www.anthropic.com/engineering/building-effective-agents

Could not open: InterviewBit RAG list (403), LeetCode discuss LLM post (403), Glassdoor Infosys GenAI engineer (403), Taro Deloitte GenAI engineer (429), GitHub developer-roadmap content folder (404). No company interview experience could be read, so no company-specific claim is made.

Evidence on depth (opened pages): #1 answers "how do transformers work" in about 2 sentences (parallel self-attention, decoder-only, token by token). #5: "The 'AI engineer' screen is a SWE screen with retrieval and serving questions layered in"; it never mentions transformers. #11: "not a machine learning theory list"; "RAG questions are common for fresher AI roles". #12: "The role is still mostly software engineering". Conclusion: ML theory = one picture, no math.

## 2. Ranked questions

| Rank | Question (normalized) | Count | Sources | Tag |
|---|---|---|---|---|
| 1 | What is RAG? Walk through the pipeline | 15 | 1–15 | must |
| 2 | How do you evaluate an LLM / RAG system? | 14 | 1–14 | must |
| 3 | What is a context window; what breaks when you exceed it? | 13 | 1,3,4,5,6,7,8,10,11,12,13,14,15 | must |
| 4 | What are embeddings / semantic similarity? | 12 | 1,5,6,7,8,9,10,11,12,13,14,15 | must |
| 5 | Why do LLMs hallucinate; how do you reduce it? | 12 | 1,3,5,6,7,8,9,10,11,12,13,14 | must |
| 6 | Prompt engineering: zero/few-shot, chain-of-thought | 12 | 1,2,3,4,6,8,9,10,12,13,14,15 | must |
| 7 | Prompting vs RAG vs fine-tuning: which, when? | 11 | 1,5,6,8,9,10,11,12,13,14,15 | must |
| 8 | What do temperature / top-p control? | 11 | 1,3,5,6,7,8,9,11,12,13,14 | must |
| 9 | How do you cut latency and cost of an LLM app? | 11 | 1,2,3,6,7,8,10,11,12,13,15 | must |
| 10 | What is a token; why do tokens drive cost and limits? | 10 | 1,3,5,6,8,11,12,13,14,15 | must |
| 11 | What is a vector database; how is it different from a normal DB? | 10 | 2,6,7,8,9,10,12,13,14,15 | must |
| 12 | Chunking: strategy, size, overlap | 10 | 2,6,7,8,10,11,12,13,14,15 | must |
| 13 | What is an AI agent / agent loop / ReAct (vs one LLM call)? | 10 | 4,5,6,8,10,11,12,13,14,15 | must |
| 14 | What is fine-tuning (LoRA/PEFT)? | 10 (LoRA alone 5) | 1,3,4,6,8,9,12,13,14,15 | must |
| 15 | Transformers / attention at a high level | 9 | 1,3,4,6,8,9,12,13,14 | must (shallow) |
| 16 | Prompt injection; guardrails | 9 | 4,6,8,9,11,12,13,14,15 | must |
| 17 | Keyword (BM25) vs semantic vs hybrid search | 9 | 2,6,7,8,10,11,12,13,14 | must |
| 18 | RAG gives wrong/irrelevant answers: debug (retrieval vs generation failure) | 9 | 1,2,6,7,8,10,11,12,13 | must |
| 19 | Function / tool calling | 8 | 1,4,6,8,11,12,14,15 | must |
| 20 | Re-ranking | 7 | 6,7,8,10,12,13,14 | must |
| 21 | Design a RAG system / chatbot over company docs | 7 | 1,2,5,6,8,12,13 | must |
| 22 | LLMOps: monitoring, observability, tracing, drift | 7 | 1,3,4,6,10,12,14 | must |
| 23 | Quantization | 7 | 5,6,8,9,12,13,14 | must (as a term) |
| 24 | Data privacy / PII / sending data to a third-party API | 7 | 2,3,6,10,12,14,15 | must |
| 25 | System vs user prompt (message roles) | 6 | 1,4,6,12,13,14 | must |
| 26 | Cosine vs dot product vs Euclidean | 6 | 6,7,8,12,13,14 | must |
| 27 | Serving / scaling inference / batching / GPUs | 6 | 1,3,5,6,8,15 | must (awareness depth) |
| 28 | Structured output (JSON) reliably | 5 | 6,11,12,13,14 | imp |
| 29 | Retrieval metrics (recall@k, precision@k, MRR) and faithfulness | 5 | 6,7,8,10,11 | imp |
| 30 | ANN search / HNSW | 4 | 6,7,8,14 | imp |
| 31 | What is MCP? | 4 | 6,11,12,14 | imp |
| 32 | LLM-as-a-judge and its failure modes | 4 | 5,6,11,12 | imp |
| 33 | How an LLM generates text; why outputs are non-deterministic | 4 | 4,8,9,12 | imp |
| 34 | Multi-turn conversation memory | 4 | 2,6,10,12 | imp |
| 35 | Questions outside the documents / answer only from context | 4 | 8,11,13,14 | imp |
| 36 | Agent failure modes; stop loops and runaway cost | 4 | 6,11,12,14 | imp |
| 37 | Workflow vs agent / when not to use an LLM | 4 | 10,11,12,13 | imp |
| 38 | Choosing an embedding model | 4 | 7,8,12,14 | imp |
| 39 | RLHF | 4 | 3,8,12,14 | imp (skip: training side) |
| 40 | Ambiguous queries / query transformation (HyDE) | 4 | 2,7,10,12 | imp (one line) |
| 41 | Streaming responses | 3 | 6,12,13 | imp |
| 42 | Catch regressions when prompt or model changes | 3 | 5,11,12 | imp |
| 43 | Long context vs RAG (is RAG still needed? CAG) | 3 | 2,7,12 | imp |
| 44 | KV cache | 3 | 6,8,12 | imp (one line) |
| 45 | Model drift / degradation | 3 | 1,3,14 | imp |
| 46 | Rate limits, retries with backoff, timeouts | 2 | 5,6 | aware (but core backend skill; inside L2) |
| 47 | Prompt caching vs semantic caching | 2 | 6,12 (+ in #1's latency/cost answers) | aware (inside L2) |
| 48 | Agentic RAG | 2 | 2,10 | aware |
| 49 | Multi-agent, human-in-the-loop, permission-aware retrieval | 1 each | 12; 4; 11 | aware |

## 3. Proposed lessons (9, foundations first)

### L1 `llm-basics` — What an LLM does (engineer's view) — must
- Concept: an LLM reads tokens and predicts the next token, one at a time, inside a fixed-size context window.
- Answers: Q10, Q3, Q8, Q33, Q15 (one picture), root of Q5.
- Steps:
  1. Text to tokens: a word splits into pieces; about 4 chars per token in English, varies.
  2. Next-token prediction: probability bar list, pick one, append, repeat.
  3. One picture of the inside: transformer; attention = each token looks at the others. No math.
  4. Context window: input + output tokens must fit; it is working memory, not training data.
  5. Temperature and top-p: reshape or cut the probability list; low = focused, high = varied.
  6. Why answers vary: sampling; even temperature 0 is not fully deterministic.
  7. Limits: knowledge cutoff, no live data, predicts plausible text, so it can hallucinate. This is why RAG and tools exist.
- Scene: client text → tokenizer box (splits into cubes) → model box (attention lines between cubes) → probability bars → chosen cube flies to the output strip; the context window is a conveyor belt with fixed length; a temperature dial flattens or sharpens the bars.
- Links: none needed.

### L2 `llm-api-backend` — Calling an LLM API from your backend — must
- Concept: one LLM call is a stateless HTTPS request priced in tokens; the backend keeps history, streams, retries and budgets it.
- Answers: Q9, Q34, Q41, Q46, Q47, Q10 (cost).
- Steps:
  1. Request shape: model, messages with roles, system, max_tokens, temperature; response = text + usage (input/output tokens) + stop reason.
  2. Stateless: the API remembers nothing; the backend stores the chat in a DB and resends it; trim or summarize when near the window.
  3. Streaming: stream=true gives server-sent events; the backend relays tokens to the browser; time to first token vs total time.
  4. Timeouts: set a client timeout; cancel the model call when the user disconnects.
  5. Rate limits: requests and tokens per minute; 429/503 means retry with exponential backoff + jitter and honor Retry-After; do not stack your retries on the SDK's.
  6. Cost: tokens x price (output usually dearer); cap max_tokens; per-user budget.
  7. Levers for latency and cost: shorter prompts, smaller model or routing, prompt caching (same prefix), semantic cache (similar question), batch jobs for offline work.
  8. Safety of the call: the API key stays on the server; long jobs go to a queue + worker.
- Scene: browser → API server → cloud model box; chat-history DB beside the server; tokens flow back as dots in an SSE pipe; a 429 bounces and a retry clock ticks 1s, 2s, 4s; a cache box answers a repeated question without touching the model; a token-cost meter counts up.
- Links: CN HTTP basics, REST/WebSockets (SSE vs WebSocket in one line), latency. If the backend course has a retries/rate-limiting lesson, link it instead of re-teaching backoff.

### L3 `prompting-structured-output` — Prompts and structured output — must
- Concept: a prompt is assembled by code: system sets the rules, examples steer, a schema makes the output machine-readable.
- Answers: Q6, Q25, Q28, Q35 (stay in scope).
- Steps:
  1. Anatomy: system, user, assistant turns.
  2. Clear instructions: role, task, constraints, format; keep data apart from instructions (delimiters or tags).
  3. Zero-shot vs few-shot: add 2–3 input→output examples.
  4. Chain-of-thought: ask for steps on multi-step tasks; costs tokens and time.
  5. Structured output: JSON schema, JSON mode or a tool schema.
  6. Validate in code: parse + schema check (e.g. Pydantic); on failure retry with the error or fall back.
  7. Templates and versions: prompts live in code with a version; a change runs the evals (L6).
- Scene: backend snaps prompt blocks together (system, examples, user data) → model → JSON object → validator gate turns green or red → row saved in DB.
- Links: none.

### L4 `embeddings-vector-search` — Embeddings and vector search — must
- Concept: an embedding turns meaning into a vector; similar meaning = nearby vectors; a vector index finds the nearest ones fast, approximately.
- Answers: Q4, Q11, Q26, Q30, Q17, Q38.
- Steps:
  1. Embedding: text → list of numbers (e.g. 1536); same model for documents and queries.
  2. Meaning as distance: "refund policy" lands near "money back".
  3. Metrics: cosine (angle), dot product, Euclidean; on unit-length vectors they rank the same.
  4. Brute force: compare with every vector; too slow at millions.
  5. ANN / HNSW idea: layered graph, greedy hops down the layers; approximate; knobs trade recall vs speed vs memory.
  6. Vector DB: vector + text + metadata; filter by tenant/date; examples pgvector, Qdrant, Pinecone, Chroma; FAISS is a library.
  7. Keyword vs semantic vs hybrid: BM25 catches exact IDs and codes; merge both result lists.
  8. Choosing a model: quality on your data, dimensions (storage), cost, language; a model change means re-embedding everything.
- Scene: documents → embedding-model box → dots on an isometric grid inside a vector DB cylinder; a query dot drops in and hops down HNSW layers to its neighbours; a side lane shows a keyword index; both lists merge in a small box.
- Links: DBMS indexing/B+ tree (exact index vs approximate index), NoSQL.

### L5 `rag-pipeline` — RAG end to end — must
- Concept: at question time, fetch the relevant pieces of your data and put them in the prompt so the model answers from them, with sources.
- Answers: Q1, Q12, Q20, Q21, Q35, Q43, Q34 (rewrite follow-up questions).
- Steps:
  1. Why: the model lacks private and fresh data; retraining is slow and costly.
  2. Ingest (offline): load PDFs/HTML/DB rows, clean them.
  3. Chunk: size and overlap trade-off; split on structure; keep source and page metadata.
  4. Embed and store: chunks → vectors → vector DB (+ keyword index); re-index when a document changes.
  5. Retrieve (online): embed the question → hybrid top-k → filter by the user's permissions.
  6. Re-rank: a cross-encoder scores each (question, chunk) pair; keep the best 3–5.
  7. Generate with citations: instructions + numbered chunks + question; "answer only from context, else say you don't know"; return sources.
  8. As a design: ingestion = queue + worker; query path = API with a latency budget; long context instead of RAG only for small, fixed corpora.
- Scene: two lanes. Offline: docs → queue → worker → chunker → embedder → vector DB. Online: user → API → embed query → vector DB → top-k cards → re-ranker funnel → model → answer with [1][2] citations.
- Links: DBMS (chunk metadata in Postgres, pgvector); data-engineering/ETL lesson of this course for the ingest job.

### L6 `hallucination-evaluation` — Why answers go wrong and how to measure it — must
- Concept: you cannot see quality by eye; build an eval set and measure retrieval and generation separately, before launch and in production.
- Answers: Q2, Q5, Q18, Q29, Q32, Q42, Q22, Q45.
- Steps:
  1. Hallucination: fluent but unsupported; causes: missing knowledge, bad retrieval, model ignores context, vague prompt.
  2. Debug split: was the right chunk retrieved? No = retrieval fix (chunking, k, hybrid, embeddings). Yes = generation fix (prompt, model, too much context).
  3. Eval set: 50–200 real questions with expected answers and source chunks.
  4. Retrieval metrics: recall@k (is the right chunk in the top k?), precision@k; MRR in one line.
  5. Answer metrics: faithfulness (every claim supported by context), answer relevance, correctness; plus code checks (valid JSON, has a citation).
  6. LLM-as-judge: a model grades with a rubric; biases (position, length, own style); check it against human labels.
  7. Regression gate: run the evals on every prompt or model change before shipping.
  8. In production: trace each request (prompt, chunks, output, tokens, latency, cost), user feedback, sampled review; watch for drift.
- Scene: eval-runner box feeds golden questions into the RAG system; outputs go to a judge-model box and a code-check box; a scoreboard shows recall@5 and faithfulness; a fork shows "retrieval failed" vs "generation failed"; production traces stream into a trace store with a dashboard.
- Links: backend logging/monitoring lesson of this course, if present.

### L7 `tool-calling-agents` — Tool calling, agents and MCP — must (MCP part imp)
- Concept: the model only asks for a tool with arguments; your backend runs it and returns the result; a loop of this is an agent.
- Answers: Q19, Q13, Q31, Q36, Q37.
- Steps:
  1. Tool definition: name, description, JSON schema of inputs, sent with the request.
  2. Model replies with a tool call (stop reason tool_use + arguments); it executes nothing.
  3. Backend validates the arguments, runs the tool (SQL, HTTP API), sends a tool_result; the model writes the answer.
  4. Agent loop: think → call tool → observe → repeat until done (ReAct).
  5. Workflow vs agent: fixed code path (chain, router) vs model-directed steps; start with the simplest.
  6. Guard the loop: max steps, timeouts, token/cost budget, safe-to-repeat tools, human approval for risky actions.
  7. Memory: chat history (short term) vs stored facts searched later (long term).
  8. MCP: a standard plug between an AI app and tools; host → one MCP client per MCP server; servers offer tools, resources, prompts; JSON-RPC over stdio or HTTP.
- Scene: user → agent backend with a loop arrow ↔ model; the backend dispatches to tool boxes (weather API, SQL DB, search); an MCP server box with a plug icon; a step counter and budget meter; an approval gate before "issue refund".
- Links: CN REST APIs; OS IPC/pipes (stdio transport = parent and child process talking through pipes).

### L8 `guardrails-prompt-injection` — Guardrails and prompt injection — must
- Concept: treat everything going into and out of the model as untrusted; injection cannot be fully prevented, so limit what the model is allowed to do.
- Answers: Q16, Q24, Q35.
- Steps:
  1. Direct injection: the user's text overrides your instructions.
  2. Indirect injection: hidden instructions inside retrieved docs, web pages, tool results.
  3. Why it is hard: instructions and data travel in one text channel; OWASP says there is no fool-proof fix.
  4. Limit the damage: least-privilege tools, the app's own credentials, privileged actions decided in code, human approval.
  5. Input guardrails: scope/topic check, moderation, length limits, PII redaction before sending.
  6. Output guardrails: schema check, grounding check, no secrets or PII; never run model output blindly (SQL, HTML, shell).
  7. Privacy: what a third-party API keeps; permission-aware retrieval; redact logs.
- Scene: request passes an input-guard gate → model → output-guard gate → user; a poisoned document in the vector DB carries a red hidden instruction into the prompt; the tool box has a padlock (least privilege); a side card compares it with SQL injection.
- Links: CN network attacks (injection idea), encryption.

### L9 `rag-finetuning-serving` — Prompting vs RAG vs fine-tuning, and hosting a model — must
- Concept: change the prompt for instructions, retrieval for knowledge, weights for behaviour; if you own the weights you also run the GPUs.
- Answers: Q7, Q14, Q27, Q23, Q44 (one line).
- Steps:
  1. The ladder: prompting first → add RAG for knowledge → fine-tune for style, format or a narrow task; they combine.
  2. What fine-tuning changes: weights learn from examples; bad at fresh facts; needs data and evals.
  3. LoRA / PEFT: train a small add-on instead of all weights (one step).
  4. Decision table: freshness, citations, cost, latency, data needed, upkeep.
  5. API model vs self-hosted open model: privacy and cost at scale vs operations work.
  6. Serving: weights sit in GPU memory; online (real-time) vs batch (offline) inference; batching many requests raises throughput (vLLM as a name).
  7. Quantization: fewer bits per weight → less memory, faster, small quality loss.
  8. Scaling: GPU replicas behind a load balancer, a queue for bursts; watch time to first token and tokens per second.
- Scene: three inputs feed one model: prompt box, vector DB (RAG), weights block (fine-tune); then a serving view: load balancer → GPU servers with memory bars filled by weight blocks; requests queue and get grouped into batches; a quantization press shrinks the weight blocks.
- Links: OS memory and virtualization/containers; CN load balancer.

## 4. Skip / one-line list

- Transformer internals (attention math, multi-head, positional encoding/RoPE, encoder vs decoder): asked, but answered in 2 sentences in #1; #5 and #11 leave it out. One step in L1.
- RLHF, DPO, pre-training objectives: training-side, not app-building. One line in L1.
- KV cache, Flash Attention, speculative decoding, MoE, Mamba/state-space models: inference internals, rare for juniors. KV cache gets one line in L9.
- Advanced RAG variants (HyDE/HyPE, late chunking, contextual headers, CAG, GraphRAG, agentic RAG): mostly #2/#7 specialist lists. One line in L5.
- IR metric math (MAP, NDCG calculations): only #7. Recall@k and MRR in L6 are enough.
- Other vector indexes (LSH, PQ, IVF, random projection) and embedding quantization: only #7/#8. HNSW idea only.
- Framework specifics (LangChain vs LlamaIndex vs LangGraph, OpenAI Assistants API): they change fast and are rarely asked as concepts. Name them once.
- Multi-agent systems, human-in-the-loop: 1 source each. One line in L7.
- Fine-tuning details (hyperparameters, dataset building, catastrophic forgetting): one line in L9.
- Multimodal (CLIP, diffusion, GANs, vision), classical ML/DL (bias-variance, backprop, CNNs): not backend AI work; skip.
- Ethics/bias/alignment: one line in L8.
- MCP version details (new stateless spec 2026-07-28, server/discover, deprecated sampling/roots): the spec changes often. Teach host/client/server and primitives only.
- Python coding questions (GIL, generators) in #12/#5: belong to other domains.

## 5. Key facts with sources

| Fact | Source |
|---|---|
| Temperature 0 is still not fully deterministic: identical inputs can give different outputs across API calls. | D1 Anthropic glossary |
| A token is about 4 characters or ¾ of a word in English. This is only an estimate and varies by language and model (newer Claude tokenizer: about 30% more tokens for the same text). Count tokens with the provider's API. | D4 OpenAI tokens; D1 |
| Streaming = `stream: true` over server-sent events (not WebSockets). Order of events: message_start → per block content_block_start / content_block_delta / content_block_stop → message_delta → message_stop (plus ping). | D2 Anthropic streaming |
| Rate limits count requests and tokens (RPM, TPM, also per day). 429/503 are temporary: retry with growing delay plus jitter and honor Retry-After. SDKs already retry twice by default, so do not add a second retry layer. | D3 OpenAI rate limits |
| The model never runs a tool. It returns stop_reason "tool_use" with a tool_use block; your code runs it and sends a tool_result. Tool schemas count as input tokens. MCP: open standard; a host makes one MCP client per server; JSON-RPC 2.0; servers expose tools, resources and prompts; transports are stdio and Streamable HTTP. | D9 Anthropic tool use; D7 MCP docs |
| OpenAI embeddings have unit length, so cosine = dot product, and cosine and Euclidean rank results the same (text-embedding-3-small: 1536 dims by default). HNSW is approximate (recall can be below 100%); M, efConstruction and efSearch trade recall against speed and memory. | D5 OpenAI embeddings; D6 Pinecone |
| Prompt injection is direct (from the user) or indirect (from external content); per OWASP LLM01:2025, fully reliable prevention may not be possible, so the defences limit the impact. Workflows = predefined code paths; agents = the LLM directs its own steps; start with the simplest. | D8 OWASP; D10 Anthropic |
