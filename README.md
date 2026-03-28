# Agentic Enterprise Workflow System

> **A 100% autonomous multi-agent orchestration for complex enterprise onboarding.**

This system coordinates specialized AI agents to execute a rugged, 7-step employee onboarding process. It features a self-healing recovery engine, real-time observability via Server-Sent Events (SSE), and a verifier-driven correction loop designed to resolve real-world API failures autonomously.

---

## 🏗️ Architecture & High-Level Flow

The system coordinates specialized agents in a directed acyclic graph (DAG) of onboarding steps. Each step encapsulates a specific business requirement, an agent role, and a set of tool capabilities.

### Workflow Execution Flow
```mermaid
graph TD
    Start((Form Submission)) --> Step1[<b>Step 1: Retrieval</b><br/>Parse Intake Form]
    Step1 --> Step2[<b>Step 2: Decision</b><br/>Select Role Template]
    Step2 --> Step3[<b>Step 3: Action</b><br/>Provision Identity]
    Step3 --> Step4[<b>Step 4: Action</b><br/>IT Equipment Ticket]
    
    Step4 -- Tool Fail --> Fallback[<i>Recovery: Switch to ServiceNow</i>]
    Fallback --> Step5
    Step4 -- Success --> Step5[<b>Step 5: Action</b><br/>Enroll in Payroll]
    
    Step5 -- Schema Error --> Correction[<i>Recovery: Verifier-led Self-Correction</i>]
    Correction --> Step5
    
    Step5 -- Success --> Step6[<b>Step 6: Action</b><br/>Send Welcome Comms]
    Step6 --> Step7[<b>Step 7: Orchestrator</b><br/>Final Audit Summary]
    Step7 --> End((Workflow Complete))
```

### Self-Correction Sequence (Step 5 Example)
When a step requires `verify: true`, the **Verifier Agent** critiques the **Action Agent's** output before the orchestrator commits the state.

```mermaid
sequenceDiagram
    participant O as Orchestrator
    participant A as Action Agent
    participant V as Verifier Agent
    participant T as Tool Layer (Mock)

    O->>A: Execute Task: "Enroll in Payroll"
    A->>T: Call: enroll_payroll()
    T-->>A: Return: { success: false, error: "field_mismatch" }
    A-->>O: Return: { status: "failed", output: {...} }
    
    O->>V: Verify: "Check output against schema"
    V-->>O: Fail: "Missing department_code"
    
    O->>A: Correct: "Previous attempt failed. Rationale: Missing code. Retry."
    A->>T: Call: enroll_payroll(corrected_params)
    T-->>A: Success
    A-->>O: Return: { status: "success" }
    
    O->>V: Verify Again
    V-->>O: Success
```

---

## 🤖 Internal Intelligence & Prompting Strategy

The system utilizes a specialized prompting strategy for each agent to ensure deterministic behavior and structured output.

| Agent Type | Role Paragraph (Prompt Snippet) | Intelligence Tier |
| :--- | :--- | :--- |
| **Orchestrator** | *Plans and delegates. In final step, synthesizes all prior logs into a 3-paragraph plain-language audit.* | **Groq Llama 3.1 70B** |
| **Retrieval** | *Extracts and structures data. Non-decisive. Primary goal: Clean structured output from noisy forms.* | **Gemini 2.5 Flash** |
| **Decision** | *Applies business rules. Returns confidence scores (0.0 - 1.0). Escalates if confidence < 0.7.* | **Groq Llama 3.1 8B** |
| **Action** | *Executes side-effects. Only returns success if tools confirm. Handles fallback tool calls.* | **Groq Llama 3.1 8B** |
| **Verifier** | *Critically reviews outputs. Compares actual vs expected schema. Identifies missing fields.* | **Groq Llama 3.1 8B** |

---

## 🛠️ Developer Deep Dive: Core Models

To extend the system, developers should understand the three primary data structures that govern the workflow state.

### 1. `WorkflowState` (The Context)
Passed to every agent to provide shared awareness of the onboarding lifecycle.
```typescript
{
  workflow_id: string;
  current_step: number;
  total_steps: number;
  employee_name: string;
  employee_role: string;
  prior_steps: Record<string, any>; // Full history of all previous step outputs
  tool_list: string[];             // Tools authorized for the current step
}
```

### 2. `AgentOutput` (The Response)
The schema that every agent MUST adhere to using strict JSON response formats.
```typescript
{
  status: "success" | "partial" | "failed";
  output: any;                     // Resulting data
  confidence: number;              // Reasoning confidence (0.0 - 1.0)
  rationale: string;               // Multi-line explanation of the thought process
  tool_calls: ToolCall[];          // Array of tool names and parameters
  errors: string[];                // List of explicit failures
}
```

---

## 📡 API Registry & Real-Time Events

### REST Endpoints
| Endpoint | Method | Purpose |
| :--- | :--- | :--- |
| `/api/workflow/start` | `POST` | Triggers a new onboarding. Requires full employee name, role, and department. |
| `/api/workflow/status/:id` | `GET` | Returns current workflow state, audit logs, and final AI summary. |
| `/api/workflow/list` | `GET` | Fetches a paginated list of all active and completed workflows. |
| `/api/stats` | `GET` | Returns high-level metrics (Success rate, active count, API call frequency). |

### SSE Events (`/api/stream/:id`)
The frontend listens for Server-Sent Events to provide real-time updates without polling.
- `workflow_update`: Critical state changes (Step X complete, Status updated).
- `agent_log`: Granular "thoughts" and tool logs emitted by individual agents.
- `system_health`: Periodic heartbeats on API connectivity and DB records.

---

## 🔧 Tooling Extension Guide

Adding a new tool for an agent to use:

1. **Define Handler**: Create a function in `backend/src/tools/handlers.ts` that implements the `ToolHandler` type.
```typescript
export const provisionSlack: ToolHandler = async (params) => {
  // Simulate API call to Slack
  return { success: true, data: { workspace_joined: true } };
}
```
2. **Register Tool**: Map the handler in `backend/src/tools/registry.ts`.
```typescript
toolRegistry.set('provision_slack', handlers.provisionSlack);
```
3. **Usage**: Add `provision_slack` to any `StepConfig` in `backend/src/workflows/onboarding.ts`.

---

## 🚀 Scaling to Production

Currently, the system is optimized for a **Local/Developer demo configuration**. To scale to an enterprise production environment:

1. **Model Routing**: Route `Retrieval` to high-context window models (GPT-4o/Gemini 1.5 Pro) and `Verifier/Action` to low-latency edge models (Groq Llama 3.1 8B).
2. **State Management**: Migrate `state` from SQLite columns to a Redis store with TTL for session-based workflows.
3. **Persistence**: Move `audit_logs` to a columnar database (PostgreSQL/TimescaleDB) for advanced compliance reporting.
4. **Auth Layer**: Implement OAuth2 for the Tool Layer instead of local mock handlers.
5. **Observability**: Integrate OpenTelemetry to trace agent "thoughts" alongside standard API requests.
