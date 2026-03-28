import { Router } from 'express';

export const commsRouter = Router();

commsRouter.post('/email', (req, res) => {
  res.status(200).json({ sent: true, message_id: "EMAIL-" + Date.now(), recipient: req.body.to ?? "employee@company.com" });
});

commsRouter.post('/calendar', (req, res) => {
  res.status(200).json({ invite_id: "CAL-" + Date.now(), events_created: 3, titles: ["Welcome meeting", "Team intro", "IT setup"] });
});

commsRouter.post('/slack', (req, res) => {
  res.status(200).json({ invited: true, workspace: "company-workspace", channel_joined: "#general, #engineering, #onboarding" });
});
