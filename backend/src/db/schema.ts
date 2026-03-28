import db from './client';

export function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS workflows (
      workflow_id TEXT PRIMARY KEY,
      process_type TEXT NOT NULL,
      employee_name TEXT,
      employee_role TEXT,
      current_step INTEGER DEFAULT 0,
      total_steps INTEGER DEFAULT 7,
      status TEXT DEFAULT 'running',
      state TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS audit_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      workflow_id TEXT NOT NULL,
      step_number INTEGER,
      agent_type TEXT,
      action_taken TEXT,
      tool_used TEXT,
      input_summary TEXT,
      output_summary TEXT,
      confidence REAL,
      rationale TEXT,
      status TEXT,
      error_message TEXT,
      recovery_used INTEGER DEFAULT 0,
      human_involved INTEGER DEFAULT 0,
      latency_ms INTEGER,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS workflow_summaries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      workflow_id TEXT NOT NULL,
      summary TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);
}
