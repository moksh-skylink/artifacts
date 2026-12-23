# 11. CRAFT — Practical Java AI Implementation Case Study

## 11.1 What is CRAFT?

**CRAFT** stands for **Coding and Reasoning Agent for Technical Tasks**.

Tagline: **Think. Engineer. Execute.**

CRAFT is a Java-based coding agent designed to work inside an authorized local project workspace. A developer describes a task; CRAFT can inspect the project, plan work, use supported tools, request approval for protected operations, execute actions and report results.

This case study examines how CRAFT applies Java AI and agentic engineering principles in a controlled-autonomy CLI architecture.

## 11.2 Product vision and user journey

```mermaid
flowchart TD
  User[Developer] --> CLI[CRAFT CLI]
  CLI --> Workspace[Select / authorize workspace]
  Workspace --> Request[Describe task]
  Request --> Planner[Agent planner]
  Planner --> Runtime[Agent runtime]
  Runtime --> Tools[Tool registry]
  Tools --> FS[Filesystem tools]
  Tools --> Inspect[Project inspection]
  Tools --> Cmd[Approved command tools]
  Runtime --> Approval[Approval gate]
  Approval --> Execute[Execute authorized action]
  Execute --> Verify[Tests / evidence / verification]
  Verify --> Report[Result to developer]
```

The intended user experience is terminal-first: extract the package, run the launcher, choose a workspace, provide a task and review approvals/results. The packaged Windows build includes a bundled Java runtime so a separate system JDK is not required for that distribution.

## 11.3 Technology profile

| Area | CRAFT implementation |
|---|---|
| Language | Java 25 (bundled via `jlink` for portable CLI) |
| Application framework | Spring Boot 4.2.0 |
| Build | Gradle Kotlin DSL 9.9.4 |
| AI framework | LangChain4j 1.25.0 |
| Providers & default models | `OLLAMA` (`llama3.2`, `qwen2.5-coder`), `GEMINI` (`gemini-2.5-flash`, `gemini-2.5-pro`), `OPENAI` (`gpt-4o-mini`, `gpt-4o`, `gpt-4.1-mini`, `gpt-4.1`) |
| Development database | PostgreSQL |
| CLI persistence (`CRAFT_HOME`) | Embedded H2 (`data/craft-db.mv.db`), `config.properties`, `logs/craft.log` |
| Migrations | Flyway |
| Testing | JUnit, Mockito, JaCoCo |
| Quality | Spotless, SpotBugs |
| Packaging | `jlink` runtime and portable Windows x64 ZIP distribution |
| Runtime interface | Interactive & one-shot CLI (`--objective`); REST API (`/craft/api/v1/agent/execute`) |
| Base package | `dev.moksh.javaai` |

Check the repository's version catalog and build files for exact dependency versions as they evolve.

## 11.4 Why Java and LangChain4j?

Java provides the application boundary: workspace authorization, typed tools, approval state, execution control, persistence, packaging and tests.

LangChain4j provides LLM integration building blocks and provider abstraction. It helps connect models to Java code and agent tools without making every provider a separate application implementation.

Spring Boot supplies dependency injection, configuration, lifecycle, persistence, and application infrastructure. Spring AI is an important companion framework to learn and compare, while CRAFT uses LangChain4j as its primary AI integration framework.

## 11.5 Provider abstraction

CRAFT supports a provider-independent model selection approach across `OLLAMA` (local default), `GEMINI`, and `OPENAI`, configurable via `/provider`, `/model`, `/config`, or CLI flags (`--provider`, `--model`).

Concept:

```mermaid
flowchart TD
  Runtime[Agent runtime] --> Port[Provider-independent model port]
  Port --> OpenAI[OpenAI adapter]
  Port --> Ollama[Ollama adapter]
  Port --> Gemini[Gemini adapter]
```

Learning mapping:
- Model abstraction reduces provider coupling.
- Configuration selects provider/model.
- Provider capability differences still need testing.
- Local and hosted models can have different tool-call quality, timeouts and context limits.

## 11.6 Agent planning and execution

CRAFT's execution architecture separates planning from enforcement:
- An agent planner producing a structured `AgentPlan`.
- LLM-backed planning with a deterministic fallback plan.
- A bounded execution runtime (`--max-steps`, default `10`; `--timeout`, default `120s`; tunable via `/limits`) with circuit-breaker protection.
- Durable approval and resume behavior (`/resume <executionId>`) for executions paused in `AWAITING_APPROVAL`.

The planner proposes what to do. The runtime remains the trusted coordinator. This is a key design lesson: do not allow a model to bypass the application's execution boundary.

## 11.7 Tool architecture

CRAFT exposes a controlled tool registry:
- Filesystem listing, search, read, `create_file`, `write_file`, `append_file`, and `edit_file` (file deletion is intentionally unsupported).
- Project inspection and code-oriented tools.
- Approved command execution (`run_command`).

The tool registry provides a controlled set of capabilities. Tool schemas must be validated before an approval is requested or an operation is executed. The model's tool arguments are untrusted input.

### Example: safe tool pipeline

```mermaid
flowchart TD
  Call[Model tool request] --> Parse[Parse arguments]
  Parse --> Schema[Validate tool schema]
  Schema --> Scope[Validate workspace / target]
  Scope --> Auth[Authorize operation]
  Auth --> Approval{Approval required?}
  Approval -- Yes --> Grant[Check exact approval grant]
  Approval -- No --> Run[Execute]
  Grant --> Run
  Run --> Verify[Verify result]
  Verify --> Audit[Audit and report]
```

## 11.8 Approval model

