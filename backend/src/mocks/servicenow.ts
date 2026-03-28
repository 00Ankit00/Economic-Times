import { Router } from 'express';

export const serviceNowRouter = Router();

serviceNowRouter.post('/ticket', (req, res) => {
  res.status(200).json({
    ticket_id: "SN-" + Math.floor(Math.random() * 9000 + 1000),
    status: "created",
    system: "servicenow",
    assignee: "it-team@company.com"
  });
});
