import 'dotenv/config';
import fs from 'fs';

const BASE_URL = 'http://127.0.0.1:3001/api/workflow';
const out: any = {};

async function testAPI() {
  console.log('--- 6.2 Validation ---');
  let res = await fetch(`${BASE_URL}/start`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) });
  out['6.2_empty'] = { status: res.status, body: await res.json() };

  res = await fetch(`${BASE_URL}/start`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ employee_role: 'test' }) });
  out['6.2_missing'] = { status: res.status, body: await res.json() };

  console.log('--- 6.1 Happy Path ---');
  const start = Date.now();
  res = await fetch(`${BASE_URL}/start`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ employee_name: 'Arjun Nair', employee_role: 'Product Manager', department: 'Product', start_date: '2024-05-01', manager: 'Divya Krishnan' }) });
  out['6.1'] = { status: res.status, body: await res.json(), timeMs: Date.now() - start };

  const wfId = out['6.1'].body.workflow_id;

  console.log('--- 6.3 Existing Workflow ---');
  await new Promise(r => setTimeout(r, 100)); // wait a bit for DB insert
  res = await fetch(`${BASE_URL}/status/${wfId}`);
  out['6.3'] = { status: res.status, body: await res.json() };

  console.log('--- 6.4 Missing Workflow ---');
  res = await fetch(`${BASE_URL}/status/nonexistent_id`);
  out['6.4'] = { status: res.status, body: await res.json() };

  console.log('--- 6.5 List Workflows ---');
  res = await fetch(`${BASE_URL}/list`);
  out['6.5'] = { status: res.status, body: await res.json() };

  console.log('--- 6.6 Delete Workflow ---');
  res = await fetch(`${BASE_URL}/${wfId}`, { method: 'DELETE' });
  out['6.6_delete'] = { status: res.status, body: await res.json() };

  res = await fetch(`${BASE_URL}/status/${wfId}`);
  out['6.6_verify'] = { status: res.status, body: await res.json() };

  fs.writeFileSync('api-results.json', JSON.stringify(out, null, 2));
  console.log('API tests complete.');
}

testAPI().catch(console.error);