CRAFT enforces human-in-the-loop approvals for mutating file operations and non-verification `run_command` calls. When triggered, execution pauses in `AWAITING_APPROVAL` and prompts the operator (`y` approve once, `n` deny, `a` approve batch, `q` leave pending and resume later via `/resume <executionId>`). Grants are time-limited, single-use, and bound to an invocation, tool, target path, and command fingerprint/budget.

Why these details matter:
- **Single-use:** prevents replaying a grant.
- **Expiry:** reduces the lifetime of an approval.
- **Binding:** approval applies only to the specific action.
- **Fingerprint:** detects changed command arguments.
- **Budget:** limits the amount of approved execution.
- **Revalidation:** permissions and target state must be checked again before execution.

An approval is not a general permission. If the target or arguments change, obtain a new approval.

## 11.9 Filesystem security

CRAFT enforces strict workspace confinement (`--workspace` / `/workspace`) and secure traversal strategies:
- POSIX `SecureDirectoryStream` support where available.
- A Windows path-based implementation where `SecureDirectoryStream` is unavailable.
- Documented residual TOCTOU (time-of-check to time-of-use) awareness for path-based Windows operations.
- Owner-only permissions on `CRAFT_HOME/config.properties` and Windows ACL hardening for the portable CLI distribution.

**TOCTOU** means time-of-check to time-of-use: a path can change between validation and the actual operation. Path-based checks reduce risk but do not provide the same guarantees as operations anchored to a secure directory handle. This limitation should remain visible in security documentation.

## 11.10 CLI packaging

The portable Windows x64 ZIP distribution (`craft-0.0.1-SNAPSHOT-windows-x64.zip`) bundles:
- `bin\craft.bat` launcher script and application JAR.
- A `jlink`-generated Java 25 runtime (no separate system JDK or PostgreSQL required).
- Embedded H2 storage, configuration, and logs under `CRAFT_HOME` (default `%USERPROFILE%\.craft` on Windows, `~/.craft` on Linux/macOS).

Note: Provider clients read API keys at startup, so saving a new `OPENAI` or `GEMINI` key via `/config` requires `/exit` and relaunching. Target distributions for other operating systems should be validated on each native OS before release.

## 11.11 Engineering trade-offs, boundaries & lessons learned

Key architectural boundaries and operational findings from CRAFT development and testing:
- **Explicit capability boundaries:** `delete_file` is intentionally omitted; unsupported operations must be rejected cleanly rather than approximated via `edit_file`.
- **Schema validation before approval:** Tool arguments are validated against schemas before requesting human approval so malformed calls never reach the approval gate.
- **Coordinated timeout budgets:** Local models (e.g., Ollama) can experience slower inference and retries; `/limits` and `--timeout` allow raising budgets (e.g., `--timeout 300`) when running local models.
- **Persistence & startup lifecycle:** Embedded H2 (`craft-db.mv.db`) and Flyway migrations require aligned driver/migration versions, and startup-bound credentials must be documented clearly for CLI users.
- **Platform-specific security:** Path-based TOCTOU trade-offs on Windows require defense-in-depth (workspace confinement, ACL hardening, and single-use approvals).

## 11.12 Mapping AI concepts to CRAFT

| Learning concept | CRAFT connection |
|---|---|
| LLM integration | Provider abstraction and model selection |
| Prompt engineering | Planner and agent instructions |
| Structured output | Agent plan and tool schemas |
| Tool calling | Filesystem, inspection and command tools |
| Agent loop | Planner + runtime + tool execution |
| Human-in-the-loop | Mutation and command approvals |
| Memory / persistence | Embedded H2 (`CRAFT_HOME/data/craft-db.mv.db`) for execution history, approvals, and project context; `/new` resets session context |
| Security guardrails | Workspace authorization, validation and approval |
| Verification | Tool evidence, tests and execution result |
| Observability | CLI logs and application telemetry |
| Packaging | Bundled runtime and platform distribution |

## 11.13 What CRAFT teaches about AI engineering

1. The LLM should propose actions; Java decides what is allowed.
2. Tool schemas are security boundaries, not merely documentation.
3. Approval must bind to exact action details.
4. Provider abstraction does not remove model behavior differences.
5. Agent execution needs deadlines, step budgets and cancellation.
6. A successful tool response is not the same as verified task completion.
7. A portable package needs OS-specific security and runtime testing.
8. AI product quality requires repeatable task evaluations, not only a few successful demos.

## 11.14 Roadmap & enterprise extension patterns

Beyond local CLI coding tasks, CRAFT's architecture illustrates how bounded agency can extend to organization-aware enterprise workflows (such as CRM, HR, and finance systems) governed by the logged-in user's permissions:
- Organization knowledge and policy context layers.
- Domain-bounded agents for CRM, HR, finance, and engineering.
- User-delegated identity and resource-level authorization.
- Cross-system workflows with idempotency and compensation.
- Audit intelligence and approval orchestration.

These extension patterns build on the same core boundary: the model proposes actions, while deterministic Java services enforce authorization, approvals, and verification.

## 11.15 CRAFT case-study exercises

1. Draw CRAFT's request-to-verification flow.
2. Explain why planner output is not trusted authorization.
3. Design a `delete_file` tool safely, including path validation, approval and verification—do not assume it exists today.
4. Design a timeout budget across model calls, tools and total invocation.
5. Write an evaluation set for 20 coding tasks across read-only, file mutation and command execution.
6. Explain the Windows TOCTOU limitation and propose defense-in-depth controls.
7. Map a future CRM operation to identity, bounded context, tool, approval and audit requirements.
