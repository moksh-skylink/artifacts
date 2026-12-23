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
