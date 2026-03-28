import 'dotenv/config';
import fs from 'fs';

const BASE_URL = 'http://127.0.0.1:3001';
const out: any = {};

async function testMocks() {
  let res = await fetch(`${BASE_URL}/mock/ad/create`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: 'Priya Sharma', access_list: ['github'] }) });
  out['4.1'] = { status: res.status, body: await res.json() };

  res = await fetch(`${BASE_URL}/mock/jira/ticket`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-workflow-id': 'test_jira_002' }, body: JSON.stringify({ title: 'Equip' }) });
  out['4.2'] = { status: res.status, body: await res.json() };

  res = await fetch(`${BASE_URL}/mock/jira/ticket`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-workflow-id': 'test_jira_002' }, body: JSON.stringify({ title: 'Equip' }) });
  out['4.3'] = { status: res.status, body: await res.json() };

  res = await fetch(`${BASE_URL}/mock/jira/ticket`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-workflow-id': 'test_jira_002' }, body: JSON.stringify({ title: 'Equip' }) });
  out['4.4'] = { status: res.status, body: await res.json() };

  res = await fetch(`${BASE_URL}/mock/servicenow/ticket`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: 'Equip' }) });
  out['4.5'] = { status: res.status, body: await res.json() };

  res = await fetch(`${BASE_URL}/mock/payroll/enroll`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-workflow-id': 'test_pay_001' }, body: JSON.stringify({ emp_id: 'EMP-001' }) });
  out['4.6'] = { status: res.status, body: await res.json() };

  res = await fetch(`${BASE_URL}/mock/payroll/enroll`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-workflow-id': 'test_pay_002' }, body: JSON.stringify({ employee_id: 'EMP-001' }) });
  out['4.7'] = { status: res.status, body: await res.json() };

  res = await fetch(`${BASE_URL}/mock/comms/email`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) });
  out['4.8_email'] = { status: res.status, body: await res.json() };
  
  res = await fetch(`${BASE_URL}/mock/comms/calendar`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) });
  out['4.8_calendar'] = { status: res.status, body: await res.json() };
  
  res = await fetch(`${BASE_URL}/mock/comms/slack`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) });
  out['4.8_slack'] = { status: res.status, body: await res.json() };

  fs.writeFileSync('mock-results.json', JSON.stringify(out, null, 2));
  console.log('Mocks complete.');
}

testMocks().catch(console.error);
