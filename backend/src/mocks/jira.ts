import { Router } from 'express';

export const jiraRouter = Router();
const attemptMap = new Map<string, number>();

jiraRouter.post('/ticket', (req, res) => {
  const wfId = req.headers['x-workflow-id'] as string || 'unknown';
  const attempts = (attemptMap.get(wfId) || 0) + 1;
  attemptMap.set(wfId, attempts);

  if (attempts <= 2) {
    setTimeout(() => {
      res.status(503).json({ error: "Jira service temporarily unavailable", retry_after: 2 });
    }, 800);
  } else {
    attemptMap.delete(wfId); // reset counter after success
    res.status(200).json({
      ticket_id: "IT-" + Math.floor(Math.random() * 9000 + 1000),
      status: "created",
      assignee: "it-team@company.com",
      due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    });
  }
});
