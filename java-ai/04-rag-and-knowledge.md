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
