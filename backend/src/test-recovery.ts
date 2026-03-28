import { withRecovery, actionWithCorrection } from './recovery/engine';
import * as db from './db/client';

async function testRecovery() {
  const out: any = {};
  console.log('--- 5.1 Retry logic / 5.2 Backoff ---');
  let attempts = 0;
  const flakyAgent = async () => {
    attempts++;
    if (attempts < 3) throw new Error('Network timeout');
    return { status: 'success' as any, output: { val: 42 }, confidence: 0.9, rationale: 'ok', tool_calls: [], errors: [] };
  };

  const start = Date.now();
  await withRecovery(flakyAgent, { workflowId: 'test_rec_001', stepNumber: 1, maxRetries: 3 });
  const time = Date.now() - start;
  out['5.1_5.2'] = { attempts, time, hasBackoff: time > 2000 };

  console.log('\n--- 5.3 Fallback routing ---');
  const fallbackAgent = async (fallback?: string) => {
    if (!fallback) throw new Error('TOOL_UNAVAILABLE: create_jira_ticket');
    return { status: 'fallback' as any, output: { ticket_system: fallback }, confidence: 0.9, rationale: '', tool_calls: [], errors: [] };
  };
  const fbRes = await withRecovery(fallbackAgent, { workflowId: 'test_rec_002', stepNumber: 2, fallbackTool: 'create_servicenow_ticket', maxRetries: 3 });
  out['5.3'] = { fallbackOutput: fbRes.output };

  console.log('\n--- 5.4 Self-correction loop ---');
  let actionAttempt = 0;
  // Monkey-patch runAgent in base for this specific test, or we can just call actionWithCorrection with a mock step context.
  // Actually, actionWithCorrection relies on runAgent internally making actual Gemini calls if we pass the real step.
  // Since we don't want to make real Gemini calls in this unit test if possible, wait, actionWithCorrection calls runAgent('action', ...) and runAgent('verifier', ...).
  // I will test actionWithCorrection by providing a mock `runAgent` function, but since it imports `runAgent` directly, I might just let it run the real Gemini API for correction.
  const step54: any = { agent: 'action', task: 'Create a JSON with field abc', fallbackTool: '', stepNumber: 5, name: 'test', verify: true, tools: [], produces: 'test' };
  const ctx54 = { workflow_id: 'test_rec_054', current_step: 4, total_steps: 7, employee_name: 'test', employee_role: 'test', department: 'test', prior_steps: {}, tool_list: [] };
  try {
    const res54 = await actionWithCorrection(step54, ctx54);
    out['5.4'] = { status: res54.status, output: res54.output };
  } catch(e: any) {
    out['5.4'] = { error: e.message };
  }

  console.log('\n--- 5.5 Escalation ---');
  try {
    const errorAgent = async () => { throw new Error('Fatal error'); };
    await withRecovery(errorAgent, { workflowId: 'test_rec_003', stepNumber: 3, maxRetries: 2 });
  } catch(e: any) {
    out['5.5'] = { caughtError: e.message };
  }
  
  import('fs').then(fs => fs.writeFileSync('recovery-results.json', JSON.stringify(out, null, 2)));
}

testRecovery().catch(console.error);
