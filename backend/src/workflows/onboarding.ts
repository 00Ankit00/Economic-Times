import { StepConfig } from '../types';

export function getOnboardingSteps(): StepConfig[] {
  return [
    {
      stepNumber: 1,
      name: "Parse intake form",
      agent: "retrieval",
      task: "Extract employee details from the onboarding request. Return structured data: name, role, department, start_date, manager.",
      tools: ["parse_intake_form"],
      produces: "employee_profile",
      verify: false
    },
    {
      stepNumber: 2,
      name: "Select role template",
      agent: "decision",
      task: "Based on the employee role and department, select the correct access template from the policy store. Validate it against compliance rules.",
      tools: ["get_role_templates", "check_compliance_policy"],
      produces: "role_template, compliance_status",
      verify: false
    },
    {
      stepNumber: 3,
      name: "Provision identity",
      agent: "action",
      task: "Create an Active Directory account for the employee using the role template. Assign SSO groups.",
      tools: ["create_ad_account"],
      produces: "ad_account_id, sso_status",
      verify: true
    },
    {
      stepNumber: 4,
      name: "Create equipment ticket",
      agent: "action",
      task: "Create a Jira ticket for IT equipment provisioning. Assign to IT team. Set due date to 2 days before start date.",
      tools: ["create_jira_ticket"],
      produces: "ticket_id, ticket_system",
      verify: true,
      error_scenario: "jira_timeout",
      fallbackTool: "create_servicenow_ticket"
    },
    {
      stepNumber: 5,
      name: "Enroll in payroll",
      agent: "action",
      task: "Enroll the employee in the payroll system. Send structured payload with employee_id, role, salary_band, start_date, department_code.",
      tools: ["enroll_payroll"],
      produces: "payroll_confirmation_id",
      verify: true,
      error_scenario: "payroll_field_mismatch"
    },
    {
      stepNumber: 6,
      name: "Send welcome communications",
      agent: "action",
      task: "Send a personalised welcome email, create calendar invites for week-1 meetings, and send a Slack workspace invite.",
      tools: ["send_email", "create_calendar_invite", "send_slack_invite"],
      produces: "comms_sent_status",
      verify: false
    },
    {
      stepNumber: 7,
      name: "Generate audit summary",
      agent: "orchestrator",
      task: "Review the complete workflow execution log. Write a 3-paragraph plain-language audit summary covering: what was done, any errors and how they were resolved, and the final outcome. Post it to the HR dashboard.",
      tools: ["post_to_hr_dashboard"],
      produces: "audit_summary_text",
      verify: false
    }
  ];
}
