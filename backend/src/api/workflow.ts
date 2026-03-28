import { Router } from 'express';
import * as db from '../db/client';
import { runWorkflow } from '../agents/orchestrator';

export const workflowRouter = Router();

function randomHex(length: number) {
  let result = '';
  const characters = '0123456789abcdef';
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
}

workflowRouter.post('/workflow/start', (req, res) => {
  const { employee_name, employee_role, department, start_date, manager } = req.body;
  
  if (!employee_name || !employee_role || !department || !start_date || !manager) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const workflow_id = "wf_" + Date.now() + "_" + randomHex(6);

  db.createWorkflow(workflow_id, {
    employee_name,
    employee_role
  });

  res.status(200).json({
    workflow_id,
    status: "started",
    stream_url: "/api/stream/" + workflow_id
  });

  // Call runWorkflow WITHOUT await (fire and forget)
  runWorkflow(workflow_id, req.body).catch(err => {
    console.error(`Workflow ${workflow_id} failed:`, err);
  });
});

workflowRouter.get('/workflow/status/:workflowId', (req, res) => {
  const { workflowId } = req.params;
  const workflow = db.getWorkflow(workflowId);
  if (!workflow) {
    return res.status(404).json({ error: "Workflow not found" });
  }

  const logs = db.getAuditLogs(workflowId);
  const summaryRow = db.getWorkflowSummary(workflowId);

  return res.status(200).json({
    workflow,
    logs,
    summary: summaryRow ? summaryRow.summary : null
  });
});

workflowRouter.get('/workflow/list', (req, res) => {
  const workflows = db.getAllWorkflows(10);
  const result = workflows.map(w => ({
    workflow_id: w.workflow_id,
    employee_name: w.employee_name,
    employee_role: w.employee_role,
    status: w.status,
    current_step: w.current_step,
    created_at: w.created_at
  }));
  return res.status(200).json(result);
});

workflowRouter.delete('/workflow/:workflowId', (req, res) => {
  db.deleteWorkflow(req.params.workflowId);
  return res.status(200).json({ deleted: true });
});
