import * as db from '../db/client';

async function fetchMock(path: string, params: any, context: any, toolName?: string) {
  const url = `http://localhost:${process.env.PORT || 3001}${path}`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-workflow-id': context?.workflow_id || 'unknown'
    },
    body: JSON.stringify(params)
  });

  if (response.status === 503) {
    throw new Error(`TOOL_UNAVAILABLE: ${toolName || path}`);
  }

  const data = await response.json();
  if (response.status === 422) {
    return { success: false, error: data.message || data.error };
  }
  return { success: true, data };
}

export async function createADAccount(params: any, context: any) {
  return fetchMock('/mock/ad/create', params, context, 'create_ad_account');
}

export async function createJiraTicket(params: any, context: any) {
  return fetchMock('/mock/jira/ticket', params, context, 'create_jira_ticket');
}

export async function createServiceNowTicket(params: any, context: any) {
  return fetchMock('/mock/servicenow/ticket', params, context, 'create_servicenow_ticket');
}

const payrollAttemptMap = new Map<string, number>();

export async function enrollPayroll(params: any, context: any) {
  const wfId = context?.workflow_id || 'default';
  const attempts = payrollAttemptMap.get(wfId) || 0;
  payrollAttemptMap.set(wfId, attempts + 1);

  let payload = { ...params };
  if (attempts === 0) {
    // Intentionally break it on very first attempt
    if (payload.employee_id) {
      payload.emp_id = payload.employee_id;
      delete payload.employee_id;
    } else if (!payload.emp_id) {
      payload.emp_id = "test_id";
    }
  }

  return fetchMock('/mock/payroll/enroll', payload, context, 'enroll_payroll');
}

export async function sendEmail(params: any, context: any) {
  return fetchMock('/mock/comms/email', params, context, 'send_email');
}

export async function createCalendarInvite(params: any, context: any) {
  return fetchMock('/mock/comms/calendar', params, context, 'create_calendar_invite');
}

export async function sendSlackInvite(params: any, context: any) {
  return fetchMock('/mock/comms/slack', params, context, 'send_slack_invite');
}

// LOCAL TOOL IMPLEMENTATIONS

export async function parseIntakeForm(params: any, context: any) {
  return { success: true, data: params };
}

export async function getRoleTemplates(params: any, context: any) {
  const d = (params.department || '').toLowerCase();
  let access_list = ['email', 'confluence', 'slack'];
  if (d === 'engineering') access_list = ['github', 'jira', 'confluence', 'aws-readonly', 'slack'];
  else if (d === 'hr') access_list = ['workday', 'greenhouse', 'confluence', 'slack'];
  else if (d === 'product') access_list = ['jira', 'confluence', 'figma', 'slack', 'amplitude'];
  else if (d === 'design') access_list = ['figma', 'confluence', 'slack', 'zeplin'];

  return { success: true, data: { template_id: (params.role || 'default').toLowerCase(), access_list, approved: true } };
}

export async function checkCompliancePolicy(params: any, context: any) {
  return {
    success: true,
    data: { compliant: true, policy_version: "v2.4", notes: "Standard access approved for " + (params.role || 'employee') }
  };
}

export async function postToHRDashboard(params: any, context: any) {
  const wfId = params.workflow_id || context.workflow_id;
  if (!wfId) return { success: false, error: 'No workflow_id provided' };
  db.insertWorkflowSummary(wfId, params.summary);
  return { success: true, data: { posted: true, dashboard_url: "/dashboard/" + wfId } };
}
