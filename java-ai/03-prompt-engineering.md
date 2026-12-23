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
