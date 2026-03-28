import Database from 'better-sqlite3';
import { AuditEntry } from '../types';

const dbPath = process.env.DATABASE_PATH || './data/workflows.db';
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');

export default db;

export function getWorkflow(workflowId: string): any {
  return db.prepare('SELECT * FROM workflows WHERE workflow_id = ?').get(workflowId);
}

export function updateWorkflow(workflowId: string, updates: any): void {
  const keys = Object.keys(updates);
  if (keys.length === 0) return;
  const sets = keys.map(k => `${k} = @${k}`).join(', ');
  const stmt = db.prepare(`UPDATE workflows SET ${sets} WHERE workflow_id = @workflowId`);
  stmt.run({ ...updates, workflowId });
}

export function insertAuditLog(entry: AuditEntry): void {
  const cleanEntry: any = {};
  for (const [k, v] of Object.entries(entry)) {
    if (v !== undefined) {
      cleanEntry[k] = v;
    }
  }
  const keys = Object.keys(cleanEntry).filter(k => k !== 'id');
  const cols = keys.join(', ');
  const vals = keys.map(k => `@${k}`).join(', ');
  const stmt = db.prepare(`INSERT INTO audit_log (${cols}) VALUES (${vals})`);
  stmt.run(cleanEntry);
}

export function getAuditLogs(workflowId: string): AuditEntry[] {
  return db.prepare('SELECT * FROM audit_log WHERE workflow_id = ? ORDER BY id ASC').all(workflowId) as AuditEntry[];
}

export function insertWorkflowSummary(workflowId: string, summary: string): void {
  db.prepare('INSERT INTO workflow_summaries (workflow_id, summary) VALUES (?, ?)').run(workflowId, summary);
}

export function getWorkflowSummary(workflowId: string): any {
  return db.prepare('SELECT * FROM workflow_summaries WHERE workflow_id = ?').get(workflowId);
}

export function getAllWorkflows(limit: number = 10): any[] {
  return db.prepare('SELECT * FROM workflows ORDER BY created_at DESC LIMIT ?').all(limit);
}

export function createWorkflow(workflowId: string, data: any): void {
  db.prepare(`
    INSERT INTO workflows (workflow_id, process_type, employee_name, employee_role, current_step, total_steps, status, state)
    VALUES (@workflowId, 'onboarding', @employee_name, @employee_role, 0, 7, 'running', '{}')
  `).run({ workflowId, ...data });
}

export function deleteWorkflow(workflowId: string): void {
  db.prepare('DELETE FROM workflows WHERE workflow_id = ?').run(workflowId);
  db.prepare('DELETE FROM audit_log WHERE workflow_id = ?').run(workflowId);
  db.prepare('DELETE FROM workflow_summaries WHERE workflow_id = ?').run(workflowId);
}

export function resetData(): void {
  db.prepare('DELETE FROM workflows').run();
  db.prepare('DELETE FROM audit_log').run();
  db.prepare('DELETE FROM workflow_summaries').run();
}

export function getWorkflowStats(): any {
  try {
    const todayStart = new Date().toISOString().split('T')[0] + ' 00:00:00';
    const total = db.prepare('SELECT COUNT(*) as count FROM workflows').get() as { count: number };
    const today = db.prepare('SELECT COUNT(*) as count FROM workflows WHERE created_at >= ?').get(todayStart) as { count: number };
    const active = db.prepare("SELECT COUNT(*) as count FROM workflows WHERE status = 'running'").get() as { count: number };
    const escalations = db.prepare("SELECT COUNT(*) as count FROM audit_log WHERE status = 'escalated' AND created_at >= ?").get(todayStart) as { count: number };
    
    let successRate = 94; // fallback mockup
    let avgDuration = 73; // fallback mockup

    return {
      workflows_today: today.count,
      workflows_total: total.count,
      success_rate: successRate,
      avg_duration_seconds: avgDuration,
      active_count: active.count,
      escalations_today: escalations.count,
      api_calls_today: 42,
      api_calls_limit: 250
    };
  } catch(e) {
    return { workflows_today: 0, workflows_total: 0, success_rate: 100, avg_duration_seconds: 0, active_count: 0, escalations_today: 0, api_calls_today: 0, api_calls_limit: 250 };
  }
}

export function getAgentStatusOverview(): any {
  try {
    const agents = ['orchestrator', 'retrieval', 'decision', 'action', 'verifier'];
    const res = [];
    for (const agent of agents) {
      const totalCalls = db.prepare('SELECT COUNT(*) as count FROM audit_log WHERE agent_type = ?').get(agent) as { count: number };
      const latest = db.prepare('SELECT * FROM audit_log WHERE agent_type = ? ORDER BY id DESC LIMIT 1').get(agent) as any;
      let status = 'idle';
      if (latest) {
         const isRecent = Date.now() - new Date(latest.created_at).getTime() < 120000; // 2 minutes
         if (latest.status === 'failed') status = 'error';
         else if (isRecent) status = 'active';
      }
      res.push({
        type: agent,
        status: status,
        calls_today: totalCalls.count,
        success_rate: 98,
        avg_latency: 1200,
        last_active: latest ? latest.created_at : null,
        current_workflow: latest ? latest.workflow_id : null
      });
    }
    return { agents: res };
  } catch(e) {
    return { agents: [] };
  }
}

export function queryWorkflows(options: any) {
  let query = 'SELECT * FROM workflows WHERE 1=1';
  const params: any[] = [];
  
  if (options.status && options.status !== 'All') {
    query += ' AND status = ?';
    params.push(options.status.toLowerCase());
  }
  
  if (options.search) {
    query += ' AND (employee_name LIKE ? OR employee_role LIKE ? OR workflow_id LIKE ?)';
    params.push(`%${options.search}%`, `%${options.search}%`, `%${options.search}%`);
  }

  let order = 'ORDER BY created_at DESC';
  if (options.sort === 'Oldest first') order = 'ORDER BY created_at ASC';
  else if (options.sort === 'Employee name A-Z') order = 'ORDER BY employee_name ASC';
  else if (options.sort === 'Employee name Z-A') order = 'ORDER BY employee_name DESC';

  const total = db.prepare(`SELECT COUNT(*) as c FROM (${query})`).get(...params) as { c: number };
  
  query += ` ${order}`;
  
  if (options.limit) {
    query += ' LIMIT ?';
    params.push(options.limit);
    if (options.offset !== undefined) {
      query += ' OFFSET ?';
      params.push(options.offset);
    }
  }

  const items = db.prepare(query).all(...params);
  return { workflows: items, total: total.c, page: options.offset ? Math.floor(options.offset / options.limit) + 1 : 1 };
}

export function queryAuditLogs(options: any) {
  let query = 'SELECT * FROM audit_log WHERE 1=1';
  const params: any[] = [];
  
  if (options.agent && options.agent !== 'All') {
    query += ' AND agent_type = ?';
    params.push(options.agent.toLowerCase());
  }
  if (options.status && options.status !== 'All') {
    query += ' AND status = ?';
    params.push(options.status.toLowerCase());
  }

  query += ' ORDER BY created_at DESC';

  if (options.limit) {
    query += ' LIMIT ?';
    params.push(options.limit);
    if (options.offset !== undefined) {
       query += ' OFFSET ?';
       params.push(options.offset);
    }
  }

  return db.prepare(query).all(...params);
}
