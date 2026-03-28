import { Router } from 'express';

export const adRouter = Router();

adRouter.post('/create', (req, res) => {
  const name = req.body.name || 'employee';
  const parts = name.split(' ');
  const first = parts[0]?.toLowerCase() || 'first';
  const last = parts[1]?.toLowerCase() || 'last';
  
  res.status(200).json({
    account_id: "AD-" + name.replace(/\s/g, '.').toLowerCase() + "-" + Math.floor(Math.random() * 999),
    email: `${first}.${last}@company.com`,
    sso_groups: req.body.access_list ?? [],
    status: "active",
    created_at: new Date().toISOString()
  });
});
