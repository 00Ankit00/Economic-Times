import 'dotenv/config';
import { runAgent } from './agents/base';

const testContext = {
  workflow_id: 'test_wf_001',
  current_step: 1,
  total_steps: 7,
  employee_name: 'Priya Sharma',
  employee_role: 'Software Engineer',
  department: 'Engineering',
  prior_steps: {},
  tool_list: [],
};

async function testRetrieval() {
  console.log('--- 3.1 Retrieval ---');
  const res = await runAgent('retrieval', 'Extract employee details. Name: Priya Sharma, Role: Software Engineer, Department: Engineering, Start Date: 2024-04-01, Manager: Rahul Mehta', testContext);
  console.log(res);
  testContext.prior_steps = { step_1: res.output };
}

async function testDecision() {
  console.log('--- 3.2 Decision ---');
  const res = await runAgent('decision', 'Select the correct access template for a Software Engineer in Engineering.', { ...testContext, current_step: 2 });
  console.log(res);
}

async function testAction() {
  console.log('--- 3.3 Action ---');
  const res = await runAgent('action', 'Create an Active Directory account for Priya Sharma.', { ...testContext, current_step: 3, tool_list: ['create_ad_account'] });
  console.log(res);
}

async function testVerifier() {
  console.log('--- 3.4 Verifier ---');
  const res = await runAgent('verifier', 'Verify this AD account creation output: ' + JSON.stringify({ ad_account_id: "AD-priya.sharma-421", email: "priya.sharma@company.com", sso_groups: ["github", "jira"], status: "active" }), { ...testContext, current_step: 4 });
  console.log(res);
}

async function testVerifierBad() {
  console.log('--- 3.5 Verifier (Bad Input) ---');
  const res = await runAgent('verifier', 'Verify this AD account creation output: {"ad_account_id": "AD-123"} check for ALL required fields: email, sso_groups, status', { ...testContext, current_step: 4 });
  console.log(res);
}

async function runAll() {
  await testRetrieval();
  await testDecision();
  await testAction();
  await testVerifier();
  await testVerifierBad();
  console.log('--- Done ---');
  process.exit(0);
}

runAll().catch(console.error);
