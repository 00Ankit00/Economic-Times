// Node 20+ has native fetch

async function run() {
  const res = await fetch('http://localhost:3001/api/workflow/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      employee_name: 'Alice Engineer',
      employee_role: 'Senior Developer',
      department: 'Engineering',
      start_date: '2026-06-01',
      manager: 'Bob Ross'
    })
  });
  const data = await res.json();
  console.log('Started workflow:', data);
  const wfId = data.workflow_id;

  let attempts = 0;
  while (attempts < 30) {
    await new Promise(r => setTimeout(r, 2000));
    const statusRes = await fetch(`http://localhost:3001/api/workflow/status/${wfId}`);
    const statusData = await statusRes.json();
    console.log(`[Attempt ${attempts}] Status:`, statusData.workflow.status, '| Current Step:', statusData.workflow.current_step);
    if (statusData.workflow.status === 'complete' || statusData.workflow.status === 'failed') {
      console.log('Final Logs:', JSON.stringify(statusData.logs, null, 2));
      console.log('Summary:', statusData.summary);
      break;
    }
    attempts++;
  }
}

run().catch(console.error);
