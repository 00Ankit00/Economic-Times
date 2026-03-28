export interface WorkflowState {
  workflow_id: string;
  current_step: number;
  total_steps: number;
  employee_name: string;
  employee_role: string;
  department: string;
  prior_steps: Record<string, any>;
  tool_list: string[];
}

export interface AgentOutput {
  status: 'success' | 'partial' | 'failed' | 'retry' | 'fallback' | 'escalated';
  output: Record<string, any>;
  confidence: number;
  rationale: string;
  tool_calls: { tool: string; params: any }[];
  errors: string[];
}

export interface AuditEntry {
  id?: number;
  workflow_id: string;
  step_number?: number;
  agent_type?: string;
  action_taken?: string;
  tool_used?: string | null;
  input_summary?: string | null;
  output_summary?: string | null;
  confidence?: number | null;
  rationale?: string | null;
  status?: string;
  error_message?: string | null;
  recovery_used?: number;
  human_involved?: number;
  latency_ms?: number;
  created_at?: string;
}

export interface StepConfig {
  stepNumber: number;
  name: string;
  agent: string;
  task: string;
  tools: string[];
  produces: string;
  verify: boolean;
  error_scenario?: string;
  fallbackTool?: string;
}

export interface EmployeeData {
  employee_name: string;
  employee_role: string;
  department: string;
  start_date: string;
  manager: string;
}
