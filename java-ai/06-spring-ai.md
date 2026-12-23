# 6. Spring AI

## 6.1 What is Spring AI?

Spring AI is an application framework for building AI-powered applications with Spring. It offers abstractions for model providers, vector stores, tools, advisors, MCP and observability. It aims to make AI integration feel familiar to Spring developers.

Official starting point: https://docs.spring.io/spring-ai/reference/

## 6.2 Main concepts

| Concept | Simple explanation |
|---|---|
| ChatModel | Low-level interface to a chat model |
| ChatClient | Fluent API for sending prompts and receiving responses |
| Prompt | Messages and options sent to a model |
| Advisor | Reusable component around model calls |
| Tool callback | Java operation a model can request |
| VectorStore | Stores and searches embeddings |
| Chat memory / session | Application-managed conversation context |
| MCP client/server | Connects or exposes tools/resources/prompts using MCP |
| Observability | Metrics and traces for AI operations |

## 6.3 ChatClient flow

```mermaid
sequenceDiagram
  participant S as Spring service
  participant C as ChatClient
  participant A as Advisors
  participant M as Chat model
  S->>C: prompt()
  C->>A: Run advisor chain
  A->>M: Build and send request
  M-->>A: Model response
  A-->>C: Transform / post-process
  C-->>S: Response
```

Example:

```java
@Service
public class AssistantService {
    private final ChatClient chatClient;

    public AssistantService(ChatClient.Builder builder) {
        this.chatClient = builder.build();
    }

    public String ask(String question) {
        return chatClient.prompt()
            .user(question)
            .call()
            .content();
    }
}
```

This is a minimal illustration. Provider configuration and dependencies are defined by the Spring AI version and starter you select.

## 6.4 Advisors

An advisor runs around a model call. It can add conversation history, retrieve documents, validate input/output, log metadata or implement other cross-cutting behavior.

Think of advisors like a chain of servlet filters or interceptors.

```mermaid
flowchart LR
  Request[Prompt request] --> A1[Memory advisor]
  A1 --> A2[RAG advisor]
  A2 --> A3[Guardrail advisor]
  A3 --> Model[Chat model]
  Model --> A3
  A3 --> A2
  A2 --> A1
  A1 --> Response[Response]
```

Order matters. Review the actual advisor chain, especially where security filters, retrieval and tool execution occur.

## 6.5 Tools

A tool exposes a Java method to a model. The model can request a tool call; Spring AI and your application coordinate the call.

Illustrative example:

```java
@Component
public class OrderTools {
    private final OrderQueryService orders;

    public OrderTools(OrderQueryService orders) {
        this.orders = orders;
    }

    @Tool(description = "Find an order visible to the current user")
    public OrderSummary findOrder(String orderNumber) {
        return orders.findVisibleToCurrentUser(orderNumber);
    }
}
```

Expose only safe, narrow operations. The service must derive the current user from trusted security context. Do not accept `role`, `tenantId` or `userId` from the model as proof of identity.

## 6.6 RAG with Spring AI

Spring AI supports vector stores and advisor-based RAG patterns. A simplified illustration:

```java
String answer = chatClient.prompt()
    .user("What is our customer onboarding policy?")
    .advisors(QuestionAnswerAdvisor.builder(vectorStore).build())
    .call()
    .content();
```

For a real enterprise system, add metadata filters, source references, tenant separation, permission checks and evaluation. Confirm the exact API for your selected Spring AI release.

## 6.7 MCP with Spring AI

Spring AI can consume tools from MCP servers and expose application capabilities through MCP. MCP standardizes communication; it does not automatically guarantee that the connected server's tools are safe or authorized for a particular employee.

Validate server identity, transport, authentication, tool descriptions, schemas, arguments and returned content.

## 6.8 Observability

Spring AI integrates with Micrometer observations. Model calls and related operations can be measured and traced. Be careful: prompts, completions and tool arguments may contain personal or confidential information. Redact or disable sensitive payload capture where needed.

## 6.9 When Spring AI is a good fit

- The application is already Spring Boot-based.
- You want Spring-style configuration and dependency injection.
- You need model, vector store, tool and MCP integrations.
- You want Micrometer-based observability.
- You want to integrate AI into existing Spring services.

## 6.10 Exercises

1. Build a minimal ChatClient endpoint.
2. Add a tool that performs a read-only database query.
3. Add a RAG advisor and source attribution.
4. Add a custom advisor that records timing without logging private prompt content.
5. Write an integration test that proves a tool cannot access another user's records.
