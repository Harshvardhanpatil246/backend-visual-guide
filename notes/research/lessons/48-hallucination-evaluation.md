# Lesson 48 `hallucination-evaluation`: Hallucinations and Evaluating LLM Apps (research note)

Base: R5 (`notes/research/R5-ai-eng.md`) lesson L6 and rows Q2 (evaluate an LLM / RAG system: 14 of 15 lists), Q5 (why LLMs hallucinate, how to reduce it: 12 of 15), Q18 (RAG gives wrong answers: retrieval vs generation failure: 9 of 15), Q22 (LLMOps monitoring, tracing, drift: 7 of 15), Q29 (retrieval metrics recall@k, precision@k, MRR, faithfulness: 5 of 15), Q32 (LLM-as-a-judge and its failure modes: 4 of 15), Q42 (catch regressions when a prompt or model changes: 3 of 15), Q45 (model drift: 3 of 15).
Lesson 43 already teaches *why* models hallucinate (next-token prediction, knowledge cutoff). Lesson 47 teaches the RAG pipeline; lesson 46 teaches retrieval. This lesson: reducing hallucinations and measuring quality. Fresh sources opened on 2026-12-30.

## 1. Sources opened (fresh)

Interview lists:

| # | Source | URL | What it gave |
|---|---|---|---|
| Q1 | DataCamp: AI Engineer Interview Questions (R5 #1) | https://www.datacamp.com/blog/ai-engineer-interview-questions | "How do you evaluate a large language model system?" (automated metrics like faithfulness and relevance + human review + business KPIs; a continuous evaluation pipeline); "How would you evaluate and monitor outputs?" (log requests and responses, automated quality scores, sampled human review, degradation alerts); "Your RAG system returns irrelevant results" (chunking, embeddings, metadata filters, thresholds, re-ranking); causes of hallucination (training-data gaps, "overconfident nature of next-token prediction"); reducing them (RAG "one of the most reliable and efficient methods", structured output, self-consistency, fact-checking; citations, validation, self-critique); model drift ("declining relevance or rising hallucinations"); monitoring latency, cost, errors, quality |
| Q2 | DataCamp: Top 30 RAG Interview Questions (R5 #2) | https://www.datacamp.com/blog/rag-interview-questions | RAG evaluation: retriever precision (share of retrieved docs that are relevant) and recall (share of relevant docs found); BLEU/ROUGE for the generator; production: user feedback, latency, A/B tests; "answer based only on the context provided"; post-generation consistency checks; "issues might stem from the retrieval side or the generation side" |
| Q3 | Aced (ex-Exponent): AI Engineer Interview Questions (R5 #5) | https://www.aced.io/blog/ai-engineer-interview-questions | Anthropic-reported question: confident but wrong answers in high-risk contexts → build an eval set of high-risk prompts, sort the cause (retrieval gap, calibration, prompt), layered mitigations (grounding with citations, abstaining, a verification pass, human routing), re-run the eval; "the dangerous quadrant is confident-and-wrong". Also: LLM-as-a-judge failure modes (validate against human labels; judges "drift and carry biases"); catching regressions when changing a prompt or model; "Quantify before you fix" |
| Q4 | dev.to: The AI Engineer Interview Playbook (R5 #12) | https://dev.to/truongpx396/the-ai-engineer-interview-playbook-45pb | "Evaluation is the biggest skill gap among AI engineer candidates"; offline (eval sets + regression suites) vs online (A/B tests + human-in-the-loop); Q20 separate retrieval (context precision/recall, hit rate, MRR) from generation (faithfulness, answer relevance, correctness vs a golden set); Q18 good retrieval but still hallucinating = generation step (prompt, conflicting chunks, "lost in the middle"); Q43 LLM-as-judge: rubric, position / verbosity / self-preference bias, calibrate on human labels, prefer pairwise; Q45 rerun the golden set on a new model; Q37 monitor faithfulness, thumbs up/down, TTFT, cost, drift, full traces; Q46 BLEU/ROUGE measure n-gram overlap, miss paraphrases; Q78 keep sensitive data out of traces |
| Q5 | Masai: AI Engineer Interview Questions 2027 (R5 #11) | https://www.masaischool.com/resources/ai-engineer-interview-questions-2027/index.md | Q3 why hallucinate / reduce (grounding, citations, allow "I do not know", checking against real data; nothing eliminates it); Q11 right doc retrieved but wrong answer; Q14 evaluate before launch: "a set of 30 to 100 realistic inputs with expected outcomes", graders, a baseline, rerun on every prompt or model change; Q15 code-based vs model-based vs human graders; Q16 judge failures (drift, favours long answers, disagrees with humans; recheck when the judge model changes); Q17 retrieval separately from generation (hit rate or recall at k; faithfulness and correctness); Q18 new model version: pin, run evals, compare pass rate, cost, latency, small rollout |
| Q6 | amitshekhariitbhu/ai-engineering-interview-questions (R5 #6) | https://github.com/amitshekhariitbhu/ai-engineering-interview-questions | Many eval questions: LLM-as-a-judge and limitations; regression test suite; RAG end-to-end evaluation (faithfulness, relevance, context precision/recall); offline vs online evaluation; golden datasets; detect and measure hallucinations; "hallucinating despite having the right context"; monitoring, tracing, embedding drift; BLEU/ROUGE/BERTScore |

Docs and practitioner guides:

| # | Source | URL | What it gave |
|---|---|---|---|
| D1 | Anthropic: Reduce hallucinations | https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-hallucinations | Strategies: allow "I don't know"; direct quotes first for long documents; verify with citations and retract unsupported claims; best-of-N comparison; external knowledge restriction; note: these "don't eliminate them entirely" |
| D2 | Anthropic: Develop tests (create strong empirical evaluations) | https://platform.claude.com/docs/en/test-and-evaluate/develop-tests | Be task-specific, include edge cases (irrelevant input, very long input, ambiguous cases); automate when possible; "Prioritize volume over quality"; graders: code-based ("Fastest and most reliable ... lacks nuance"), human ("Most flexible and high quality, but slow and expensive"), LLM-based ("Fast and flexible ... Test to ensure reliability first, then scale"); LLM grading tips: detailed rubric, specific output (correct/incorrect or 1–5), let the grader reason; evaluate with a different model from the one that generated the output |
| D3 | OpenAI: Evaluation best practices | https://developers.openai.com/api/docs/guides/evaluation-best-practices | "Models sometimes produce different output from the same input"; steps: define objective, collect dataset, define metrics, run and compare, continuously evaluate; judge biases "Position bias (response order), verbosity bias (preferring longer responses)"; "Use pairwise comparison or pass/fail for more reliability"; calibrate with human feedback; grow the eval set from production; remove personal data before logging |
| D4 | Zheng et al., "Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena" (2023) | https://arxiv.org/abs/2306.05685 | Judge limitations studied: position bias, verbosity bias, self-enhancement bias, limited reasoning; strong judges reach "over 80% agreement, the same level of agreement between humans" |
| D5 | Ragas docs: metrics (faithfulness, context recall, context precision, answer relevancy) | https://docs.ragas.io/en/stable/concepts/metrics/available_metrics/ | Faithfulness = "how factually consistent a response is with the retrieved context", claims supported by context ÷ total claims, 0–1, needs question + response + retrieved contexts (no reference). Context recall = "how many of the relevant documents ... were successfully retrieved" (LLM version needs a reference answer). Context precision = the retriever's "ability to rank relevant chunks higher than irrelevant ones" (mean of precision@k). Answer relevancy = "how relevant a response is to the user input" ... "without evaluating factual accuracy" |
| D6 | Evidently AI: MRR; Precision and Recall at K | https://www.evidentlyai.com/ranking-metrics/mean-reciprocal-rank-mrr , https://www.evidentlyai.com/ranking-metrics/precision-recall-at-k | Reciprocal rank = 1 / position of the first relevant item (0 if none in top K); MRR = its mean over queries (worked example 0.5). Precision@K = relevant items in top K ÷ K. Recall@K = relevant items in top K ÷ all relevant items |
| D7 | Hamel Husain: Your AI Product Needs Evals | https://hamel.dev/blog/posts/evals/ | Three levels: unit tests / assertions on every change; human and model eval on a cadence, after logging traces; A/B tests for mature products; "remove all friction from the process of looking at data"; start with binary good/bad labels; align the LLM judge with human critiques; update tests from new failures |
| D8 | Langfuse: Observability overview | https://langfuse.com/docs/observability/overview | A trace records "the exact prompt sent, the model's response, token usage, latency" and the retrieval and tool steps; GenAI is non-deterministic, so without traces debugging "is more like guesswork"; scores on traces; traces feed evaluation datasets |

## 2. Ranked questions

| Rank | Question | R5 count | Fresh check (of Q1–Q6) | Tag |
|---|---|---|---|---|
| 1 | How do you evaluate an LLM / RAG system? | Q2: 14 of 15 | 6 of 6 | must |
| 2 | Why do LLMs hallucinate, and how do you reduce it? (lesson 43 has the why; here: reduce, detect, measure) | Q5: 12 of 15 | 5 of 6 (Q1, Q2, Q3, Q5, Q6) | must |
| 3 | The RAG bot gives wrong answers: retrieval or generation failure? How do you debug? | Q18: 9 of 15 | 5 of 6 (Q1, Q2, Q4, Q5, Q6) | must |
| 4 | How do you monitor an LLM app in production (traces, feedback, drift)? | Q22: 7 of 15 | 3 of 6 (Q1, Q4, Q6) | must |
| 5 | Retrieval metrics (recall@k, precision@k, MRR) and faithfulness | Q29: 5 of 15 | 4 of 6 (Q2, Q4, Q5, Q6) | imp |
| 6 | What is LLM-as-a-judge, and what are its failure modes? | Q32: 4 of 15 | 4 of 6 (Q3, Q4, Q5, Q6) | imp |
| 7 | How do you catch regressions when you change a prompt or model? | Q42: 3 of 15 | 4 of 6 (Q3, Q4, Q5, Q6) | imp |
| 8 | What is model drift? | Q45: 3 of 15 | 2 of 6 (Q1, Q6) | imp (one line) |
| 9 | Code, model and human graders: when to use which? | not ranked | Q5; D2 | core |
| 10 | Offline vs online evaluation | not ranked | Q4, Q6 | core |
| 11 | Why are BLEU / ROUGE weak for LLM apps? | not ranked | Q2, Q4, Q6 | core (one line) |

## 3. Facts (each with its source)

Hallucinations
1. A hallucination is text that is factually incorrect or inconsistent with the given context (D1). Causes named: gaps in training data and overconfident next-token prediction (Q1); missing or outdated knowledge or an ambiguous prompt (Q4 Q10); irrelevant or conflicting retrieved content (Q2; Q4 Q18 "lost in the middle"). "The dangerous quadrant is confident-and-wrong" (Q3).
2. Reduce: ground answers with RAG and citations (Q1, Q2, Q5, D1); explicitly allow "I don't know" (D1, Q5); restrict the model to the provided documents (D1, Q2); have it support each claim with a quote and remove claims it cannot support (D1); constrain the output with a schema and validate it (Q1); compare several samples, since inconsistency signals hallucination (D1 best-of-N; Q1 self-consistency); route high-risk cases to a human (Q3). These reduce but "don't eliminate" hallucinations (D1; Q5).

Evaluation
3. Outputs vary for the same input, so normal tests fall short; evals measure quality anyway (D3). Process: objective → dataset → metrics → run and compare → continuous evaluation (D3).
4. Eval set: "a set of 30 to 100 realistic inputs with expected outcomes", a baseline, rerun on every prompt or model change (Q5 Q14). Mirror the real task mix and add edge cases (irrelevant input, very long input, ambiguous cases) (D2); out-of-scope questions test refusals (Q5 Q12). Volume beats hand-graded perfection (D2). Grow it from production failures (D3, D7).
5. Graders: code-based (fastest, most reliable, no nuance), human (best quality, slow and expensive), LLM-based (fast, flexible, test its reliability first) (D2; Q5 Q15).
6. Debug split: score retrieval separately from generation (Q4 Q20, Q5 Q17). If the right chunk was retrieved and the answer is still wrong, it is the generation step: prompt, conflicting chunks, chunk order (Q4 Q18; Q5 Q11). Retrieval fixes: chunking, embeddings, metadata filters, thresholds, re-ranking (Q1).
7. Retrieval metrics: Recall@K = relevant items in top K ÷ all relevant items; Precision@K = relevant items in top K ÷ K (D6). MRR = mean over queries of 1 / rank of the first relevant item; 0 if none in the top K (D6). Hit rate / recall at k (Q5 Q17).
8. Generation metrics: faithfulness = supported claims ÷ all claims in the answer, judged against the retrieved context, no reference needed (D5); answer relevancy = matches the question's intent, does not check facts (D5); correctness = matches the expected answer in the golden set (Q4 Q20). Code checks: valid JSON, citation present (R5 L6).
9. LLM-as-a-judge: a strong model grades outputs against a rubric (Q4 Q43). Biases: position, verbosity, self-enhancement (D4; D3; Q4). Strong judges reach over 80% agreement with humans, the same as between humans (D4). Use pass/fail or pairwise grading (D3), a detailed rubric and a specific output format (D2), a different model from the one that generated the answer (D2), and calibrate against human labels (D3, D7, Q3, Q5); recheck when the judge model changes (Q5 Q16).
10. Regressions: rerun the golden set on every prompt or model change before release (Q4 Q45, Q5 Q14); for a new model version: pin production, run evals, compare pass rate, cost and latency, then a small rollout (Q5 Q18). Version prompts (Q4 Q76; lesson 45).
11. Production: log full traces (prompt, response, retrieved chunks, tool calls, tokens, latency) (D8; Q4 Q37); collect explicit thumbs up/down and implicit corrections (Q4); sample outputs for human review and set degradation alerts (Q1); hard cases go into the eval set (Q4; D3). Remove personal data before logging (D3; Q4 Q78).
12. Drift: quality degrades because inputs, user behaviour or data sources change; it shows as "declining relevance or rising hallucinations" (Q1 Q9).
13. BLEU/ROUGE measure n-gram overlap with a reference and miss paraphrases (Q4 Q46).

## 4. Practical notes
- Example system: the ShopIn support bot from lesson 47 (refund policy, UPI refunds). An eval case: question "How long does a UPI refund take?", expected answer "5 working days", expected source chunk 812.
- Worked numbers (computed): MRR over three cases with the first right chunk at ranks 1, 3 and 2 = (1 + 1/3 + 1/2) / 3 ≈ 0.61. Recall@5 with the right chunk in the top 5 for 42 of 50 questions = 0.84. Faithfulness with 3 of 4 claims supported = 0.75.
- In code: an eval runner is a loop over the cases, storing the retrieved ids, the answer and the scores; CI runs it on every prompt change (lesson 29 testing, lesson 31 CI/CD, lesson 28 observability).

## 5. Skip, or one line only
- Benchmark suites (MMLU, HumanEval), contamination: model-builder topics; skip.
- BLEU / ROUGE / BERTScore: one question only.
- NDCG, MAP: skip (R5 skip list). Context precision maths: name only.
- Tool names (Ragas, DeepEval, Langfuse, G-Eval): one line.
- A/B test statistics, agent evaluation (lesson 49), bias and fairness evaluation: skip.
