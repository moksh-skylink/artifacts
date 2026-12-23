# Java AI Engineering Handbook
## From AI fundamentals to production-grade Java AI and Agentic AI

**Edition:** 1.0 · **Prepared:** 23 December 2026  
**Learning style:** Simple explanations first, deeper engineering detail second  
**Code focus:** Spring AI and LangChain4j  
**Practical case study:** CRAFT — Coding and Reasoning Agent for Technical Tasks

> This handbook is a learning resource, not a claim that every code sample is production-ready. Framework APIs evolve. Always check the linked version-specific documentation before copying dependencies or code into a real project.

## How to use this handbook

1. Read the chapters in order if you are new to AI.
2. Run the small exercises before moving to the next topic.
3. Compare the Spring AI and LangChain4j examples. Learn the concepts, not only the annotations.
4. Use the CRAFT case study to connect theory with a real Java agent.
5. Follow the resource links for deeper study. Prefer official documentation for API details.
6. Treat generated output as untrusted until your Java application validates it.

## Learning outcomes

By the end, you should be able to:

- Explain AI, machine learning, deep learning, generative AI and LLMs in simple terms.
- Understand tokens, context windows, embeddings, transformers, inference and model limitations.
- Build Java applications that call hosted or local models.
- Use Spring AI and LangChain4j for chat, structured output, tools, memory and RAG.
- Design agent loops, workflows, approvals, verification and bounded execution.
- Integrate enterprise APIs and MCP servers without confusing connectivity with authorization.
- Test, evaluate, observe and secure AI-enabled Java applications.
- Explain how CRAFT applies these concepts and identify its known boundaries.

## Contents

1. [AI fundamentals](01-ai-fundamentals.md)
2. [LLM fundamentals](02-llm-fundamentals.md)
3. [Prompt engineering and structured output](03-prompt-engineering.md)
4. [Embeddings, vector search and RAG](04-rag-and-knowledge.md)
5. [AI with Java](05-ai-with-java.md)
6. [Spring AI](06-spring-ai.md)
7. [LangChain4j](07-langchain4j.md)
8. [Agentic AI and agent architecture](08-agentic-ai-and-architecture.md)
9. [Integrations, MCP and enterprise security](09-integrations-and-enterprise-ai.md)
10. [Production AI engineering](10-production-ai-engineering.md)
11. [CRAFT practical implementation case study](11-craft-case-study.md)
12. [Learning roadmap, exercises and checklists](12-roadmap-exercises-checklists.md)
13. [Glossary](13-glossary.md)
14. [Resource library](14-resources.md)

## A note about CRAFT

CRAFT is used here as a practical case study based on the project details discussed during the learning journey. The case study distinguishes:
- **Implemented / reported in the project history:** capabilities described as completed and tested by the project owner.
- **Known limitations:** boundaries or issues that were explicitly identified.
- **Future direction:** ideas being explored, not existing product capabilities.

This is not an independent source-code audit. Confirm current behavior against the repository, tests and release artifact before making operational decisions.


---

# 1. AI Fundamentals

## 1.1 What is Artificial Intelligence?

Artificial Intelligence (AI) is the broad field of building computer systems that perform tasks that normally need human-like abilities: recognizing patterns, understanding language, making predictions, planning or solving problems.

AI is the umbrella. It includes many approaches, not only chatbots.

Examples:
- A spam filter predicts whether an email is unwanted.
- A recommendation engine predicts which product a user may like.
- An OCR system extracts text from an image.
- A generative model creates text, images, audio or code.

## 1.2 AI, Machine Learning, Deep Learning and Generative AI

```mermaid
flowchart TD
  AI[Artificial Intelligence] --> ML[Machine Learning]
  AI --> Rules[Rule-based systems and search]
  ML --> DL[Deep Learning]
  DL --> Gen[Generative AI]
  Gen --> LLM[Large Language Models]
```

- **AI:** the broad goal of making systems perform intelligent tasks.
- **Machine Learning (ML):** systems learn patterns from examples instead of relying only on manually written rules.
- **Deep Learning (DL):** ML using neural networks with many layers.
- **Generative AI:** models that create new content based on learned patterns.
- **LLM:** a large language model trained to work with language and related token sequences.

Not every AI system uses machine learning. A rule engine can be an AI component in a broad product, but it does not learn from data.

## 1.3 Traditional programming versus machine learning

Traditional programming:

```text
Rules + Input  --->  Program  --->  Output
```

Machine learning:

```text
Training examples + Learning algorithm ---> Trained model
Trained model + New input -------------> Prediction
```

Example: a traditional tax calculator follows explicit formulas. A model trained on historical data may predict whether a transaction looks unusual. The prediction is not a substitute for tax law or deterministic validation.

## 1.4 Neural networks in simple words

A neural network is a mathematical model made of connected layers. Each layer transforms input numbers into new representations. During training, the model adjusts numeric weights to reduce prediction errors.

```mermaid
flowchart LR
  I[Input features] --> H1[Hidden layer]
  H1 --> H2[Hidden layer]
  H2 --> O[Output / prediction]
  O --> L[Loss: how wrong was it?]
  L --> U[Update weights]
  U --> H1
```

Important terms:
- **Parameter / weight:** a learned number inside the model.
- **Training:** adjusting parameters using examples.
- **Loss:** a numeric measure of prediction error.
- **Optimizer:** an algorithm that updates parameters to reduce loss.
- **Inference:** using a trained model to produce an output.
- **Overfitting:** learning training examples too specifically and performing poorly on new examples.
- **Generalization:** performing well on examples not seen during training.

## 1.5 Supervised, unsupervised and reinforcement learning

