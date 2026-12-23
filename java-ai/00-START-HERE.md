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
