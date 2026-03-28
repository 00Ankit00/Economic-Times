import { Router } from 'express';

export const payrollRouter = Router();
const attemptMap = new Map<string, number>();

payrollRouter.post('/enroll', (req, res) => {
  const wfId = req.headers['x-workflow-id'] as string || 'unknown';
  const attempts = (attemptMap.get(wfId) || 0) + 1;
  attemptMap.set(wfId, attempts);

  if (attempts === 1) {
    if (req.body.emp_id && !req.body.employee_id) {
      setTimeout(() => {
        res.status(422).json({
          error: "Validation failed",
          field: "employee_id",
          message: "Required field 'employee_id' missing. Got 'emp_id' instead."
        });
      }, 500);
      return;
    }
  }

  res.status(200).json({
    confirmation_id: "PAY-" + Math.floor(Math.random() * 9000 + 1000),
    enrolled: true,
    payroll_system: "workday",
    first_pay_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  });
});