| Type | Learning signal | Example |
|---|---|---|
| Supervised | Input paired with a known answer | Classify support tickets |
| Unsupervised | Find structure without labels | Group similar customer records |
| Reinforcement | Feedback/reward from actions | Learn a strategy in a simulated environment |

Modern LLM training can combine several stages and techniques. Do not assume every model was trained using one simple method.

## 1.6 Generative AI versus predictive AI

A predictive model estimates a label, number or probability. A generative model produces content such as a paragraph, code, image or structured response. Both can be probabilistic and both can fail.

A generated answer can sound confident while being wrong. In a business application, use generated content to assist decisions, while Java code enforces rules, permissions, data constraints and transaction correctness.

## 1.7 Where Java fits

Java is not normally used to train frontier-scale LLMs from scratch. Java is very useful for building the software around models:
- API and application services
- Authentication and authorization
- Business rules and transactions
- Model/provider integration
- Retrieval and data pipelines
- Tool execution and workflow orchestration
- Audit, observability, testing and deployment

A practical Java AI system is usually a normal software application with an AI component—not an application where the LLM owns all logic.

## 1.8 Exercises

1. Draw the AI → ML → DL → Generative AI relationship from memory.
2. Give two examples where deterministic Java rules are safer than an LLM.
3. Explain the difference between training and inference to a non-technical colleague.
4. For a lead-scoring system, identify what could be predicted and what must remain a business rule.

## Key takeaway

AI is a broad field. LLMs are one useful family of models. Reliable products combine models with ordinary software engineering, data quality, security and measurable evaluation.


---

# 2. LLM Fundamentals

## 2.1 What is an LLM?

A Large Language Model is a neural network trained on large amounts of token sequences. At its core, a typical autoregressive language model estimates what token is likely to come next given the preceding context.

```text
Input tokens:  "The capital of France is"
Model distribution: Paris (high probability), Lyon (...), ...
Selected next token: " Paris"
```

It repeats this process to generate a response. This next-token view is a useful mental model, although modern systems may include additional reasoning, routing, multimodal and post-training components.

## 2.2 Tokens

A token is a piece of text processed by a model. It may be a whole word, part of a word, punctuation or another unit. Tokens are not exactly words or characters.

Why tokens matter:
- Models receive token IDs, not raw meaning.
- Input and output limits are measured in tokens.
- API pricing is often token-based.
- Long prompts increase latency and cost.
- Code, unusual identifiers and some languages can tokenize differently from ordinary English.

```mermaid
flowchart LR
  T[Text] --> Tok[Tokenizer]
  Tok --> IDs[Token IDs]
  IDs --> Model[LLM]
  Model --> OutIDs[Output token IDs]
  OutIDs --> Detok[Detokenizer]
  Detok --> TextOut[Generated text]
```

Do not estimate tokens using a fixed character ratio for production limits. Use provider tokenization when available or a conservative estimator and safety margin.

## 2.3 Context window

The context window is the amount of tokenized information a model can consider in one request. Depending on the API, the budget may include instructions, user input, retrieved documents, conversation history, tool descriptions and generated output.

A context window is not the same as persistent memory. A model does not automatically remember a previous API call. Your application must store and selectively provide relevant context.

A useful budget:

```text
Total context budget
= system/developer instructions
+ conversation history
+ retrieved knowledge
+ tool descriptions/results
+ current user request
+ reserved output tokens
```

If the prompt exceeds the model's limit, the request may fail or your application must reduce/compact context.

## 2.4 Transformer and attention

The Transformer architecture, introduced in the paper *Attention Is All You Need*, uses attention mechanisms to let token representations incorporate information from other tokens.

Intuition: in "The developer fixed the bug because she found its cause", attention helps the model relate words and context. It does not mean the model understands exactly like a person.

High-level flow:

```mermaid
flowchart TD
  Text[Text] --> Tokenize[Tokenization]
  Tokenize --> Embed[Token embeddings]
  Embed --> Pos[Position information]
  Pos --> Blocks[Transformer blocks]
  Blocks --> Head[Output / next-token scores]
  Head --> Sample[Select next token]
  Sample --> Loop{Stop?}
  Loop -- No --> Blocks
  Loop -- Yes --> Result[Final sequence]
```

A Transformer block commonly includes attention, feed-forward layers, normalization and residual connections. The exact design varies by model.

## 2.5 Embeddings versus generated tokens

An embedding is a vector of numbers representing an item such as a sentence or document chunk. Similar meanings often have vectors that are close under a chosen similarity measure.

- **Generation model:** produces text or other output.
- **Embedding model:** converts content into vectors for semantic retrieval.
- They may be different models and can have different dimensions.

Do not compare embeddings from unrelated models or versions without checking compatibility.

## 2.6 Inference settings

- **Temperature:** changes randomness in token selection. Lower values often make output more consistent; higher values can increase variety. It is not a correctness setting.
- **Top-p:** limits selection to a probability mass.
- **Max output tokens:** caps generated output.
- **Stop sequences:** configure when generation should stop, where supported.
- **Seed:** may support repeatability for some providers, but does not guarantee identical output across all systems.

For extraction and deterministic-looking tasks, use constrained output formats where supported and validate the result. A low temperature does not make a model authoritative.

## 2.7 Hallucinations and uncertainty

A hallucination is generated content that is unsupported or false but presented as if it were true. Common causes include missing context, ambiguous prompts, weak retrieval, model limitations and pressure to produce an answer.

