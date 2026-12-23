# 7. LangChain4j

## 7.1 What is LangChain4j?

LangChain4j is an open-source Java library for building LLM-powered applications and agents. It provides common abstractions for model providers, embeddings, vector stores, AI Services, tools, memory, RAG, guardrails and agent workflows.

Official documentation: https://docs.langchain4j.dev/

## 7.2 Low-level and high-level APIs

LangChain4j offers layers of abstraction:

```mermaid
flowchart TD
  Agent[Agent / workflow]
  AI[AI Services]
  Low[ChatModel, messages, memory, tools]
  Provider[Provider integration]
  Agent --> AI
  AI --> Low
  Low --> Provider
```

- **Low-level components:** more control over model calls, messages and execution.
- **AI Services:** define a Java interface; LangChain4j creates an implementation that coordinates model calls and optional memory, tools or RAG.
- **Agent/workflow patterns:** coordinate multiple steps or agents.

Start at the highest level that gives enough control. Drop lower when the use case requires it.

## 7.3 AI Services

Illustrative interface:

```java
interface SupportAssistant {
    String answer(String question);
}
```

Build the service with a chat model:

```java
SupportAssistant assistant = AiServices.builder(SupportAssistant.class)
    .chatModel(chatModel)
    .build();

String answer = assistant.answer("How do I reset my password?");
```

This hides repeated request/response plumbing. Add memory, tools, retrieval and guardrails as needed.

## 7.4 Tools

A tool is a Java method the model can request.

```java
public class CustomerTools {
    private final CustomerService customerService;

    public CustomerTools(CustomerService customerService) {
        this.customerService = customerService;
    }

    @Tool("Find a customer that the current user is allowed to view")
    public CustomerSummary findCustomer(String customerCode) {
        return customerService.findVisibleToCurrentUser(customerCode);
    }
}
```

The annotation and builder APIs should be checked against the chosen LangChain4j release. Keep authorization in `CustomerService`, not in the prompt.

## 7.5 Chat memory

Chat memory is not necessarily the same as a full transcript.

- **History:** the complete record of what happened.
- **Memory:** the selected information passed to the model to support the next turn.

Memory implementations can evict old messages, limit by token count, persist messages or summarize context. Use a stable conversation identifier and enforce ownership checks so one user cannot load another user's memory.

## 7.6 RAG

LangChain4j supports document ingestion, splitting, embeddings, embedding stores, content retrieval and advanced retrieval customization. Start with a simple pipeline, then add query transformation, routing or reranking only when evaluation shows a need.

## 7.7 Agent patterns

LangChain4j documentation describes workflow patterns such as sequence, loop, parallel and conditional steps, as well as supervisor agents and human-in-the-loop patterns. Prefer deterministic workflows when the steps are known; use a supervisor when dynamic routing adds real value.

## 7.8 Spring Boot integration

LangChain4j can be used with Spring Boot integrations. Keep model configuration, AI Service creation and business services separate. Avoid creating a framework abstraction that obscures critical execution and security decisions.

## 7.9 Spring AI versus LangChain4j

| Dimension | Spring AI | LangChain4j |
|---|---|---|
| Primary feel | Spring ecosystem integration | Java-first LLM library |
| Main interaction style | ChatClient, advisors, model APIs | Low-level APIs and AI Services |
| Cross-cutting model behavior | Advisors | AI Service components, interceptors/guardrails depending on feature |
| Tools | Tool callbacks / Java methods | `@Tool` methods |
| RAG | VectorStore and advisor patterns | Easy/custom/advanced RAG |
| MCP | Client and server integration | MCP client/server support |
| Agent approach | ChatClient tool loop and agent integrations | Workflow and supervisor patterns |
| Observability | Micrometer/Spring observations | Listeners and Micrometer integrations |
| Best reason to choose | Deep Spring Boot alignment | Java-centric AI abstractions and agent building blocks |

This is a conceptual comparison, not a universal winner. Features and API maturity change between releases. Build a small proof of concept with your real provider and task before selecting.

## 7.10 Exercises

1. Build the same question-answer endpoint with Spring AI and LangChain4j.
2. Add a tool to each implementation and compare validation behavior.
3. Add conversation memory and test isolation between two users.
4. Implement one fixed three-step workflow without a supervisor agent.
