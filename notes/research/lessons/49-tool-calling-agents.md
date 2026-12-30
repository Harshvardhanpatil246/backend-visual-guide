# Lesson 49 `tool-calling-agents`: Tool Calling, Agents and MCP (research note)

Base: R5 (`notes/research/R5-ai-eng.md`) lesson L7 and rows Q13 (what is an AI agent / agent loop / ReAct vs one LLM call: 10 of 15 lists), Q19 (function / tool calling: 8 of 15), Q31 (what is MCP: 4 of 15), Q36 (agent failure modes, stop loops and runaway cost: 4 of 15), Q37 (workflow vs agent, when not to use one: 4 of 15), Q49 (multi-agent, human-in-the-loop: 1 each).
Links instead of re-teaching: lesson 44 (API calls, stop reason, retries), 45 (structured output, schemas), 47 (RAG), 50 (guardrails, prompt injection). Fresh sources opened on 2026-12-30.

## 1. Sources opened (fresh)

Interview lists:

| # | Source | URL | What it gave |
|---|---|---|---|
| Q1 | DataCamp: Top 30 Agentic AI Interview Questions (R5 #4) | https://www.datacamp.com/blog/agentic-ai-interview-questions | Q22 "What are tool use and function calling?" (call external systems like APIs or databases; weather-API example); Q3 agentic AI acts autonomously; Q13 agent security risks: prompt injection and "unintended actions", mitigations "least privilege, rigorous input validation, monitoring, rate limiting"; Q24 tracing and spans; Q25 evals for agents; Q30 human-in-the-loop |
| Q2 | Masai: AI Engineer Interview Questions 2027 (R5 #11) | https://www.masaischool.com/resources/ai-engineer-interview-questions-2027/index.md | Q6 structured output or function calling "when code consumes the answer"; Q19 workflow or agent: workflow when you know the steps, agent when the steps depend on what turns up; Q20 stop an agent looping or burning money: cap steps, token or cost budget, detect repeated identical calls, timeouts, "require human approval before anything irreversible"; Q21 MCP: "an open standard for connecting AI apps to tools and data", server exposes tools, resources, prompts; Q22 a good tool: narrow, clear name and description, typed arguments, safe defaults, actionable errors, least permission, repeat calls harmless; Q23 approval for side effects (OWASP LLM06 excessive agency) |
| Q3 | dev.to: The AI Engineer Interview Playbook (R5 #12) | https://dev.to/truongpx396/the-ai-engineer-interview-playbook-45pb | Q22 agent: "reason, choose actions (tools), observe results, and iterate", plus memory and stop conditions; Q23 ReAct "alternates between generating a reasoning step and an action (tool call)"; Q24 tool calling: the model returns a structured request "that your code executes, returning the result to the model"; Q25 failure modes: "Infinite loops, wrong tool choice, malformed arguments, token/cost blowups, and irreversible actions"; fixes "step/budget limits, schema validation, retries with backoff", human-in-the-loop for risky actions; Q26 "Default to single" agent, multi-agent "only when tasks are genuinely separable"; Q27 memory: short-term = context window, long-term = external store retrieved as needed; Q28 MCP "USB-C for tools" |
| Q4 | amitshekhariitbhu/ai-engineering-interview-questions (R5 #6) | https://github.com/amitshekhariitbhu/ai-engineering-interview-questions | Questions: what is tool use and how it enables agents; structured output vs function calling; how to design tools; agent vs a simple LLM call; ReAct; "What is an agent loop, and how does it decide when to stop?"; agent memory types; single vs multi-agent; human-in-the-loop; "Your AI agent is stuck in an infinite loop"; budget limits; "Your AI agent deleted a production database. How do you prevent irreversible actions?"; MCP and "How does MCP differ from traditional function calling?"; MCP vs an API |

Docs:

| # | Source | URL | What it gave |
|---|---|---|---|
| D1 | Anthropic: Tool use overview | https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview | Client tools run in your application: Claude responds with `stop_reason: "tool_use"` and `tool_use` blocks, your code runs the operation and sends back a `tool_result`; server tools run on Anthropic's side. Tool definition: `name`, `description`, `input_schema` (JSON Schema). Pricing counts the `tools` parameter, `tool_use` and `tool_result` blocks as tokens. `strict: true` makes calls follow the schema |
| D2 | Anthropic: How tool use works | https://platform.claude.com/docs/en/agents-and-tools/tool-use/how-tool-use-works | "The model never runs anything on its own. It emits a structured request, your code (or Anthropic's servers) runs the operation, and the result flows back"; agentic loop: repeat while `stop_reason` is `"tool_use"`, exit on `"end_turn"`, `"max_tokens"` etc.; use tools for side effects, fresh data, guaranteed-shape output, existing systems; not for things the model can answer alone |
| D3 | Anthropic: Handle tool calls | https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls | `tool_use` block: `id`, `name`, `input`; `tool_result` block: `tool_use_id`, `content`, `is_error`; one `tool_result` per `tool_use`, even on failure; on errors send `is_error: true` with an instructive message, and "limit how many retries your loop allows"; tool results can carry untrusted content (indirect prompt injection) |
| D4 | OpenAI: Function calling guide | https://developers.openai.com/api/docs/guides/function-calling | Flow: request with tools → receive a tool call → "Execute code on the application side" → second request with the tool output → final response (or more tool calls). Tool definition: `type: "function"`, `name`, `description`, `parameters` (JSON Schema), `strict`. Call item: `type: "function_call"`, `call_id`, `name`, JSON-encoded `arguments`; result item: `function_call_output` with `call_id` and `output`. `tool_choice`: auto, required, a forced function, allowed tools, none; parallel calls (`parallel_tool_calls: false` to stop). "callable function definitions count against the model's context limit and are billed as input tokens" |
| D5 | Anthropic: Building effective agents (Dec 2024) | https://www.anthropic.com/engineering/building-effective-agents | "Workflows are systems where LLMs and tools are orchestrated through predefined code paths"; agents: "LLMs dynamically direct their own processes and tool usage"; "finding the simplest solution possible, and only increasing complexity when needed"; agents are LLMs using tools based on environment feedback in a loop; stopping conditions such as "a maximum number of iterations"; human checkpoints; "higher costs, and the potential for compounding errors"; sandboxed testing and guardrails; workflow patterns: prompt chaining, routing, parallelization, orchestrator-workers, evaluator-optimizer; careful tool documentation (agent-computer interface) |
| D6 | Model Context Protocol: Introduction | https://modelcontextprotocol.io/docs/getting-started/intro | "MCP (Model Context Protocol) is an open-source standard for connecting AI applications to external systems"; "Think of MCP like a USB-C port for AI applications" |
| D7 | Model Context Protocol: Architecture overview (protocol version 2026-07-28) | https://modelcontextprotocol.io/docs/learn/architecture | Host = the AI application that coordinates one or more MCP clients; it creates one MCP client per MCP server; server = a program that provides context. Data layer = JSON-RPC 2.0; transports: stdio (local processes) and Streamable HTTP (remote). Server primitives: tools (executable functions), resources (data sources), prompts (reusable templates); methods `tools/list`, `tools/call`, `resources/read`, `prompts/get`; the host lists tools, gives them to the model, and executes the ones the model calls. "MCP focuses solely on the protocol for context exchange—it does not dictate how AI applications use LLMs." Client primitive: elicitation |
| D8 | Yao et al., "ReAct: Synergizing Reasoning and Acting in Language Models" (2022) | https://arxiv.org/abs/2210.03629 | Reasoning traces and actions in an "interleaved manner"; using a Wikipedia API "overcomes issues of hallucination and error propagation" seen with chain-of-thought alone; more interpretable trajectories |

## 2. Ranked questions

| Rank | Question | R5 count | Fresh check (Q1–Q4) | Tag |
|---|---|---|---|---|
| 1 | What is an AI agent? The agent loop / ReAct; how is it different from one LLM call? | Q13: 10 of 15 | 3 of 4 (Q3, Q4; Q1 partly) | must |
| 2 | What is function / tool calling and how does it work? | Q19: 8 of 15 | 4 of 4 | must |
| 3 | What is MCP? How is it different from function calling? | Q31: 4 of 15 | 3 of 4 (Q2, Q3, Q4) | imp |
| 4 | Agent failure modes: how do you stop infinite loops and runaway cost? | Q36: 4 of 15 | 3 of 4 (Q2, Q3, Q4) | imp |
| 5 | Workflow vs agent: when not to use an agent | Q37: 4 of 15 | 2 of 4 (Q2, Q3) + D5 | imp |
| 6 | How do you design a good tool? | not ranked | Q2, Q4; D3, D5 | core |
| 7 | Agent memory: short-term vs long-term | inside L7 | Q3, Q4 | core (one line) |
| 8 | Human-in-the-loop; multi-agent | Q49: 1 each | Q1, Q3, Q4 | aware (one line each) |
| 9 | Structured output vs function calling | not ranked | Q2, Q4 | core (lesson 45 link) |

## 3. Facts (each with its source)

Tool calling
1. You send tool definitions with the request: a name, a description and a JSON Schema for the inputs (Anthropic `input_schema` D1; OpenAI `parameters` D4; MCP `inputSchema` D7). Definitions are billed as input tokens (D1, D4).
2. The model never runs the tool; it returns a structured call that your code runs (D2; D4 "Execute code on the application side"; Q3).
3. Anthropic: `stop_reason: "tool_use"` and a `tool_use` block {`id`, `name`, `input`}; you reply with a `tool_result` {`tool_use_id`, `content`, optional `is_error`} (D3). OpenAI: a `function_call` item {`call_id`, `name`, `arguments` as a JSON string}; you reply with `function_call_output` {`call_id`, `output`} (D4). Same idea, different field names.
4. Send one result per call, even when the tool failed; mark failures (`is_error: true`) with an instructive message; the model may retry, so cap retries (D3).
5. `strict: true` makes calls follow the schema (D1, D4). Tool choice can be automatic, required, a specific tool, or none (D4; D1). Models may call several tools in one turn (parallel calls) (D4; D1).
6. Use tools for side effects, fresh or private data, guaranteed-shape output and existing systems; not when the model can answer from text alone (D2).

Agents
7. Workflow = LLMs and tools orchestrated through predefined code paths; agent = the LLM directs its own process and tool use (D5). Start with the simplest solution; agents trade latency and cost for flexibility, and errors compound (D5). Workflow when you know the steps, agent when the steps depend on what turns up (Q2 Q19).
8. Agent loop: call the model; while it asks for tools, run them and send the results; stop on a final answer (D2; D5 "LLMs using tools based on environmental feedback in a loop"). ReAct interleaves reasoning steps and actions (D8; Q3 Q23).
9. Guards: a maximum number of steps (D5; Q2; Q3), a token or cost budget and timeouts (Q2 Q20), detection of repeated identical calls (Q2 Q20), schema validation of arguments (Q3 Q25), human approval before anything irreversible (Q2 Q20; D5 checkpoints), least-privilege tools (Q1 Q13; Q2 Q22), repeat-safe tools (Q2 Q22), sandboxed testing (D5). Tool results are untrusted input (D3) → lesson 50.
10. Memory: short-term = the context window (the message list); long-term = an external store retrieved when needed (Q3 Q27).
11. Multi-agent: default to a single agent; go multi-agent only when tasks are genuinely separable; it adds latency, cost and failure modes (Q3 Q26).

MCP
12. MCP is an open-source standard for connecting AI applications to external systems, "like a USB-C port for AI applications" (D6).
13. Host = the AI application; it creates one MCP client per MCP server; server = a program that provides context; local servers usually use stdio, remote servers Streamable HTTP; messages are JSON-RPC 2.0 (D7).
14. Server primitives: tools (executable functions), resources (data), prompts (templates); discovery with `*/list`, use with `tools/call`, `resources/read`, `prompts/get`. The host lists the tools, hands them to the model, and runs the calls the model makes (D7).
15. MCP does not dictate how apps use LLMs (D7): function calling is how a model asks for a tool; MCP is how an application discovers and calls tools that other teams built, without a custom integration for each.

## 4. Practical notes
- Example: a UPI-dispute assistant. Asha: "₹500 debited, the shop says it was not received, ref UPI4821". Tools: `get_transaction(txn_id)` reads the payments database; `create_ticket(txn_id, reason)` opens a dispute ticket. A refund tool would need human approval.
- Production loop: cap steps, log every tool call in the trace (lesson 48), validate arguments before running, make tools idempotent (lesson 2 idempotency), keep tool permissions narrow (lesson 50).
- Code: a provider-neutral loop (pseudo-code) and a tool definition in Anthropic's field names, with the OpenAI name difference stated.

## 5. Skip, or one line only
- MCP version details (stateless 2026-07-28 spec, `server/discover`, deprecated sampling and roots, subscriptions): skip (R5 skip list).
- Workflow pattern catalogue (chaining, routing, parallelization, orchestrator-workers, evaluator-optimizer): name chaining and routing only.
- Frameworks (LangChain, LangGraph, CrewAI), A2A protocol, Agent Skills, computer-use and browser agents, voice agents: skip.
- Plan-and-execute, reflection, agent evaluation details: skip (lesson 48 covers evals).
- Parallel tool calls and `tool_choice` options: one line.
