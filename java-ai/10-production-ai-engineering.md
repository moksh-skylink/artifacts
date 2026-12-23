# 10. Production AI Engineering

## 10.1 AI systems need ordinary software quality

An AI feature still needs:
- Correctness
- Security
- Availability
- Performance
- Scalability
- Maintainability
- Observability
- Data governance
- Disaster recovery

AI adds probabilistic behavior, provider dependency, prompt changes and tool-use risks. It does not remove normal engineering responsibilities.

## 10.2 Testing strategy

Use multiple test layers:

| Test type | What it checks |
|---|---|
| Unit test | Java validation, policies, state transitions |
| Contract test | Provider/tool schema compatibility |
| Integration test | Database, vector store, external API |
| Model behavior test | Output quality on representative prompts |
| Tool safety test | Invalid or unauthorized calls are rejected |
| RAG evaluation | Retrieval and grounded answer quality |
| Adversarial test | Prompt injection and malformed content |
| End-to-end test | Full user task and verification |
| Regression evaluation | Behavior after prompt/model/framework change |

Mock the model for deterministic unit tests. Use a smaller curated model evaluation set for integration and behavior tests. Do not make every unit test depend on a paid or remote LLM.

## 10.3 Evaluation metrics

Measure task-specific quality rather than only asking "does the answer look good?"

Possible measures:
- Intent classification accuracy
- Tool selection accuracy
- Tool argument validity
- Task completion rate
- Unauthorized action rejection rate
- Groundedness and citation correctness
- Human approval rate
- Recovery rate after tool failure
- Latency and token consumption
- Cost per completed task

A useful evaluation record contains input, expected outcome, model/provider/version, prompt version, tool trace, final outcome and human assessment.

## 10.4 Observability

```mermaid
flowchart TD
  Request[Agent request] --> Trace[Trace / correlation ID]
  Trace --> Plan[Planning span]
  Plan --> Model[Model call span]
  Plan --> Tool[Tool execution span]
  Tool --> Verify[Verification span]
  Verify --> Result[Outcome]
  Trace --> Metrics[Latency, tokens, cost, errors]
  Trace --> Audit[Security audit events]
```

Capture:
- Request and invocation IDs
- Model/provider and version
- Prompt version (not necessarily prompt content)
- Tool names and validated argument summaries
- Latency, token usage and retries
- Approval events
- Verification evidence
- Final status and failure reason

Do not log secrets, access tokens or sensitive data unnecessarily. Apply retention and access controls to traces.

## 10.5 Reliability patterns

- Timeouts at every network boundary
- Bounded retries with backoff and jitter
- Circuit breakers for failing providers
- Rate limits and concurrency limits
- Bulkheads between provider and tool execution
- Cancellation propagation
- Idempotency for mutations
- Durable state for resumable jobs
- Dead-letter/recovery paths for async workflows
- Fallback models only when behavior remains safe and evaluated

A retry can duplicate an operation if the first request succeeded but the response was lost. Use idempotency keys or query the resulting state before retrying.

## 10.6 Security checklist

- Treat prompts and model outputs as untrusted.
- Validate structured output against schemas and business rules.
- Apply authorization in domain services and target systems.
- Enforce tenant filters in retrieval and database queries.
- Minimize tools and permissions.
- Require approval for sensitive or irreversible actions.
- Bind approval to exact arguments and invocation.
- Protect secrets and provider keys.
- Restrict filesystem, network and command execution.
- Defend against prompt injection and excessive agency.
- Audit who initiated and who executed each operation.
- Review MCP servers and third-party tools as supply-chain dependencies.

## 10.7 Data governance

Decide:
- What data can be sent to a model provider?
- Which provider regions and retention terms apply?
- What may be stored in chat history?
- How are embeddings deleted when source data is deleted?
- How are tenant boundaries represented?
- Can sensitive data appear in logs or evaluation sets?
- Who can access prompts, traces and stored memory?

## 10.8 Cost and performance

Track cost by task, not only by user. A multi-step agent may make several model calls and tool calls for one request.

Optimize by:
- Using smaller models for classification and simple extraction.
- Keeping tool descriptions concise.
- Retrieving only relevant context.
- Caching safe, stable results.
- Avoiding repeated planning when state has not changed.
- Setting maximum steps, token budgets and timeouts.
- Measuring before optimizing.

## 10.9 Deployment options

- Hosted model API
- Private cloud model endpoint
- Local model server (e.g. Ollama)
- On-premises inference
- Hybrid: private data retrieval and tools with selected hosted model calls

The right deployment depends on data sensitivity, quality, latency, cost, compliance and available operations skills.

## 10.10 Exercises

1. Create a 30-case evaluation set for a support assistant.
2. Add a trace ID through planning, model and tool calls.
3. Simulate provider timeout and circuit breaker behavior.
4. Test that an approval cannot be reused with modified arguments.
5. Write a data-retention policy for prompts, conversation history and vector embeddings.