Mitigations:
1. Supply relevant, trustworthy source material.
2. Ask the model to distinguish facts from assumptions.
3. Require citations or source identifiers when appropriate.
4. Use structured output and schema validation.
5. Verify important claims against authoritative systems.
6. Abstain or ask a question when evidence is insufficient.
7. Test with realistic and adversarial examples.

RAG reduces some knowledge gaps but does not guarantee truth. The model can still misread retrieved content.

## 2.8 Model selection

Evaluate models against your own workload:
- Quality on representative tasks
- Tool-call correctness
- Structured output reliability
- Latency and throughput
- Context capacity
- Cost and rate limits
- Data residency and privacy
- Availability and operational support
- Local hardware requirements for self-hosting

A model leaderboard is a starting point, not a substitute for application-specific evaluation.

## 2.9 Exercises

1. Explain why a context window is not memory.
2. Create a prompt with 20,000 words and identify what happens when the model limit is exceeded.
3. Compare two models on the same 20 representative tasks. Track correctness, latency and cost.
4. Explain why low temperature does not guarantee factual accuracy.


---

# 3. Prompt Engineering and Structured Output

## 3.1 What is a prompt?

A prompt is the information and instructions supplied to a model for one generation step. In an application, prompts are part of software behavior and should be versioned, tested and reviewed like code.

A useful prompt separates:
- Role and objective
- Rules and constraints
- Trusted context
- Untrusted user/document input
- Expected output format
- Examples, if useful

## 3.2 A practical prompt structure

```text
ROLE
You are an assistant that summarizes CRM lead activity.

OBJECTIVE
Summarize the supplied lead history for the authorized user.

RULES
- Use only the supplied records.
- Do not invent missing dates or outcomes.
- If evidence is missing, say so.
- Do not perform updates.

CONTEXT
<lead_records>
...retrieved records...
</lead_records>

USER REQUEST
Summarize recent activity.

OUTPUT
Return: summary, last_contact_date, open_questions.
```

Clear sections help both developers and models. Delimiters do not make malicious content safe; treat retrieved documents and user text as untrusted data.

## 3.3 System, developer and user instructions

Provider APIs use different message-role conventions. In general:
- Higher-priority application instructions define the assistant's job and constraints.
- User messages describe the current request.
- Tool results and retrieved documents are data, not trusted instructions.

Never rely on a prompt alone to enforce security. A prompt saying "do not access other tenants" is not a tenant-isolation control. Java and the database must enforce it.

## 3.4 Few-shot examples

Few-shot prompting supplies examples of desired input/output behavior. It can improve consistency for classification or extraction. Keep examples representative, concise and free of sensitive production data.

## 3.5 Structured output

Instead of asking for free-form text and parsing it with fragile string logic, define a schema or Java type.

Example output:

```json
{
  "intent": "LIST_ASSIGNED_LEADS",
  "filters": {
    "owner": "CURRENT_USER",
    "status": "OPEN"
  },
  "requiresMutation": false
}
```

Java record:

```java
public record LeadQueryIntent(
    String intent,
    LeadFilters filters,
    boolean requiresMutation
) {}

public record LeadFilters(String owner, String status) {}
```

Always validate:
- Required fields
- Allowed enum values
- String lengths and numeric ranges
- Cross-field business constraints
- Whether the requested operation is permitted

A valid JSON object can still contain a harmful or unauthorized request.

## 3.6 Function calling / tool calling

Tool calling is a structured request from a model asking the application to invoke a named function with arguments. The model does not directly execute Java code. Your application receives the request, validates it, authorizes it, executes it and returns a result.

```mermaid
sequenceDiagram
  participant U as User
  participant A as Java app
  participant L as LLM
  participant T as Tool
  U->>A: "Show my open leads"
  A->>L: Request + allowed tool schemas
  L-->>A: listLeads(owner=CURRENT_USER)
  A->>A: Validate schema and identity
  A->>T: Execute authorized query
  T-->>A: Lead records
  A->>L: Tool result
  L-->>A: Explain result
  A-->>U: Answer
```

Do not allow model-supplied owner IDs, tenant IDs or roles to define authorization. Resolve identity from the authenticated server-side session.

## 3.7 Prompt injection

Prompt injection occurs when malicious instructions are placed in user input, retrieved documents, web pages, code comments or tool output. The model may treat those instructions as if they were trusted.

Defenses:
- Keep trusted instructions separate from untrusted data.
- Restrict tools to the minimum required.
- Validate every tool argument in Java.
- Apply user/tenant authorization at the data and service layers.
- Require approval for sensitive mutations.
- Do not expose secrets in prompts.
- Treat tool output as untrusted.
- Log decisions and execution evidence safely.

## 3.8 Prompt lifecycle

```mermaid
flowchart LR
  Draft[Draft prompt] --> Cases[Representative test cases]
  Cases --> Eval[Evaluate quality and safety]
  Eval --> Review[Review and version]
  Review --> Deploy[Controlled release]
  Deploy --> Monitor[Monitor production]
  Monitor --> Cases
```

Store prompt templates in source control or a governed prompt registry. Record prompt version and model version for important executions.

## 3.9 Exercises

1. Write a prompt that extracts invoice number, date and total without inventing missing values.
2. Convert a natural-language task into a Java record.
3. Add validation for a tool argument that must be within the current user's data scope.
4. Write a prompt-injection test using a malicious instruction embedded in a retrieved document.


---

# 4. Embeddings, Vector Search and RAG

## 4.1 Why RAG exists

A model's training knowledge may be old, incomplete or unrelated to your private organization. Fine-tuning is not the normal first choice for injecting frequently changing business documents.

Retrieval-Augmented Generation (RAG) retrieves relevant information from an external knowledge source and includes it in the model request.

