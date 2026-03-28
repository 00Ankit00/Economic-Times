import * as handlers from './handlers';

export type ToolHandler = (params: any, context?: any) => Promise<{ success: boolean; data?: any; error?: string }>;

export const toolRegistry = new Map<string, ToolHandler>([
  ['parse_intake_form', handlers.parseIntakeForm],
  ['get_role_templates', handlers.getRoleTemplates],
  ['check_compliance_policy', handlers.checkCompliancePolicy],
  ['create_ad_account', handlers.createADAccount],
  ['create_jira_ticket', handlers.createJiraTicket],
  ['create_servicenow_ticket', handlers.createServiceNowTicket],
  ['enroll_payroll', handlers.enrollPayroll],
  ['send_email', handlers.sendEmail],
  ['create_calendar_invite', handlers.createCalendarInvite],
  ['send_slack_invite', handlers.sendSlackInvite],
  ['post_to_hr_dashboard', handlers.postToHRDashboard]
]);

export async function executeTool(toolName: string, params: any, context: any): Promise<any> {
  const handler = toolRegistry.get(toolName);
  if (!handler) {
    return { success: false, error: `Tool ${toolName} not found in registry.` };
  }
  return await handler(params, context);
}
