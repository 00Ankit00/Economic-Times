export interface WorkflowStep {
  name: string;
  agent: string;
  status: string;
  time_taken_ms?: number;
  retries?: number;
}

export interface WorkflowState {
  workflow_id: string;
  current_step: number;
  total_steps: number;
  employee_name: string;
  employee_role: string;
  department: string;
  prior_steps: Record<string, any>;
  tool_list: string[];
  status?: string;
  created_at?: string;
  updated_at?: string;
  start_date?: string;
  steps?: WorkflowStep[];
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

export interface LogEntry {
  id?: string;
  workflow_id: string;
  step_index?: number;
  action: string;
  status: string;
  agent_name: string;
  log_type: string;
  created_at: string;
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

export interface DashboardStats {
  workflows_today: number;
  workflows_total: number;
  success_rate: number;
  avg_duration_seconds: number;
  active_count: number;
  escalations_today: number;
  api_calls_today: number;
  api_calls_limit: number;
}

export interface AgentStatus {
  name: string;
  status: string;
  current_memory_usage: number;
  average_latency_ms: number;
  success_rate: number;
  api_calls_made: number;
  current_task: string | null;
}