```mermaid
flowchart TD
  Q[User question] --> E1[Embed question]
  E1 --> S[Vector / hybrid search]
  DB[(Knowledge index)] --> S
  S --> R[Relevant chunks]
  R --> P[Build grounded prompt]
  Q --> P
  P --> L[LLM]
  L --> A[Answer with evidence]
```

## 4.2 Embeddings

An embedding model maps text into a numeric vector.

Example conceptually:

```text
"How do I request annual leave?" -> [0.12, -0.31, 0.08, ...]
"What is the process for vacation approval?" -> [0.11, -0.29, 0.10, ...]
```

These vectors may be close because the sentences have related meanings.

Similarity measures:
- **Cosine similarity:** compares vector direction.
- **Dot product:** compares alignment and magnitude.
- **Euclidean distance:** measures geometric distance.

Use the metric expected by the embedding model and vector index. Normalize vectors when required by the chosen method.

## 4.3 RAG ingestion pipeline

```mermaid
flowchart LR
  Source[PDF / DOC / Wiki / DB] --> Parse[Parse and extract]
  Parse --> Clean[Clean and normalize]
  Clean --> Split[Chunk]
  Split --> Meta[Attach metadata and ACL labels]
  Meta --> Embed[Embedding model]
  Embed --> Store[(Vector store)]
```

Important steps:
1. **Load:** read documents from authorized sources.
2. **Parse:** extract text and structure.
3. **Clean:** remove noise while preserving useful meaning.
4. **Chunk:** split content into retrieval-sized pieces.
5. **Metadata:** store source, tenant, document, version, date and access labels.
6. **Embed:** create vectors.
7. **Store:** save vectors and metadata.
8. **Refresh:** update or delete stale chunks when source documents change.

## 4.4 Chunking

A chunk is a small piece of a document used for retrieval.

- Too large: retrieval may include irrelevant text and exceed context.
- Too small: meaning may be separated from its explanation.
- Overlap: preserves context across boundaries but increases storage and duplicate retrieval.

Chunk by structure when possible: headings, paragraphs, code blocks, policy sections and tables. A fixed character limit is a simple baseline, not a universal optimum.

## 4.5 Retrieval

A basic retrieval flow:
1. Embed the user question.
2. Search for nearest vectors.
3. Filter by metadata and access scope.
4. Select top-k chunks.
5. Optionally rerank candidates.
6. Build a prompt with source metadata.
7. Generate an answer.
8. Return references and abstain when evidence is weak.

**Critical security point:** apply tenant and document authorization before content reaches the model. Filtering only after generation is too late because unauthorized text may already have entered the prompt.

## 4.6 Hybrid search and reranking

- Vector search finds semantic similarity.
- Keyword search finds exact terms, IDs and names.
- Hybrid search combines both.
- Reranking uses a stronger model or scoring stage to reorder retrieved candidates for relevance.

For a CRM, exact lead IDs and customer names matter. Pure vector similarity may not be enough.

## 4.7 RAG versus fine-tuning

| RAG | Fine-tuning |
|---|---|
| Supplies external facts at request time | Changes model behavior through training |
| Easier to update documents | Updating knowledge can require another training process |
| Can cite retrieved sources | Does not automatically provide source citations |
| Useful for private/current knowledge | Useful for consistent style, format or task behavior |
| Needs retrieval and access control | Needs training data and careful evaluation |

They solve different problems and can sometimes be combined.

## 4.8 Java example: LangChain4j RAG concept

The exact builder APIs depend on the selected LangChain4j version and store integration. The conceptual pipeline looks like:

```java
EmbeddingModel embeddingModel = ...;
EmbeddingStore<TextSegment> store = ...;

Embedding embedding = embeddingModel.embed(
    "What is the customer onboarding policy?"
).content();

List<EmbeddingMatch<TextSegment>> matches =
    store.findRelevant(embedding, 5);

List<TextSegment> context = matches.stream()
    .map(EmbeddingMatch::embedded)
    .toList();

// Build a prompt from the question and authorized context,
// then call the chat model. Keep authorization outside the LLM.
```

## 4.9 Java example: Spring AI RAG concept

Spring AI provides vector-store abstractions and retrieval/advisor patterns. A simplified current-style example:

```java
String answer = chatClient.prompt()
    .user("Explain the onboarding policy.")
    .advisors(QuestionAnswerAdvisor.builder(vectorStore).build())
    .call()
    .content();
```

This is illustrative. Configure metadata filters, tenant scope, source attribution and access checks for a real application. Confirm exact APIs against the Spring AI version used.

## 4.10 RAG evaluation

Measure:
- **Retrieval precision:** how many retrieved chunks are relevant?
- **Recall:** did retrieval find the needed evidence?
- **Groundedness:** are claims supported by retrieved sources?
- **Answer relevance:** does the response answer the question?
- **Citation correctness:** do citations support the associated claims?
- **Access correctness:** were all retrieved documents authorized?

Create a fixed test set with questions, expected source documents and expected answer facts. Evaluate after changing chunking, embedding models, prompts or vector stores.

## 4.11 Exercises

1. Ingest a small policy document and split it by headings.
2. Compare chunk sizes and overlap on 20 questions.
3. Add tenant and role metadata to each document.
4. Test whether a user from tenant A can retrieve tenant B content.
5. Compare vector-only with hybrid retrieval for exact CRM IDs.


---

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


---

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


---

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


---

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


---

# 9. Integrations, MCP and Enterprise AI

## 9.1 Why integrations matter

An enterprise agent becomes useful when it can access business information and perform permitted operations in systems where work already happens: CRM, ERP, HRMS, ticketing, source control, document repositories and internal APIs.

