import 'dotenv/config';
import fs from 'fs';
import * as http from 'http';

const BASE_URL = 'http://127.0.0.1:3001/api';
const out: any = { events: [] };

async function testE2E() {
  console.log('--- Phase 8 Full E2E ---');
  
  const resStr = await fetch(`${BASE_URL}/workflow/start`, { 
    method: 'POST', 
    headers: { 'Content-Type': 'application/json' }, 
    body: JSON.stringify({ 
      employee_name: 'Arjun Nair', 
      employee_role: 'Product Manager', 
      department: 'Product', 
      start_date: '2024-05-01', 
      manager: 'Divya Krishnan' 
    }) 
  });
  
  const wf = await resStr.json();
  const wfId = wf.workflow_id;
  out.workflowId = wfId;
  
  console.log('Started workflow:', wfId);
  
  const req = http.request(`${BASE_URL}/stream/${wfId}`, { method: 'GET' }, (res) => {
    res.on('data', async (chunk) => {
      const str = chunk.toString();
      if (str.includes('data:')) {
        const lines = str.split('\n');
        for (const line of lines) {
          if (line.startsWith('data:')) {
            const data = JSON.parse(line.replace('data:', '').trim());
            out.events.push(data);
            console.log(`Step ${data.step_number} | ${data.agent_type} | ${data.status} | Rec: ${data.recovery_used}`);
            
            if (data.action_taken === 'workflow_complete' && data.status === 'success') {
              console.log('Workflow complete detected!');
              // Wait 1 sec for DB update
              await new Promise(r => setTimeout(r, 1000));
              
              const statusRes = await fetch(`${BASE_URL}/workflow/status/${wfId}`);
              out.finalStatus = await statusRes.json();
              
              fs.writeFileSync('e2e-results.json', JSON.stringify(out, null, 2));
              process.exit(0);
            }
          }
        }
      }
    });
  });
  
  req.end();
}

testE2E().catch(console.error);
