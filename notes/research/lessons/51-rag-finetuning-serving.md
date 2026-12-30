# Lesson 51 `rag-finetuning-serving`: Prompting vs RAG vs Fine-Tuning, and Serving Models (research note)

Base: R5 (`notes/research/R5-ai-eng.md`) lesson L9 and rows Q7 (prompting vs RAG vs fine-tuning: 11 of 15 lists), Q14 (what is fine-tuning, LoRA/PEFT: 10 of 15), Q27 (serving, scaling inference, batching, GPUs: 6 of 15), Q23 (quantization: 7 of 15), Q44 (KV cache: 3 of 15, one line).
Links instead of re-teaching: 43 (tokens, weights), 44 (API calls, cost, batch API, latency), 45 (prompting, few-shot), 47 (RAG), 48 (evals), 50 (privacy with third-party APIs). Backend lessons 16 (load balancing) and 22 (queues) for scaling. Fresh sources opened on 2026-12-30.

## 1. Sources opened (fresh)

Interview lists:

| # | Source | URL | What it gave |
|---|---|---|---|
| Q1 | dev.to: The AI Engineer Interview Playbook (R5 #12) | https://dev.to/truongpx396/the-ai-engineer-interview-playbook-45pb | Q19 RAG vs fine-tuning vs long context: "Fine-tuning for behavior, format, or style the model should internalize (not for facts)"; Q29 fine-tune "When you need consistent format/tone/behavior, lower latency/cost at scale", or a smaller model matching a larger one on a narrow task; fact injection is RAG's job; Q72 few-shot "use it before reaching for fine-tuning"; Q30 LoRA "freeze the base weights and train small low-rank adapter matrices", QLoRA adds 4-bit quantization "so you can fine-tune large models on a single GPU"; Q31 catastrophic forgetting; Q32 dataset: consistent format matching the inference prompt, "a few hundred clean examples often beats thousands of noisy ones"; Q33 "otherwise LoRA is the default"; Q8 quantization FP16/INT8/INT4, small accuracy loss; Q7 KV cache: "the main reason generation is fast — at the cost of GPU memory that grows with sequence length"; Q34 smaller/distilled models, batching, vLLM for latency; trade-off table: self-host vs API "API first; self-host when cost/compliance demands"; sync vs batch "Batch offline, sync only when latency matters" |
| Q2 | Masai: AI Engineer Interview Questions 2027 (R5 #11) | https://www.masaischool.com/resources/ai-engineer-interview-questions-2027/index.md | Q7 "Start with a prompt and an eval set"; add retrieval when the model lacks knowledge; fine-tune for consistent style or format; levers for different problems, not a fixed sequence; FAQ: fine-tuning changes behaviour and format, retrieval adds knowledge; Q24 batch offline jobs, route easy requests to a smaller model |
| Q3 | DataCamp: Top 36 LLM Interview Questions (R5 #3) | https://www.datacamp.com/blog/llm-interview-questions | Fine-tuning: continue training a pre-trained model on a "smaller, task-specific dataset"; reducing compute cost: quantization (lower precision), distillation (a student model imitates a larger teacher), pruning; deployment challenges: scalability, latency, resource management |

Docs and papers:

| # | Source | URL | What it gave |
|---|---|---|---|
| D1 | OpenAI: Supervised fine-tuning guide | https://developers.openai.com/api/docs/guides/supervised-fine-tuning | "The self-serve fine-tuning API and dashboard shut down on December 15, 2026"; existing fine-tuned models usable until their base models shut down; best fits: specific output format, correcting instruction-following failures, classification; "Only invest in fine-tuning after setting up evals"; JSONL of chat examples; minimum 10 examples, "start with 50 well-crafted demonstrations", improvements from 50–100 |
| D2 | OpenAI: Model optimization | https://developers.openai.com/api/docs/guides/model-optimization | Evals first; "The prompt engineering process may be all you need"; after the shutdown, try few-shot prompting with saved training data |
| D3 | Anthropic: Glossary (fine-tuning) | https://platform.claude.com/docs/en/about-claude/glossary | Fine-tuning = further training a pretrained model on extra data so it mimics that data's patterns; "The Claude API does not currently offer fine-tuning"; useful for a domain, task or writing style |
| D4 | Hu et al., "LoRA: Low-Rank Adaptation of Large Language Models" (2021) | https://arxiv.org/abs/2106.09685 | Freezes pretrained weights, injects trainable low-rank matrices into each layer; vs full fine-tuning of GPT-3 175B: about 10,000x fewer trainable parameters and about 3x less GPU memory; quality on par or better; no added inference latency |
| D5 | Hugging Face PEFT docs | https://huggingface.co/docs/peft/index | PEFT fine-tunes "a small number of (extra) model parameters", "significantly decreasing computational and storage costs" with performance comparable to full fine-tuning |
| D6 | vLLM docs | https://docs.vllm.ai/en/latest/ | "a fast and easy-to-use library for LLM inference and serving"; PagedAttention for attention key and value memory; "Continuous batching of incoming requests"; quantization (FP8, INT8, INT4, GPTQ/AWQ, GGUF...); OpenAI-compatible API server; multi-LoRA support |
| D7 | Hugging Face Transformers: Quantization overview | https://huggingface.co/docs/transformers/main/en/quantization/overview | Fewer bits per weight → less memory; bf16 = 2 bytes per parameter; an 8B model needs about 16 GB in bf16, about 8 GB at 8 bits, about 4–5 GB at 4 bits; fewer bits cost some accuracy |
| D8 | Anthropic: Pricing (batch processing), opened for lesson 44 | https://platform.claude.com/docs/en/about-claude/pricing | Batch API: asynchronous processing "with a 50 percent discount on both input and output tokens" |

## 2. Ranked questions

| Rank | Question | R5 count | Fresh check (Q1–Q3) | Tag |
|---|---|---|---|---|
| 1 | Prompting vs RAG vs fine-tuning: which, when? | Q7: 11 of 15 | 3 of 3 | must |
| 2 | What is fine-tuning? What are LoRA / PEFT? | Q14: 10 of 15 (LoRA alone 5) | 3 of 3 (LoRA: Q1, Q2) | must |
| 3 | What is quantization? | Q23: 7 of 15 | 2 of 3 (Q1, Q3) | must (as a term) |
| 4 | Serving / scaling inference / batching / GPUs; self-host vs API | Q27: 6 of 15 | 3 of 3 (partly) | must (awareness depth) |
| 5 | What is the KV cache? | Q44: 3 of 15 | 1 of 3 (Q1) | one line |
| 6 | What data does fine-tuning need? | not ranked | Q1; D1 | core |
| 7 | Distillation | not ranked | Q1, Q3 | one line |
| 8 | Catastrophic forgetting | not ranked | Q1; Q3 (idea) | one question |

## 3. Facts (each with its source)

1. Order: start with a prompt and an eval set; add retrieval when the model lacks knowledge; fine-tune for consistent style or format; they are levers for different problems and combine (Q2; Q1 Q19). Prompting may be all you need (D2).
2. Fine-tuning is for behaviour, format or style, "not for facts"; fact injection is RAG's job (Q1 Q19, Q29). Fine-tune for consistent format/tone, lower latency/cost at scale, or a smaller model matching a larger one on a narrow task (Q1 Q29). OpenAI's best fits: specific output format, fixing instruction-following failures, classification (D1).
3. Fine-tuning = continuing training on a smaller, task-specific dataset (Q3; D3).
4. Data: JSONL of example conversations in the format used at inference (D1; Q1 Q32); minimum 10, start with 50 well-crafted, gains seen at 50–100 (D1); quality over volume (Q1 Q32). Set up evals first (D1, D2).
5. Availability (as of the date opened): OpenAI's self-serve fine-tuning API shut down on 15 December 2026 (D1); the Claude API does not offer fine-tuning (D3). So fine-tuning today often means training an open-weight model yourself (my reasoning from D1, D3 and D5: stated in the lesson as "often", not "always").
6. LoRA/PEFT: freeze the base weights and train a small number of extra parameters (D4, D5); LoRA paper: about 10,000x fewer trainable parameters and about 3x less GPU memory than full fine-tuning of GPT-3 175B, no extra inference latency (D4). QLoRA = LoRA on a 4-bit quantized base, fine-tune large models on a single GPU (Q1 Q30). vLLM supports multiple LoRA adapters (D6).
7. Catastrophic forgetting: narrow fine-tuning can degrade general abilities; PEFT and mixing general data help (Q1 Q31).
8. Self-host vs API: "API first; self-host when cost/compliance demands" (Q1); third-party API risks: data exposure, retention (lesson 50).
9. Quantization: fewer bits per weight, less memory, some accuracy loss; 8B model ≈ 16 GB bf16, ≈ 8 GB 8-bit, ≈ 4–5 GB 4-bit (D7). Distillation: a small student model trained to imitate a larger teacher (Q3).
10. Serving: vLLM = inference and serving library with continuous batching of incoming requests, PagedAttention for KV memory, an OpenAI-compatible server (D6). KV cache stores past keys and values so each new token avoids recomputing the history; costs GPU memory that grows with sequence length (Q1 Q7).
11. Online vs batch: "Batch offline, sync only when latency matters" (Q1); provider batch APIs are cheaper (Anthropic: 50% off, D8).
12. Scaling (standard backend practice, lessons 16 and 22): replicas behind a load balancer, a queue for bursts; watch time to first token and tokens per second (Q1 Q37; lesson 44).

## 4. Practical notes
- Examples: the ShopIn support bot (policy changes often, needs citations → RAG, lessons 47–48) vs the call-transcript summarizer that must always produce the same house-style summary (fixed behaviour, high volume → fine-tune a small open model with LoRA, then serve it; batch the nightly runs).
- Code: a JSONL training example (provider-neutral chat format), shown as text.

## 5. Skip, or one line only
- Fine-tuning hyperparameters (learning rate, epochs, rank values), DPO/RLHF, reinforcement fine-tuning: skip.
- GPU models and sizing maths beyond the D7 memory example, tensor/pipeline parallelism, speculative decoding: skip.
- PagedAttention internals, prefix caching, chunked prefill: names at most.
- Pruning, MoE, specific open models and their licences: skip.