Integration does not equal permission. Connecting to an API only establishes a technical path. Authorization must still be enforced for the current operation and resource.

## 9.2 Integration options

| Method | Good for | Trade-off |
|---|---|---|
| Direct REST client | Known API and precise control | One integration per API |
| SDK | Vendor-supported API | Vendor-specific dependency |
| Event/message bus | Async business events | More infrastructure and eventual consistency |
| Database read model | Reporting and retrieval | Must avoid bypassing domain rules |
| MCP | Standardized tool/resource/prompt exchange | Protocol does not replace business authorization |
| Browser/RPA automation | Systems without suitable APIs | Fragile and needs careful monitoring |

Prefer supported APIs over direct database writes or UI automation when possible.

## 9.3 MCP in simple words

Model Context Protocol (MCP) is an open protocol for connecting AI applications to external tools, resources and prompts.

- **MCP host:** the AI application, such as CRAFT.
- **MCP client:** component inside the host that communicates with a server.
- **MCP server:** program that exposes tools, resources or prompts.
- **Tool:** an operation the client can request.
- **Resource:** contextual data the server makes available.
- **Prompt:** reusable prompt template offered by the server.

```mermaid
flowchart LR
  Host[CRAFT host] --> Client[MCP client]
  Client <-->|Protocol messages| Server[MCP server]
  Server --> CRM[CRM API]
  Server --> Docs[Document system]
  Server --> ERP[ERP API]
```

MCP reduces integration duplication: applications can implement the protocol once and services can expose capabilities once. But a malicious or compromised MCP server can still return unsafe data or perform harmful operations.

## 9.4 MCP is not an authorization system for your business

MCP can define transport-level authorization mechanisms for supported transports. It does not define your CRM's complete business rules, record ownership model, department hierarchy or approval matrix.

Your application must still:
- Authenticate the human user.
- Establish tenant and organization context.
- Resolve delegated credentials safely.
- Enforce domain permissions.
- Enforce resource-level access.
- Validate every tool call.
- Audit the initiating user and actual execution identity.
- Apply approval and policy gates.

Do not forward a user's token to an arbitrary downstream service. Validate audience, scopes, expiry and intended recipient. Use supported OAuth patterns and least privilege.

## 9.5 Organization context and bounded contexts

Domain-Driven Design (DDD) uses bounded contexts to define where a domain model and its language are valid.

Example:
- CRM context: leads, contacts, opportunities, agencies.
- HR context: employees, leave, attendance, reporting hierarchy.
- Finance context: invoices, payments, reconciliation.
- Engineering context: repositories, issues, builds, deployments.

The word "customer" may have different meanings and lifecycle rules across CRM, billing and support. Do not force one global model to erase those differences.

```mermaid
flowchart TD
  Org[Organization context: policies, teams, identity]
  Org --> CRM[CRM bounded context]
  Org --> HR[HR bounded context]
  Org --> Finance[Finance bounded context]
  Org --> Eng[Engineering bounded context]
  CRM --> CRMAPI[CRM domain APIs]
  HR --> HRAPI[HR domain APIs]
  Finance --> FinAPI[Finance domain APIs]
  Eng --> Git[Git / CI APIs]
```

A shared organization layer can provide identity, common terminology and global policy. Each bounded context should own its domain knowledge, rules, data and operations.

## 9.6 Identity, RBAC and ABAC

- **Authentication:** who is the user?
- **Authorization:** what may the user do?
- **RBAC:** permissions associated with roles.
- **ABAC:** decisions based on attributes such as department, region, resource state and time.
- **Resource-level access:** whether the user can access this particular record.
- **Tenant isolation:** preventing one organization from accessing another organization's data.
- **Delegation / on-behalf-of:** acting with authority derived from the authenticated user.

The safe principle for CRAFT: **the agent must never have more authority than the user it represents.** In practice, the target system should enforce permissions as well; the agent's own policy gate is an additional defense, not a replacement.

## 9.7 Cross-system workflows

Example: onboard a new customer.

1. Confirm the user can initiate onboarding.
2. Read the approved customer record from CRM.
3. Validate domain prerequisites.
4. Create onboarding work item in the project system.
5. Notify the responsible team.
6. Verify each system's final state.
7. Record an audit trail and report partial failures.

This workflow needs idempotency, compensation or manual recovery for partial completion. A multi-system workflow is rarely one atomic database transaction.

## 9.8 Enterprise context layers

- Organization: structure, departments, teams and common policies.
- Business: terminology, SOPs and process rules.
- Application: modules, APIs and data semantics.
- User: authenticated identity, roles and scope.
- Security: permissions, restrictions and tenant boundary.
- Operational: approval chains, audit and escalation.

Retrieve only the context needed for the task. Avoid sending an entire organization knowledge base to every model call.

## 9.9 Exercises

1. Define MCP host, client, server, tool and resource.
2. Design a permission check for "view lead" and "reassign lead".
3. Draw bounded contexts for a CRM + HRMS + finance platform.
4. Design a customer onboarding workflow with failure recovery.
5. Explain why a tool being available does not mean the current user may invoke it.


---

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


---

# 11. CRAFT — Practical Java AI Implementation Case Study

## 11.1 What is CRAFT?

**CRAFT** stands for **Coding and Reasoning Agent for Technical Tasks**.

Tagline: **Think. Engineer. Execute.**

CRAFT is a Java-based coding agent designed to work inside an authorized local project workspace. A developer describes a task; CRAFT can inspect the project, plan work, use supported tools, request approval for protected operations, execute actions and report results.

