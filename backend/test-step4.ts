import 'dotenv/config';
import { runAgent } from './src/agents/base';
import * as db from './src/db/client';

async function testStep4() {
  const context = {
    workflow_id: 'test_wf_123',
    current_step: 4,
    total_steps: 8,
    employee_name: 'Arjun Nair',
    employee_role: 'QA',
    department: 'Engineering',
    prior_steps: {},
    tool_list: ['create_servicenow_ticket']
  };

  try {
    console.log('Testing Mock Step 4...');
    const result = await runAgent('action', 'Create a ServiceNow ticket. Fallback mechanism.', context);
    console.log('Success:', result);
  } catch (e: any) {
    console.error('FAILED STEP 4 MOCK:');
    console.error(e.message || e);
  }
}

testStep4();
