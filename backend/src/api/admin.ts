import { Router } from 'express';
import * as db from '../db/client';

export const adminRouter = Router();

adminRouter.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

adminRouter.get('/stats', (req, res) => {
  const stats = db.getWorkflowStats();
  res.json(stats);
});

adminRouter.get('/agents/status', (req, res) => {
  const status = db.getAgentStatusOverview();
  res.json(status);
});

adminRouter.get('/workflow/list_paginated', (req, res) => {
  const { status, limit, offset, search, sort } = req.query;
  const result = db.queryWorkflows({
    status: status as string,
    limit: limit ? parseInt(limit as string) : 10,
    offset: offset ? parseInt(offset as string) : 0,
    search: search as string,
    sort: sort as string
  });
  res.json(result);
});

adminRouter.get('/audit/all', (req, res) => {
  const { agent, status, limit, offset } = req.query;
  const logs = db.queryAuditLogs({
    agent: agent as string,
    status: status as string,
    limit: limit ? parseInt(limit as string) : 50,
    offset: offset ? parseInt(offset as string) : 0
  });
  res.json(logs);
});

adminRouter.post('/workflow/:workflowId/stop', (req, res) => {
  db.updateWorkflow(req.params.workflowId, { status: 'failed' });
  // In a real app we'd also trigger state machine kill switch
  res.json({ stopped: true });
});

adminRouter.post('/workflow/:workflowId/review', (req, res) => {
  // Mark human_involved = 1 globally
  db.updateWorkflow(req.params.workflowId, { status: 'running' });
  res.json({ reviewed: true });
});

adminRouter.get('/export/workflow/:workflowId', (req, res) => {
  const workflow = db.getWorkflow(req.params.workflowId);
  const logs = db.getAuditLogs(req.params.workflowId);
  res.setHeader('Content-disposition', `attachment; filename="workflow-${req.params.workflowId}.json"`);
  res.setHeader('Content-type', 'application/json');
  res.send(JSON.stringify({ workflow, logs }, null, 2));
});

adminRouter.get('/export/all', (req, res) => {
  const workflows = db.queryWorkflows({ limit: 1000 }).workflows;
  const logs = db.queryAuditLogs({ limit: 1000 });
  res.setHeader('Content-disposition', 'attachment; filename="agentflow-dump.json"');
  res.setHeader('Content-type', 'application/json');
  res.send(JSON.stringify({ workflows, logs }, null, 2));
});

adminRouter.post('/test/gemini', (req, res) => {
  // Mock API connection test success
  setTimeout(() => res.json({ success: true, message: "Connection successful" }), 800);
});

adminRouter.delete('/reset', (req, res) => {
  try {
    db.resetData();
    res.json({ success: true, message: "System reset complete" });
  } catch(e: any) {
    res.status(500).json({ error: e.message });
  }
});
