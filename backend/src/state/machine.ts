import { WorkflowState } from '../types';

export function createInitialState(
  workflowId: string,
  employeeName: string,
  employeeRole: string,
  department: string,
  totalSteps: number,
  toolList: string[]
): WorkflowState {
  return {
    workflow_id: workflowId,
    current_step: 0,
    total_steps: totalSteps,
    employee_name: employeeName,
    employee_role: employeeRole,
    department,
    prior_steps: {},
    tool_list: toolList
  };
}