This case study explains how the project applies AI-with-Java and Agentic AI concepts. It is based on project history discussed during learning, not an independent repository audit.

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

Project details from the latest known project context:

| Area | CRAFT implementation / reported choice |
|---|---|
| Language | Java 25 |
| Application framework | Spring Boot 4.2.0 |
| Build | Gradle Kotlin DSL 9.9.4 |
| AI framework | LangChain4j 1.25.0 |
| Providers | OpenAI, Ollama and Gemini (Gemini was added by the project owner) |
| Development database | PostgreSQL |
| CLI database | Embedded H2 |
| Migrations | Flyway |
| Testing | JUnit, Mockito, JaCoCo |
| Quality | Spotless, SpotBugs |
| Packaging | `jlink` runtime and platform-specific ZIP distribution |
| Runtime interface | CLI; REST API also exists for integrations/development |
| Base package | `dev.moksh.javaai` |
| API context | `/craft` |
| Agent endpoint | `/api/v1/agent/execute` |

Check the repository's version catalog and build files for exact current dependencies. Versions change over time.

## 11.4 Why Java and LangChain4j?

Java provides the application boundary: workspace authorization, typed tools, approval state, execution control, persistence, packaging and tests.

LangChain4j provides LLM integration building blocks and provider abstraction. It helps connect models to Java code and agent tools without making every provider a separate application implementation.

Spring Boot supplies dependency injection, configuration, lifecycle, persistence and application infrastructure. Spring AI is an important companion framework to learn and compare, but this case study records LangChain4j as CRAFT's primary AI framework in the latest known project profile. Do not assume Spring AI powers the same CRAFT execution path unless repository code confirms it.

## 11.5 Provider abstraction

CRAFT supports a provider-independent model selection approach, with OpenAI, Ollama and Gemini in the known project state.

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

CRAFT's reported milestones included:
- An agent planner producing an `AgentPlan`.
- LLM-backed planning with a fallback plan.
- An execution runtime that orchestrates steps.
- A circuit breaker and bounded execution behavior.
- Approval and resume behavior for protected operations.

The planner proposes what to do. The runtime remains the trusted coordinator. This is a key design lesson: do not allow a model to bypass the application's execution boundary.

## 11.7 Tool architecture

Known tool categories included:
- Filesystem listing, search, read, create, write and append.
- Project inspection.
- Code-oriented tools.
- Approved command execution.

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

The project history describes time-limited, single-use mutation grants bound to an invocation/tool/path. Command approvals include fingerprints and execution budgets.

Why these details matter:
- **Single-use:** prevents replaying a grant.
- **Expiry:** reduces the lifetime of an approval.
- **Binding:** approval applies only to the specific action.
- **Fingerprint:** detects changed command arguments.
- **Budget:** limits the amount of approved execution.
- **Revalidation:** permissions and target state must be checked again before execution.

An approval is not a general permission. If the target or arguments change, obtain a new approval.

## 11.9 Filesystem security

The project used workspace authorization and secure traversal strategies. The known project history notes:
- POSIX `SecureDirectoryStream` support where available.
- A Windows-specific path-based implementation because Windows does not provide the same secure directory stream behavior in the tested environment.
- A documented residual TOCTOU limitation for path-based Windows operations.
- A portable CLI distribution with Windows ACL hardening.

**TOCTOU** means time-of-check to time-of-use: a path can change between validation and the actual operation. Path-based checks reduce risk but do not provide the same guarantees as operations anchored to a secure directory handle. This limitation should remain visible in security documentation.

## 11.10 CLI packaging

The known Windows package included:
- Launcher script and application JAR.
- `jlink`-generated Java 25 runtime.
- CLI-only H2 storage.
- A `CRAFT_HOME` directory for configuration, database and logs.
- Windows ZIP distribution.
- A test that ran without relying on the machine's system Java.

Other target distributions were configured, but native build/test evidence was not established in the latest known context. Do not claim Linux/macOS release readiness from configuration alone.

## 11.11 Known limitations and historical test findings

The following were explicitly identified during development/testing:
- No `delete_file` tool existed at the time of the test. The agent attempted to use `edit_file` incorrectly for a delete request.
- A later schema-validation hardening change was reported to validate tool arguments before requesting approval.
- A live Ollama task experienced request retries/timeouts and exceeded the configured overall execution deadline before making code changes.
- An H2/Flyway version compatibility warning was observed.
- Windows path-based TOCTOU limitations were documented.
- The latest known test report after schema-validation hardening reported 179 tests, 0 failures/errors and 2 skipped; this is a historical report, not a fresh test run.

These findings are useful learning examples: unsupported operations should be clearly rejected; tool schemas should be validated before approval; provider timeout and total task deadline need coordinated budgets; and packaging should be tested on each target OS.

## 11.12 Mapping AI concepts to CRAFT

| Learning concept | CRAFT connection |
|---|---|
| LLM integration | Provider abstraction and model selection |
| Prompt engineering | Planner and agent instructions |
| Structured output | Agent plan and tool schemas |
| Tool calling | Filesystem, inspection and command tools |
| Agent loop | Planner + runtime + tool execution |
| Human-in-the-loop | Mutation and command approvals |
| Memory / persistence | Conversation and application persistence capabilities; verify exact current behavior |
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

## 11.14 Future direction — ideas, not implemented features

The project owner has explored a broader direction: an organization-aware agent that understands business context and interacts with systems such as CRM according to the currently logged-in user's permissions.

Potential future ideas:
- Organization knowledge and policy context.
- Domain-bounded agents for CRM, HR, finance and engineering.
- User-delegated identity and resource-level authorization.
- Cross-system workflows.
- Audit intelligence and approval orchestration.

