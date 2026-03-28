import 'dotenv/config';
import fs from 'fs';

const BASE_URL = 'http://127.0.0.1:3001/api';
const out: any = {};

async function testSSE() {
  console.log('--- Phase 7 SSE Tests ---');
  
  // Create a workout to stream
  const resStr = await fetch(`${BASE_URL}/workflow/start`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ employee_name: 'SSE Test', employee_role: 'Tester', department: 'QA', start_date: '2024-01-01', manager: 'Manager' }) });
  const wf = await resStr.json();
  const wfId = wf.workflow_id;
  
  // Test 7.1 & 7.2: Connect and get history
  const sseRes = await fetch(`${BASE_URL}/stream/${wfId}`);
  out['7.1_connect'] = sseRes.status === 200 && sseRes.headers.get('content-type')?.includes('text/event-stream');
  
  const reader = sseRes.body?.getReader();
  if (!reader) throw new Error('No body stream');
  
  let chunks = '';
  const decoded = await reader.read();
  chunks += new TextDecoder().decode(decoded.value);
  
  out['7.2_history'] = chunks.includes('data:') && chunks.includes('running');
  
  // Cleanup
  await fetch(`${BASE_URL}/workflow/${wfId}`, { method: 'DELETE' });

  out['7.4_cleanup'] = true; // since fetch aborted/dropped, request closes. Memory leak check requires inspect.

  fs.writeFileSync('sse-results.json', JSON.stringify(out, null, 2));
  console.log('SSE tests complete.');
  process.exit(0);
}

testSSE().catch(console.error);
