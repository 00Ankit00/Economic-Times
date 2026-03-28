import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import fs from 'fs';
import { initDb } from './db/schema';
import { workflowRouter } from './api/workflow';
import { streamRouter } from './api/stream';
import { jiraRouter } from './mocks/jira';
import { serviceNowRouter } from './mocks/servicenow';
import { payrollRouter } from './mocks/payroll';
import { adRouter } from './mocks/activedirectory';
import { commsRouter } from './mocks/comms';
import { adminRouter } from './api/admin';

// Ensure data directory exists
if (!fs.existsSync('./data')) {
  fs.mkdirSync('./data', { recursive: true });
}

// Initialize database schema
initDb();

const app = express();

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));

app.use(express.json());

app.use('/api', workflowRouter);
app.use('/api', streamRouter);
app.use('/api', adminRouter);

app.use('/mock/jira', jiraRouter);
app.use('/mock/servicenow', serviceNowRouter);
app.use('/mock/payroll', payrollRouter);
app.use('/mock/ad', adRouter);
app.use('/mock/comms', commsRouter);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Backend server listening on port ${PORT}`);
});
