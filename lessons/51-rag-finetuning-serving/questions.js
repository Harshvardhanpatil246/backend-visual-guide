/* Question bank: Lesson 51. "verified" = the question appears on the interview lists named in src (counted in notes/research/R5-ai-eng.md, rechecked in notes/research/lessons/51-rag-finetuning-serving.md). */
BK.bank('rag-finetuning-serving', {
  intro: 'Ranked from 15 AI-engineering interview lists and roadmaps (DataCamp, Aced, Analytics Vidhya, Masai, Scaler, lets-code, dev.to, three GitHub lists, roadmap.sh), rechecked against three lists in December 2026.',
  sections: [
    { title: 'A. Most asked', note: 'Seen on real interview lists. Learn these answers well.', qs: [
      { type: 'w', tag: 'verified', pri: 'must', step: 1, src: 'DataCamp AI Eng; Aced; amitshekhariitbhu; llmgenai; Analytics Vidhya LLM; Analytics Vidhya RAG; Masai; dev.to playbook; Scaler; lets-code; roadmap.sh (11 of 15 lists)',
        q: 'Prompting vs RAG vs fine-tuning: when do you use which?', a: 'Prompting changes instructions and is always the first step, with an eval set. RAG adds private or changing knowledge at question time and gives citations. Fine-tuning changes the weights to learn a behaviour: a fixed format, tone or narrow task, often letting a smaller, cheaper model do it. They solve different problems and combine; fine-tuning is not the way to add facts.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 3, src: 'DataCamp AI Eng; DataCamp LLM; DataCamp Agentic; amitshekhariitbhu; llmgenai; Analytics Vidhya LLM; dev.to playbook; Scaler; lets-code; roadmap.sh (10 of 15 lists)',
        q: 'What is fine-tuning, and when is it worth it?', a: 'Continuing to train a pretrained model on a smaller, task-specific set of examples so it learns a behaviour. Worth it when you need a consistent format or style, a narrow skill, or a smaller model that matches a bigger one at lower cost and latency, and only after evals show prompting is not enough.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 4, src: 'dev.to playbook; Masai (LoRA appears on 5 of 15 lists)',
        q: 'What are PEFT and LoRA?', a: 'PEFT (parameter-efficient fine-tuning) trains only a small number of extra parameters instead of all weights. LoRA, the common method, freezes the base weights and trains small low-rank matrices added to each layer: far less GPU memory, small adapters you can swap per task, and no extra inference delay. QLoRA does this on a 4-bit quantized base model.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 5, src: 'Aced; amitshekhariitbhu; llmgenai; Analytics Vidhya LLM; dev.to playbook; Scaler; lets-code (7 of 15 lists)',
        q: 'What is quantization?', a: 'Storing model weights in fewer bits (for example 8 or 4 instead of 16) so the model needs less memory and can run faster or on smaller GPUs, with some loss of accuracy. An 8-billion-parameter model needs about 16 GB in 16-bit and about 4–5 GB at 4-bit.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 6, src: 'DataCamp AI Eng; DataCamp LLM; Aced; amitshekhariitbhu; llmgenai; roadmap.sh (6 of 15 lists)',
        q: 'How do you serve and scale LLM inference?', a: 'Use a hosted API first. If you self-host, run a serving engine such as vLLM (continuous batching, KV-cache memory management, OpenAI-compatible API) on GPU servers, quantize to fit memory, put replicas behind a load balancer with a queue for bursts, and watch time to first token, tokens per second and cost. Send offline work to batch jobs.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 5, src: 'dev.to playbook (part of the serving question, 6 of 15 lists)',
        q: 'Hosted API or self-hosted open model: how do you decide?', a: 'An API has no GPUs to run and pay-per-token pricing, but data goes to a third party. Self-hosting gives control and privacy but you run GPUs, scaling and uptime. Rule of thumb: API first; self-host when cost at steady high volume or compliance demands it.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 6, src: 'amitshekhariitbhu; llmgenai; dev.to playbook (3 of 15 lists)',
        q: 'What is the KV cache?', a: 'During generation the model stores the attention keys and values of earlier tokens so each new token does not recompute the whole history. It makes generation fast, but uses GPU memory that grows with sequence length.' },
    ]},
    { title: 'B. Concepts', qs: [
      { type: 'w', tag: 'core', step: 3, q: 'What data do you need to fine-tune?', a: 'Clean example conversations: realistic inputs with the exact outputs you want, in the same format the app sends at inference time. Quality beats volume (OpenAI suggests starting with about 50 good examples), plus a separate eval set to prove the result.' },
      { type: 'w', tag: 'core', step: 4, q: 'What is catastrophic forgetting?', a: 'Fine-tuning on a narrow dataset can degrade the model\'s general abilities. PEFT methods like LoRA and mixing some general data into training reduce it.' },
      { type: 'w', tag: 'core', step: 5, q: 'What is distillation?', a: 'Training a smaller student model to imitate a larger teacher model, so you get similar behaviour on your task at lower cost and latency.' },
      { type: 'w', tag: 'core', step: 6, q: 'Online vs batch inference?', a: 'Online answers a waiting user, so latency (time to first token, tokens per second) matters. Batch runs offline jobs where cost matters more; provider batch APIs are cheaper (Anthropic: half price).' },
      { type: 'w', tag: 'core', step: 1, q: 'Can you combine RAG and fine-tuning?', a: 'Yes. A model fine-tuned for format or tone can still receive retrieved documents for facts. Each lever fixes a different problem.' },
    ]},
    { title: 'C. Scenarios', qs: [
      { type: 'w', tag: 'new', step: 2, q: 'The support bot must answer from refund policies that change monthly. Fine-tune or RAG?', a: 'RAG: update and re-index the documents when policies change, and cite them. Fine-tuning would need retraining for every change and still could not cite sources.' },
      { type: 'w', tag: 'new', step: 2, q: 'Thousands of call transcripts a day must be summarized in one exact house format, and the big model is expensive. What do you do?', a: 'First try a strong prompt with few-shot examples and measure it. If the format still drifts or cost is too high, fine-tune a small model (LoRA) on good examples, prove it on the eval set, and run the nightly volume as batch jobs.' },
      { type: 'w', tag: 'new', step: 5, q: 'A bank says customer data must never leave its network. How do you build the assistant?', a: 'Self-host an open-weight model inside the bank\'s network with a serving engine like vLLM, quantize it to fit the available GPUs, and keep RAG, logs and traces in-house.' },
      { type: 'w', tag: 'new', step: 5, q: 'An 8B model needs about 16 GB in 16-bit, but your GPU has 12 GB. What are your options?', a: 'Quantize to 8-bit (about 8 GB) or 4-bit (about 4–5 GB) and check accuracy on the eval set, or use a smaller or distilled model, or a bigger GPU.' },
    ]},
    { title: 'D. MCQ and true/false', qs: [
      { type: 'mcq', tag: 'mcq', step: 1, q: 'Your model gives correct facts but in an inconsistent format, even with good prompts. Which lever fits best?', opts: ['more RAG chunks', 'fine-tuning', 'a higher temperature', 'a bigger context window'], ans: 1, a: 'A consistent format is behaviour, which fine-tuning changes.' },
      { type: 'mcq', tag: 'mcq', step: 4, q: 'In LoRA, which weights are trained?', opts: ['all of them', 'only the embedding layer', 'small low-rank matrices added to the layers', 'none: it is prompting'], ans: 2, a: 'The base weights stay frozen; only the small added matrices are trained.' },
      { type: 'mcq', tag: 'mcq', step: 6, q: 'Which job suits batch inference best?', opts: ['a live support chat', 'summarizing yesterday\'s 50,000 calls overnight', 'autocomplete while typing', 'a voice agent'], ans: 1, a: 'Nobody is waiting, so cost matters more than latency.' },
      { type: 'tf', tag: 'new', step: 2, q: 'Fine-tuning is the best way to keep a bot updated with this week\'s prices.', ans: false, a: 'Changing facts belong in RAG (or a tool call); fine-tuning is for behaviour.' },
      { type: 'tf', tag: 'new', step: 5, q: 'Quantization reduces memory with no effect on accuracy.', ans: false, a: 'Fewer bits usually cost some accuracy; measure it on your eval set.' },
    ]},
  ],
});
