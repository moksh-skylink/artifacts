# 12. Learning Roadmap, Exercises and Checklists

## 12.1 Beginner-to-advanced roadmap

Suggested plan for a working Java developer. Time is approximate; move faster or slower based on practical experience.

| Stage | Topics | Suggested time | Outcome |
|---|---|---:|---|
| 1 | AI / ML / DL / Generative AI | 3–5 days | Explain fundamentals |
| 2 | LLM, tokens, context, transformers | 4–6 days | Understand model behavior |
| 3 | Prompting and structured outputs | 3–5 days | Build reliable model requests |
| 4 | Embeddings and RAG | 1–2 weeks | Build knowledge Q&A |
| 5 | Java model integration | 3–5 days | Provider-independent service |
| 6 | Spring AI | 1–2 weeks | Build Spring AI app |
| 7 | LangChain4j | 1–2 weeks | Build AI Service and tools |
| 8 | Agent architecture | 2 weeks | Build bounded tool-using agent |
| 9 | Security and enterprise integrations | 2 weeks | Identity-aware safe operations |
| 10 | Evaluation and production operations | Ongoing | Operate and improve reliably |

## 12.2 Mini-project sequence

### Project 1 — Simple Java AI chat
- One model provider.
- REST endpoint.
- Timeout and error handling.
- No tools or memory initially.

### Project 2 — Structured information extractor
- Extract invoice or lead data into a Java record.
- Validate required fields and formats.
- Return validation errors safely.

### Project 3 — Organization policy RAG
- Ingest public sample policies.
- Chunk and embed documents.
- Retrieve relevant evidence.
- Cite source document and section.
- Add a test set.

### Project 4 — Read-only CRM assistant
- Expose `listMyLeads` and `getLeadSummary`.
- Resolve current user from authentication.
- Enforce tenant and record scope in Java.
- Never accept user identity from the model.

### Project 5 — Approval-based mutation agent
- Add one narrowly scoped update tool.
- Validate schema and business rules.
- Bind approval to exact arguments.
- Make grant single-use and time-limited.
- Verify final state.

### Project 6 — CRAFT-like coding workflow
- Authorize a workspace.
- Inspect project.
- Plan a small task.
- Propose a patch.
- Request approval.
- Apply patch.
- Run bounded tests.
- Verify and report.

## 12.3 Hands-on exercises

### Fundamentals
1. Explain AI vs ML vs deep learning with one example each.
2. Explain why an LLM can produce a confident but incorrect answer.
3. Estimate a prompt's token usage and compare it with a tokenizer.

### Prompting and outputs
4. Write a prompt for structured lead extraction.
5. Create a Java record and validate model output.
6. Add an adversarial instruction inside a retrieved document and test defenses.

### RAG
7. Ingest a handbook and retrieve relevant chunks.
8. Compare fixed-size and heading-aware chunking.
9. Add document-level ACL metadata.
10. Measure retrieval precision and groundedness.

### Java frameworks
11. Implement one feature using Spring AI.
12. Implement the same feature using LangChain4j.
13. Compare code, configuration, testing and observability.

### Agents
14. Build a two-tool read-only agent.
15. Add maximum steps and total timeout.
16. Add approval for one mutation.
17. Simulate a tool timeout and partial completion.
18. Add independent verification.

### Enterprise
19. Model a CRM bounded context.
20. Enforce a role + record ownership rule.
21. Build an MCP server exposing a read-only resource/tool.
22. Demonstrate that MCP connectivity does not bypass domain authorization.

## 12.4 Interview questions and short answers

**1. What is Generative AI?**  
AI that generates new content such as text, code, images or audio based on patterns learned during training.

**2. What is an LLM?**  
A large neural language model that processes token sequences and generates likely continuations or other outputs.

**3. What is a token?**  
A unit of text representation used by a model. It may be a word, part of a word or punctuation.

**4. What is a context window?**  
The token capacity available to a model request, including relevant instructions, history, retrieved data and output budget.

**5. What is an embedding?**  
A numeric vector representing content in a space where semantic similarity can be measured.

**6. What is RAG?**  
A pattern that retrieves external information and supplies it to a model so its answer can use current or private knowledge.

**7. RAG versus fine-tuning?**  
RAG supplies facts at request time. Fine-tuning changes model behavior through additional training.

**8. What is tool calling?**  
A model requests a structured function invocation; the application validates, authorizes and executes it.

**9. Does an LLM execute Java code directly?**  
No. The application receives a tool request and decides whether and how to execute Java code.

**10. What is an AI agent?**  
A system that uses a model to decide steps and interact with tools under application-controlled constraints.

