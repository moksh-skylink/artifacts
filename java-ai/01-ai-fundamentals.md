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
