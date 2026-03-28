import { EventEmitter } from 'events';
import * as db from '../db/client';
import { AuditEntry } from '../types';

export const workflowBus = new EventEmitter();
workflowBus.setMaxListeners(50);

export function logAndEmit(entry: Partial<AuditEntry>): void {
  const full: AuditEntry = {
    id: undefined,
    workflow_id: entry.workflow_id!,
    step_number: entry.step_number ?? 0,
    agent_type: entry.agent_type ?? 'system',
    action_taken: entry.action_taken ?? '',
    tool_used: entry.tool_used ?? null,
    input_summary: entry.input_summary ?? null,
    output_summary: entry.output_summary ?? null,
    confidence: entry.confidence ?? null,
    rationale: entry.rationale ?? null,
    status: entry.status ?? 'success',
    error_message: entry.error_message ?? null,
    recovery_used: entry.recovery_used ?? 0,
    human_involved: entry.human_involved ?? 0,
    latency_ms: entry.latency_ms ?? 0,
    created_at: new Date().toISOString(),
  };

  // Write to SQLite synchronously (better-sqlite3 is sync)
  db.insertAuditLog(full);

  // Emit to all SSE listeners for this workflow
  workflowBus.emit(full.workflow_id, full);
}

export function getLogsForWorkflow(workflowId: string): AuditEntry[] {
  return db.getAuditLogs(workflowId);
}
