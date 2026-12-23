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
