const Database = require('better-sqlite3');
const db = new Database('./data/workflows.db');

console.log('--- DB Verification ---');
// 1.1 Tables
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
console.log('Tables:', tables.map(t => t.name));

// 1.2 Schema
console.log('workflows cols:', db.prepare('PRAGMA table_info(workflows)').all().map(c => c.name));
console.log('audit_log cols:', db.prepare('PRAGMA table_info(audit_log)').all().map(c => c.name));
console.log('workflow_summaries cols:', db.prepare('PRAGMA table_info(workflow_summaries)').all().map(c => c.name));

// 1.3 Read/Write
const id = 'test_' + Date.now();
db.prepare("INSERT INTO workflows (workflow_id, process_type, status, total_steps, state) VALUES (?, ?, ?, ?, ?)").run(id, 'test', 'running', 7, '{}');
const row = db.prepare("SELECT * FROM workflows WHERE workflow_id = ?").get(id);
console.log('DB write/read OK:', row.workflow_id === id);
db.prepare("DELETE FROM workflows WHERE workflow_id = ?").run(id);
