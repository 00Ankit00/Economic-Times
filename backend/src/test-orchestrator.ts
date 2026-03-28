import 'dotenv/config';
import { generateAuditSummary } from './agents/orchestrator';

const mockLogs = [
  { step_number: 1, agent_type: 'retrieval', action_taken: 'Extracted employee Priya Sharma, Software Engineer', status: 'success' },
  { step_number: 2, agent_type: 'decision', action_taken: 'Assigned Engineering access template', status: 'success' },
  { step_number: 3, agent_type: 'action', action_taken: 'Created AD account', status: 'success' },
  { step_number: 4, agent_type: 'action', action_taken: 'Jira ticket creation failed', status: 'failed', error_message: 'Jira timeout' },
  { step_number: 4, agent_type: 'action', action_taken: 'Fell back to ServiceNow', status: 'success', recovery_used: 1 },
  { step_number: 5, agent_type: 'action', action_taken: 'Payroll correction for employee_id field', status: 'success', recovery_used: 1 },
  { step_number: 6, agent_type: 'action', action_taken: 'Sent comms (email, slack, calendar)', status: 'success' },
  { step_number: 7, agent_type: 'orchestrator', action_taken: 'Workflow complete', status: 'success' }
];

async function run() {
  console.log('--- 3.6 Orchestrator Summary ---\n');
  const summary = await generateAuditSummary(mockLogs);
  console.log(summary);
  console.log('\nLength > 100 words?', summary.split(' ').length > 100);
}

run().catch(console.error);
