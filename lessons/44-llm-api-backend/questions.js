/* Question bank: Lesson 44. "verified" = the question appears on the interview lists named in src (counted in notes/research/R5-ai-eng.md). */
BK.bank('llm-api-backend', {
  intro: 'Ranked from 15 AI-engineering interview lists and roadmaps (DataCamp, Aced, Analytics Vidhya, Masai, Scaler, lets-code, dev.to, three GitHub lists, roadmap.sh). The first section holds the questions that appear on the most lists.',
  sections: [
    { title: 'A. Most asked', note: 'Seen on real interview lists. Learn these answers well.', qs: [
      { type: 'w', tag: 'verified', pri: 'must', step: 6, src: 'DataCamp AI Eng; DataCamp RAG; DataCamp LLM; amitshekhariitbhu; KalyanKS RAG hub; llmgenai; Analytics Vidhya RAG; Masai; dev.to playbook; Scaler; roadmap.sh (11 of 15 lists)',
        q: 'How do you cut the latency and cost of an LLM app?', a: 'Send fewer tokens (shorter prompts, only the needed history, cap max_tokens). Route easy requests to a smaller model. Use prompt caching for a long, repeated prefix and a semantic cache for repeated questions. Stream so users see words early. Move work that can wait to a batch job.' },
      { type: 'w', tag: 'verified', pri: 'must', step: 5, src: 'DataCamp AI Eng; DataCamp LLM; Aced; amitshekhariitbhu; llmgenai; Masai; dev.to playbook; Scaler; lets-code; roadmap.sh (10 of 15 lists)',
        q: 'How is the cost of an LLM API call calculated, and how do you control it?', a: 'Input tokens × input price + output tokens × output price; output tokens usually cost several times more. Control it with max_tokens, shorter prompts, usage tracking per user and feature, and budgets that stop or downgrade heavy use.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 2, src: 'DataCamp RAG; amitshekhariitbhu; Analytics Vidhya RAG; dev.to playbook (4 of 15 lists)',
        q: 'How do you handle multi-turn conversation memory?', a: 'The API is stateless, so the backend stores the conversation in a database and resends it with every call. When it gets long, keep the recent turns and a summary of the older ones, so it stays inside the context window and the cost stays low.' },
      { type: 'w', tag: 'verified', pri: 'imp', step: 3, src: 'amitshekhariitbhu; dev.to playbook; Scaler (3 of 15 lists)',
        q: 'Why and how do you stream LLM responses?', a: 'Generation is slow, so streaming shows words as they are produced instead of a blank screen. The provider sends tokens as server-sent events (stream: true); the backend relays them to the browser, usually over SSE. Track time to first token separately from total time.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 4, src: 'Aced; amitshekhariitbhu (2 of 15 lists)',
        q: 'How do you handle rate limits, retries and timeouts when calling an LLM API?', a: 'Limits count requests and tokens per minute. On 429 or overload errors, retry with exponential backoff plus jitter and honor Retry-After; let only one layer retry (official SDKs already retry by default). Put a timeout on every call and cancel it when the user leaves.' },
      { type: 'w', tag: 'verified', pri: 'aware', step: 6, src: 'amitshekhariitbhu; dev.to playbook (2 of 15 lists)',
        q: 'What is the difference between prompt caching and semantic caching?', a: 'Prompt caching is done by the provider: an exactly identical prompt prefix is reused, so input is cheaper and faster, but the model still generates. A semantic cache is in your backend: a new question with the same meaning as a stored one gets the stored answer without calling the model, with the risk of answering a look-alike question wrongly.' },
    ]},
    { title: 'B. Concepts', qs: [
      { type: 'w', tag: 'core', step: 1, q: 'What does the response of an LLM API call contain besides the text?', a: 'A stop reason (finished normally, hit max_tokens, wants a tool...) and usage: the input and output token counts you are billed for.' },
      { type: 'w', tag: 'core', step: 1, q: 'Why must the API key never be in the frontend?', a: 'Anyone can read code shipped to a browser or app, so they could use your key and run up your bill. The key stays on the server, which calls the provider for the user.' },
      { type: 'w', tag: 'core', step: 1, q: 'The stop reason says max_tokens. What happened?', a: 'The answer was cut off because it reached the max_tokens cap. Raise the cap, ask for a shorter answer, or continue the answer in another call.' },
      { type: 'w', tag: 'core', step: 3, q: 'What is time to first token, and why track it?', a: 'The time from sending the request until the first token arrives. With streaming it is what the user feels as speed, so track it separately from total generation time.' },
      { type: 'w', tag: 'core', step: 4, q: 'Which errors should you retry, and which not?', a: 'Retry temporary ones: 429 rate limit and overload errors (such as 503 or 529), with backoff. Do not retry 400 (bad or too-long request) or 401 (wrong key): fix them instead.' },
    ]},
    { title: 'C. Scenarios', qs: [
      { type: 'w', tag: 'new', step: 3, q: 'Users of the support chatbot stare at a blank screen for 8 seconds before the answer appears. What do you change?', a: 'Stream the answer: request a streamed response and relay the tokens to the browser over SSE, so words appear within a moment. Also check prompt length and model size.' },
      { type: 'w', tag: 'new', step: 4, q: 'At peak hours many calls fail with 429. What do you do?', a: 'Retry with exponential backoff and jitter, honoring Retry-After. Smooth the load with a queue, cut tokens per request, and if needed ask the provider for a higher limit.' },
      { type: 'w', tag: 'new', step: 2, q: 'After adding chat memory, the bill doubled. Why, and how do you fix it?', a: 'Every turn now resends the whole history, so input tokens grow with each message. Keep only the recent turns plus a summary, and use prompt caching for the repeated prefix.' },
      { type: 'w', tag: 'new', step: 6, q: 'Every night you must summarize 50,000 call transcripts. How do you run it?', a: 'Off the request path: put the jobs on a queue for workers, and use the provider\'s batch API, which is cheaper (half price at Anthropic) because results can take longer.' },
    ]},
    { title: 'D. MCQ and true/false', qs: [
      { type: 'mcq', tag: 'mcq', step: 2, q: 'Turn 5 of a chat: what does the backend send to the model?', opts: ['Only the 5th message', 'The 5th message and a session ID', 'The whole conversation so far (or a trimmed version)', 'Nothing: the model remembers'], ans: 2, a: 'The API is stateless, so the history must be resent every time.' },
      { type: 'mcq', tag: 'mcq', step: 4, q: 'The right reaction to a `429` from the LLM API is:', opts: ['retry at once in a tight loop', 'retry with exponential backoff and jitter', 'switch to a new API key', 'return 500 to the user immediately'], ans: 1, a: 'Back off and retry; honor Retry-After when present.' },
      { type: 'mcq', tag: 'mcq', step: 3, q: 'LLM providers stream tokens to your backend using:', opts: ['WebSockets', 'server-sent events', 'long polling', 'gRPC only'], ans: 1, a: 'stream: true returns server-sent events.' },
      { type: 'tf', tag: 'new', step: 4, q: 'You should add your own retry loop around the official SDK call to be safe.', ans: false, a: 'Official SDKs already retry by default; two retry layers multiply the attempts. Use one layer.' },
      { type: 'tf', tag: 'new', step: 6, q: 'With prompt caching, a cached request skips the model entirely.', ans: false, a: 'Prompt caching reuses the processed prefix; the model still generates a new answer. Skipping the model is what a semantic cache does.' },
      { type: 'tf', tag: 'new', step: 5, q: 'Output tokens and input tokens always cost the same.', ans: false, a: 'Output tokens usually cost several times more than input tokens.' },
    ]},
  ],
});