**11. Agent versus workflow?**  
A workflow follows predefined application logic. An agent can use model decisions to choose among steps. Hybrid systems combine both.

**12. What is human-in-the-loop?**  
A person reviews or approves a proposed action before the application executes it.

**13. What is prompt injection?**  
Malicious or untrusted content attempts to alter the model's behavior by presenting instructions inside user input or retrieved data.

**14. What is MCP?**  
An open protocol for exposing and consuming tools, resources and prompts between AI applications and external services.

**15. Does MCP enforce business authorization?**  
No. MCP can support transport authorization, but application and target systems must enforce business permissions and resource access.

**16. What is Spring AI?**  
A Spring-oriented framework for integrating models, vector stores, tools, advisors, MCP and observability into Spring applications.

**17. What is LangChain4j?**  
A Java library offering model abstractions, AI Services, tools, memory, RAG, guardrails and agent patterns.

**18. Spring AI versus LangChain4j?**  
Spring AI aligns closely with Spring's application abstractions. LangChain4j offers Java-first building blocks and AI Services. Compare versions and use cases.

**19. Why is model output untrusted?**  
It is probabilistic and can be malformed, incorrect, manipulated or unauthorized.

**20. How do you secure an agent?**  
Least-privilege tools, server-side authorization, schema validation, bounded execution, approvals, tenant isolation, auditing and verification.

**21. What is hallucination?**  
Generated content that is unsupported or false but presented as if it were true.

**22. What is reranking?**  
A second-stage relevance scoring process that reorders retrieved candidates.

**23. Why use structured output?**  
It makes output easier to parse and validate, though schema-valid output still needs business validation.

**24. Why is approval bound to exact arguments?**  
So a user approves the specific action they reviewed, not a modified action.

**25. Why is verification separate from execution?**  
A tool may return success without proving the desired final state exists.

**26. What is idempotency?**  
Repeating the same operation produces no additional unintended effect, often through a stable request key or deduplication rule.

**27. What is agent observability?**  
Tracing model calls, tool calls, decisions, latency, token use, approvals, errors and outcomes.

**28. How do you evaluate an AI agent?**  
Use representative tasks and measure intent, tool choice, arguments, completion, safety, grounding, latency and cost.

**29. Why not give an agent unrestricted SQL or shell access?**  
It creates excessive agency and makes mistakes or prompt injection much more damaging.

**30. What is the core CRAFT principle?**  
The LLM proposes; the Java application validates, authorizes, executes and verifies.

## 12.5 Practical engineering checklists

### Before building an AI feature
- [ ] Define the user problem and measurable success criteria.
- [ ] Decide whether deterministic code is enough.
- [ ] Select model/provider based on evaluation.
- [ ] Define data classification and provider policy.
- [ ] Define timeout, token and cost budgets.
- [ ] Create representative test cases.

### Before exposing a tool
- [ ] Tool has one narrow responsibility.
- [ ] Input schema is explicit and strict.
- [ ] Arguments are validated in Java.
- [ ] Identity comes from trusted authentication.
- [ ] Authorization is enforced in the domain service.
- [ ] Tenant and resource scope are enforced.
- [ ] Risk and approval requirements are defined.
- [ ] Timeout, rate and execution budgets exist.
- [ ] Result is verified and audited.

### Before releasing RAG
- [ ] Sources are authoritative and current.
- [ ] Chunking preserves meaning.
- [ ] Metadata and source identifiers are stored.
- [ ] Tenant and document ACL filters apply before model context.
- [ ] Deleted/updated source documents refresh the index.
- [ ] Retrieval and answer evaluation sets exist.
- [ ] Citations are checked.
- [ ] Sensitive data is not leaked into logs.

### Before releasing an agent
- [ ] Maximum steps and total deadline are enforced.
- [ ] Tool calls are schema-validated before approval.
- [ ] Approval binds to exact invocation and arguments.
- [ ] Duplicate mutations are prevented.
- [ ] Cancellation and partial failure are handled.
- [ ] State can be recovered or safely terminated.
- [ ] Final result includes evidence and limitations.
- [ ] Adversarial and unauthorized cases are tested.

### CRAFT-specific review checklist
- [ ] Confirm actual supported tool list from the current registry.
- [ ] Confirm provider/model compatibility for tool calling.
- [ ] Confirm schema validation precedes approval.
- [ ] Confirm workspace authorization for every filesystem operation.
- [ ] Confirm command fingerprints and budgets.
- [ ] Confirm deadline and provider timeout interaction.
- [ ] Confirm Windows and POSIX security behavior separately.
- [ ] Test ZIP on a clean machine without system Java.
- [ ] Verify platform packages natively before claiming support.
- [ ] Keep known limitations visible in release notes.
