import { Router } from 'express';
import { workflowBus, getLogsForWorkflow } from '../audit/logger';
import { AuditEntry } from '../types';

export const streamRouter = Router();

streamRouter.get('/stream/:workflowId', (req, res) => {
  const { workflowId } = req.params;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', process.env.FRONTEND_URL || 'http://localhost:5173');
  res.flushHeaders();

  // Send any existing logs immediately on connect
  const existing = getLogsForWorkflow(workflowId);
  existing.forEach(entry => {
    res.write(`data: ${JSON.stringify(entry)}\n\n`);
  });

  // Subscribe to new events
  const handler = (entry: AuditEntry) => {
    res.write(`data: ${JSON.stringify(entry)}\n\n`);
  };
  workflowBus.on(workflowId, handler);

  // Heartbeat every 15 seconds
  const heartbeat = setInterval(() => {
    res.write(': heartbeat\n\n');
  }, 15000);

  req.on('close', () => {
    workflowBus.off(workflowId, handler);
    clearInterval(heartbeat);
  });
});
