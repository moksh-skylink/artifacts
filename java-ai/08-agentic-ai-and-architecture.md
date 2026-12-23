# 8. Agentic AI and Agent Architecture

## 8.1 What is an AI agent?

An AI agent is a software system that uses a model to interpret a goal, decide on steps and interact with tools or environments. The exact definition varies across the industry. A chatbot that only answers questions is not necessarily an agent.

A practical agent has:
- Goal/request
- Context
- Model-based decision or planning
- Tools
- Execution state
- Guardrails and authorization
- Observation of results
- Completion criteria and verification

## 8.2 Chatbot, workflow and agent

| System | Who decides the next step? | Example |
|---|---|---|
| Chatbot | User | Ask a question, receive answer |
| Deterministic workflow | Application code | Always validate, then save, then notify |
| Agent | Model within application constraints | Choose which authorized diagnostic tool to call next |
| Hybrid | Code and model share decisions | Code enforces process; model interprets intent and selects among allowed steps |

Do not use an agent when a simple deterministic function is enough.

## 8.3 Basic agent loop

```mermaid
flowchart TD
  Start[User task] --> Context[Load authorized context]
  Context --> Plan[Plan / decide]
  Plan --> Validate[Validate proposed action]
  Validate --> Allowed{Allowed?}
  Allowed -- No --> Explain[Reject or ask for clarification]
  Allowed -- Yes --> Approval{Approval required?}
  Approval -- Yes --> Wait[Wait for human approval]
  Wait --> Approved{Approved?}
  Approved -- No --> Explain
  Approved -- Yes --> Execute[Execute tool]
  Approval -- No --> Execute
  Execute --> Observe[Observe result]
  Observe --> Verify[Verify outcome]
  Verify --> Done{Goal satisfied?}
  Done -- No --> Plan
  Done -- Yes --> Report[Report evidence and outcome]
```

The model proposes. The Java application validates and controls execution.

## 8.4 Planning

A plan can contain:
- Goal
- Ordered steps
- Required tools
- Expected evidence
- Risk classification
- Approval requirements
- Stop conditions

Do not treat a plan as authorization. Revalidate every action at execution time because state and permissions can change.

## 8.5 Tool registry

A tool registry should describe allowed capabilities with:
- Stable tool name and version
- Clear purpose
- Typed input schema
- Output schema
- Read/write classification
- Required permissions
- Risk level
- Timeout and resource budget
- Audit metadata

Never expose unrestricted shell, SQL or filesystem access simply because a model asks for it.

## 8.6 State machine

Long-running agents need explicit state. Example:

```mermaid
stateDiagram-v2
  [*] --> RECEIVED
  RECEIVED --> PLANNING
  PLANNING --> AWAITING_APPROVAL
  PLANNING --> EXECUTING: no approval required
  AWAITING_APPROVAL --> EXECUTING: approved
  AWAITING_APPROVAL --> REJECTED: denied / expired
  EXECUTING --> VERIFYING
  VERIFYING --> COMPLETED: verified
  VERIFYING --> PLANNING: retry / next step
  VERIFYING --> FAILED: unrecoverable
  COMPLETED --> [*]
  FAILED --> [*]
  REJECTED --> [*]
```

Persist state for resumable work. Make transitions explicit and test invalid transitions.

## 8.7 Human-in-the-loop

Require human approval for high-impact or irreversible actions. An approval should bind to:
- User and tenant
- Agent invocation
- Exact tool and validated arguments
- Target resource
- Risk and expected effect
- Expiry time
- Single-use nonce or grant
- Policy version

If arguments change after approval, require a new approval. Do not approve a vague category such as "allow all file writes".

## 8.8 Verification

A tool returning success does not prove the goal was achieved. Verification should use independent evidence:
- Read the file back after writing.
- Query the record after an update.
- Run the relevant tests.
- Confirm a workflow status from the target system.
- Compare expected and actual changes.

The agent should report what was attempted, what succeeded, what failed and what evidence was collected.

## 8.9 Autonomy levels

| Level | Behavior | Example |
|---|---|---|
| 0 | Answer only | Explain code |
| 1 | Recommend | Suggest a change |
| 2 | Prepare | Generate a patch for review |
| 3 | Execute with approval | Apply approved patch |
| 4 | Execute bounded low-risk tasks | Run allowed read-only checks |
| 5 | Broad autonomy | High risk; rarely appropriate without strict controls |

Autonomy should be task-specific and policy-controlled, not a single global switch.

## 8.10 Multi-agent systems

A supervisor may delegate work to specialist agents. This can improve separation of concerns, but adds communication, context, failure and security complexity.

```mermaid
flowchart TD
  User[User] --> Supervisor[Supervisor]
  Supervisor --> CRM[CRM specialist]
  Supervisor --> HR[HR specialist]
  Supervisor --> Eng[Engineering specialist]
  CRM --> Supervisor
  HR --> Supervisor
  Eng --> Supervisor
  Supervisor --> Result[Verified consolidated result]
```

Each specialist needs its own bounded tools and permissions. A sub-agent must not inherit more authority than the initiating user or bypass central governance.

## 8.11 Agent failure patterns

- Infinite tool loops
- Repeated retries without new evidence
- Tool arguments that do not match schema
- Planning unsupported operations
- Treating tool output as instructions
- Acting on stale context
- Approval mismatch
- Partial success reported as total success
- Model timeout after an operation already succeeded
- Duplicate mutations after retry

Use step budgets, timeouts, idempotency keys, cancellation, state persistence and explicit failure handling.

## 8.12 Exercises

1. Build a read-only agent with two tools and a maximum of five steps.
2. Add a state machine and reject invalid transitions.
3. Add a single-use approval tied to exact arguments.
4. Simulate a timeout after a mutation and design duplicate-prevention behavior.
5. Write a verifier that checks actual state rather than trusting the model's summary.