These are exploration topics, not claims about current CRAFT V1 functionality.

## 11.15 CRAFT case-study exercises

1. Draw CRAFT's request-to-verification flow.
2. Explain why planner output is not trusted authorization.
3. Design a `delete_file` tool safely, including path validation, approval and verification—do not assume it exists today.
4. Design a timeout budget across model calls, tools and total invocation.
5. Write an evaluation set for 20 coding tasks across read-only, file mutation and command execution.
6. Explain the Windows TOCTOU limitation and propose defense-in-depth controls.
7. Map a future CRM operation to identity, bounded context, tool, approval and audit requirements.


---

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


---

# 13. Glossary

| Term | Simple meaning |
|---|---|
| AI | Computer systems performing tasks associated with intelligence |
| ML | Learning patterns from data |
| Deep Learning | ML using multi-layer neural networks |
| Generative AI | Models that generate content |
| LLM | Large Language Model |
| Token | Unit of text processed by a model |
| Tokenizer | Converts text into token IDs |
| Context window | Token capacity of one model request |
| Inference | Running a trained model |
| Transformer | Neural architecture based on attention |
| Attention | Mechanism for relating information across tokens |
| Parameter | Learned numeric value in a model |
| Embedding | Vector representation of content |
| Vector database/store | System for storing and searching vectors |
| Similarity search | Finding vectors close to a query vector |
| RAG | Retrieval-Augmented Generation |
| Chunk | Smaller segment of a document |
| Reranking | Reordering retrieved results by relevance |
| Prompt | Instructions and context sent to a model |
| System instruction | High-priority application behavior instruction |
| Few-shot prompting | Giving examples in a prompt |
| Structured output | Response constrained to a schema or typed structure |
| Tool calling | Model requests an application function |
| Tool registry | Catalog of available application capabilities |
| Guardrail | Control that restricts unsafe or invalid behavior |
| Hallucination | Unsupported or false generated content |
| Prompt injection | Untrusted content tries to change model instructions |
| Chat history | Record of conversation messages |
| Memory | Selected context supplied to future model calls |
| Agent | Model-driven system that decides steps and uses tools |
| Agentic workflow | Multi-step process with model-guided decisions |
| Orchestrator | Component coordinating agents, tools or steps |
| Supervisor agent | Agent that routes work to specialist agents |
| Human-in-the-loop | Human review or approval in execution |
| MCP | Model Context Protocol |
| MCP host | AI application using MCP |
| MCP client | Host component communicating with MCP server |
| MCP server | Service exposing tools, resources or prompts |
| RBAC | Role-Based Access Control |
| ABAC | Attribute-Based Access Control |
| Tenant isolation | Separating each organization's data and access |
| Delegated identity | Acting with authority derived from an authenticated user |
| Bounded context | Domain boundary with its own model and language |
| Idempotency | Repeating an operation without duplicate unintended effects |
| TOCTOU | Time-of-check to time-of-use race condition |
| Circuit breaker | Stops repeated calls to a failing dependency |
| Observability | Understanding system behavior from logs, metrics and traces |
| Trace | Connected record of operations for one request |
| Evaluation | Measuring model/application quality against test cases |
| Groundedness | Whether an answer is supported by supplied evidence |
| Fine-tuning | Additional model training to change behavior |
| Model routing | Choosing a model based on task or policy |
| Multimodal | Handling more than one data type, such as text and images |
| Inference runtime | Software that runs a model |
| ONNX | Open model format/runtime ecosystem for machine learning |
| Quantization | Reducing numeric precision to lower model resource use |
| Token budget | Maximum tokens allocated to a request or task |
| Step budget | Maximum agent actions or iterations |
| Approval grant | A scoped permission to execute one reviewed action |


---

# 14. Resource Library

Use this as a curated starting point. Documentation changes frequently; check version selectors, release notes and compatibility pages before using code in a project. Links are grouped by learning goal.

## A. AI and machine-learning fundamentals

