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
