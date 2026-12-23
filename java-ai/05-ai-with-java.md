# 5. AI with Java

## 5.1 What does "AI with Java" mean?

It means using Java to build applications that use AI models. Java can call cloud model APIs, run local models through compatible runtimes, process embeddings, implement RAG, expose tools, orchestrate agents and enforce business rules.

You do not need to train a large language model to build useful AI products.

## 5.2 Java AI application layers

```mermaid
flowchart TD
  UI[CLI / Web / REST] --> App[Application service]
  App --> Orchestrator[AI orchestration layer]
  Orchestrator --> Model[Model abstraction]
  Orchestrator --> Retrieval[RAG / knowledge]
  Orchestrator --> Tools[Tool registry]
  Tools --> Domain[Domain services]
  Domain --> DB[(Databases)]
  Domain --> APIs[External APIs]
  App --> Security[Identity / authorization / approvals]
  App --> Obs[Audit / metrics / traces]
```

Recommended separation:
- **Controller / interface:** receives user requests.
- **Application service:** coordinates the use case.
- **AI adapter:** communicates with the model framework/provider.
- **Domain service:** applies deterministic business rules.
- **Tool adapter:** exposes narrowly scoped operations to the model.
- **Security layer:** identity, permission checks and approval.
- **Persistence:** sessions, tasks, audit and knowledge metadata.
- **Observability:** traces, metrics and logs.

## 5.3 Provider abstraction

Avoid spreading provider-specific SDK calls throughout business code.

```java
public interface TextGenerationPort {
    String generate(String systemInstruction, String userInput);
}
```

Implement adapters for hosted and local providers. Keep provider configuration separate from domain behavior.

Abstraction is useful, but do not pretend all providers support identical features. Tool calling, structured output, multimodal inputs, streaming and context limits can differ. Use capability checks and integration tests.

## 5.4 Model categories

- Chat/generation models
- Embedding models
- Reranking models
- Image/audio/video models
- Moderation/classification models
- Local inference runtimes

A provider can offer several model types. The model used for text generation may not be the best embedding model.

## 5.5 Hosted versus local inference

| Hosted model | Local model |
|---|---|
| Provider manages inference infrastructure | You manage hardware/runtime |
| Often easy to scale | Capacity depends on local hardware |
| Network and provider dependency | Can work in restricted networks |
| Data leaves your environment unless provider arrangement says otherwise | Data can remain local, depending on setup |
| Usage-based pricing common | Hardware, energy and maintenance costs |

Local does not automatically mean secure. Protect model endpoints, logs, files, caches and access to the host.

## 5.6 Java integration choices

- **Spring AI:** Spring-oriented abstractions for models, vector stores, tools, advisors, MCP and observability.
- **LangChain4j:** Java-first library with low-level components, AI Services, tools, memory, RAG, guardrails and agent patterns.
- **Direct provider SDK / HTTP:** maximum control, more integration work and provider coupling.
- **Other runtimes:** ONNX Runtime, DJL and local inference services for specific ML workloads.

Choose based on your application, team and required capabilities. Avoid adding multiple orchestration frameworks without a clear reason.

## 5.7 Basic application service pattern

```java
@Service
public class PolicyAnswerService {
    private final KnowledgeRetriever retriever;
    private final LanguageModelGateway model;

    public PolicyAnswerService(
            KnowledgeRetriever retriever,
            LanguageModelGateway model) {
        this.retriever = retriever;
        this.model = model;
    }

    public PolicyAnswer answer(
            AuthenticatedUser user, String question) {
        var evidence = retriever.searchAuthorized(user, question);
        return model.answer(question, evidence);
    }
}
```

The important part is `searchAuthorized(user, question)`. Authorization is enforced by trusted Java code, not requested from the LLM.

## 5.8 Where Java is especially valuable

Java is strong for:
- Enterprise integrations and mature service ecosystems
- Transactional business operations
- Spring Security and identity integration
- Typed DTOs and schema validation
- Background jobs and workflow orchestration
- Existing Java enterprise codebases
- Testing, observability and deployment practices

## 5.9 Exercises

1. Design a `LanguageModelGateway` interface with two provider adapters.
2. Add a timeout and retry policy. Explain why retrying a mutation can be dangerous.
3. Build a read-only policy Q&A endpoint.
4. Add a server-side user context and test tenant isolation.