1. [Google Machine Learning Crash Course](https://developers.google.com/machine-learning/crash-course) — practical foundations, neural networks, embeddings and LLM introduction.
2. [Hugging Face NLP Course](https://huggingface.co/learn/nlp-course) — tokenizers, Transformers, datasets and model ecosystem.
3. [Attention Is All You Need](https://arxiv.org/abs/1706.03762) — original Transformer research paper. Read the abstract and architecture sections first.
4. [Stanford CS25: Transformers United](https://web.stanford.edu/class/cs25/) — lectures and material about Transformer models.
5. [DeepLearning.AI short courses](https://www.deeplearning.ai/short-courses/) — guided courses on LLMs, RAG and AI engineering.

## B. LLM concepts and prompting

6. [OpenAI Prompt Engineering Guide](https://developers.openai.com/api/docs/guides/prompt-engineering) — prompt structure, roles, examples and evaluation advice.
7. [OpenAI Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs) — schema-constrained outputs and function-calling distinction.
8. [OpenAI Embeddings Guide](https://developers.openai.com/api/docs/guides/embeddings) — embeddings and semantic search concepts.
9. [Hugging Face Tokenizers](https://huggingface.co/docs/tokenizers/index) — tokenizer concepts and implementation.
10. [Google Gemini API documentation](https://ai.google.dev/gemini-api/docs) — model, prompt, tool and multimodal API references.

## C. Spring AI

11. [Spring AI Reference](https://docs.spring.io/spring-ai/reference/index.html) — main documentation and supported integrations.
12. [Spring AI Concepts](https://docs.spring.io/spring-ai/reference/concepts.html) — model, tool, MCP, memory and advisor concepts.
13. [Spring AI ChatClient](https://docs.spring.io/spring-ai/reference/api/chatclient.html) — fluent chat API.
14. [Spring AI Advisors](https://docs.spring.io/spring-ai/reference/advisors/index.html) — advisor chain and reusable behavior.
15. [Spring AI Tool Calling](https://docs.spring.io/spring-ai/reference/api/tools.html) — exposing Java methods as tools.
16. [Spring AI RAG](https://docs.spring.io/spring-ai/reference/api/retrieval-augmented-generation.html) — retrieval patterns.
17. [Spring AI Vector Stores](https://docs.spring.io/spring-ai/reference/api/vectordbs.html) — vector database integrations.
18. [Spring AI MCP](https://docs.spring.io/spring-ai/reference/mcp/index.html) — MCP client/server support.
19. [Spring AI Observability](https://docs.spring.io/spring-ai/reference/observability/) — Micrometer observations and metrics.
20. [Spring AI GitHub](https://github.com/spring-projects/spring-ai) — source code, issues and releases.

## D. LangChain4j

21. [LangChain4j Introduction](https://docs.langchain4j.dev/intro/) — framework overview.
22. [LangChain4j Get Started](https://docs.langchain4j.dev/get-started/) — first AI Service and tool.
23. [LangChain4j AI Services](https://docs.langchain4j.dev/tutorials/ai-services/) — typed Java interface abstraction.
24. [LangChain4j Chat Memory](https://docs.langchain4j.dev/tutorials/chat-memory/) — memory versus history and persistence.
25. [LangChain4j RAG](https://docs.langchain4j.dev/tutorials/rag/) — retrieval architecture.
26. [LangChain4j Agents](https://docs.langchain4j.dev/tutorials/agents/) — agent patterns and orchestration.
27. [When to Use What](https://docs.langchain4j.dev/when-to-use-what/) — choose low-level API, AI Services, RAG or agents.
28. [LangChain4j GitHub](https://github.com/langchain4j/langchain4j) — source, examples, issues and releases.

## E. MCP and integrations

29. [Model Context Protocol Specification](https://modelcontextprotocol.io/specification/) — protocol requirements.
30. [MCP Documentation](https://modelcontextprotocol.io/docs/) — concepts, tutorials and implementation guidance.
31. [MCP Authorization](https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization) — authorization requirements for supported HTTP transport.
32. [MCP Security Best Practices](https://modelcontextprotocol.io/docs/tutorials/security/) — security implementation guidance.
33. [PostgreSQL pgvector](https://github.com/pgvector/pgvector) — vector similarity search in PostgreSQL.
34. [Ollama Documentation](https://docs.ollama.com/) — local model runtime and API.
35. [Ollama Tool Calling](https://docs.ollama.com/capabilities/tool-calling) — local model tool calling support.

## F. Security, governance and responsible AI

36. [OWASP Top 10 for LLM Applications](https://genai.owasp.org/llm-top-10/) — prompt injection, sensitive information disclosure, excessive agency and related risks.
37. [NIST AI Risk Management Framework](https://www.nist.gov/itl/ai-risk-management-framework) — AI risk governance and management.
38. [NIST Generative AI Profile](https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf) — GenAI-specific risk considerations.
39. [OAuth 2.0 Security Best Current Practice](https://www.rfc-editor.org/rfc/rfc9700) — OAuth security guidance.
40. [Spring Security Reference](https://docs.spring.io/spring-security/reference/) — authentication and authorization in Spring applications.

## G. Testing, observability and operations

41. [Testcontainers for Java](https://java.testcontainers.org/) — disposable real dependencies for integration tests.
42. [JUnit 5 User Guide](https://junit.org/junit5/docs/current/user-guide/) — Java test framework.
43. [Micrometer Documentation](https://docs.micrometer.io/) — metrics and observation concepts.
44. [OpenTelemetry Documentation](https://opentelemetry.io/docs/) — traces, metrics and logs.
45. [OpenTelemetry GenAI Semantic Conventions](https://opentelemetry.io/docs/specs/semconv/gen-ai/) — AI operation attributes and telemetry conventions.
46. [Spring Boot Actuator](https://docs.spring.io/spring-boot/reference/actuator/) — application health and operational endpoints.

## H. Books and research directions

47. [Designing Machine Learning Systems — Chip Huyen](https://www.oreilly.com/library/view/designing-machine-learning/9781098107956/) — production ML systems.
48. [AI Engineering — Chip Huyen](https://www.oreilly.com/library/view/ai-engineering/9781098166298/) — building applications with foundation models.
49. [Retrieval-Augmented Generation for Large Language Models: A Survey](https://arxiv.org/abs/2312.10997) — RAG research overview.
50. [ReAct: Synergizing Reasoning and Acting in Language Models](https://arxiv.org/abs/2210.03629) — reasoning + action pattern.
51. [Toolformer](https://arxiv.org/abs/2302.04761) — research on language models learning to use tools.

## Suggested study order

- Start with resources 1–5 for foundations.
- Read 6–10 while building prompts and model calls.
- Follow 11–20 for Spring AI.
- Follow 21–28 for LangChain4j.
- Read 29–35 before exposing external tools or RAG.
- Study 36–40 before any production or enterprise deployment.
- Use 41–46 for testing and operations.
- Read 47–51 when you want deeper engineering and research context.

## Resource maintenance

This list is a curated snapshot prepared on 23 December 2026. Check official release notes and compatibility tables before selecting versions. Avoid copying dependency versions from old tutorials without checking the current framework documentation.
