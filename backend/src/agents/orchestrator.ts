import { EmployeeData, WorkflowState, AgentOutput } from '../types';
import * as db from '../db/client';
import { logAndEmit } from '../audit/logger';
import { getOnboardingSteps } from '../workflows/onboarding';
import { withRecovery, actionWithCorrection } from '../recovery/engine';
import { runAgent } from './base';
import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function generateAuditSummary(logs: any[]): Promise<string> {
  const prompt = `You are an HR compliance AI. Write a 3-paragraph summary of this workflow execution based on the audit logs.
  
Explain successes, timeouts, fallbacks, or corrections. Confirm the final outcome. DO NOT USE JSON. DO NOT use markdown code blocks.

Logs:
${JSON.stringify(logs, null, 2)}`;

  const completion = await groq.chat.completions.create({
    model: 'llama-3.1-8b-instant',
    temperature: 0.3,
    messages: [{ role: 'user', content: prompt }],
  });
  return completion.choices[0]?.message?.content ?? 'Summary generation failed due to an API error.';
}

export async function runWorkflow(
  workflowId: string,
  employeeData: EmployeeData
): Promise<void> {

  const steps = getOnboardingSteps();

  for (const step of steps) {
    const workflow = db.getWorkflow(workflowId);
    if (!workflow || workflow.status === 'escalated') return;

    const context: WorkflowState = {
      workflow_id: workflowId,
      current_step: step.stepNumber,
      total_steps: steps.length,
      employee_name: employeeData.employee_name,
      employee_role: employeeData.employee_role,
      department: employeeData.department,
      prior_steps: JSON.parse(workflow.state || '{}'),
      tool_list: step.tools,
    };

    logAndEmit({
      workflow_id: workflowId,
      step_number: step.stepNumber,
      agent_type: step.agent,
      action_taken: step.name,
      status: 'running',
      rationale: 'Step started',
      latency_ms: 0,
      recovery_used: 0,
      human_involved: 0,
    });

    try {
      let result: AgentOutput;

      // Ensure we don't hit 10 requests per minute randomly. Wait 1500ms between steps.
      // Sleep to avoid rate limits
      await new Promise(r => setTimeout(r, 1500));

      if (step.verify) {
        result = await actionWithCorrection(step, context);
      } else {
        result = await withRecovery(
          (fallback) => {
            const currentTools = fallback ? [fallback] : step.tools;
            const updatedContext = { ...context, tool_list: currentTools };
            return runAgent(step.agent, step.task, updatedContext);
          },
          {
            workflowId,
            stepNumber: step.stepNumber,
            fallbackTool: step.fallbackTool,
            maxRetries: 3,
          }
        );
      }

      const updatedState = {
        ...JSON.parse(workflow.state || '{}'),
        [`step_${step.stepNumber}`]: result.output,
      };

      db.updateWorkflow(workflowId, {
        current_step: step.stepNumber,
        state: JSON.stringify(updatedState),
        updated_at: new Date().toISOString(),
      });

      logAndEmit({
        workflow_id: workflowId,
        step_number: step.stepNumber,
        agent_type: 'system',
        action_taken: step.name + ' complete',
        status: 'success',
        rationale: 'Step completed successfully',
        latency_ms: 0,
        recovery_used: 0,
        human_involved: 0,
      });

    } catch (err: any) {
      if (err.message === 'ESCALATED_TO_HUMAN') {
        return; // Workflow paused — stop processing
      }
      db.updateWorkflow(workflowId, { status: 'failed' });
      return;
    }
  }

  // All steps complete
  db.updateWorkflow(workflowId, { status: 'complete' });
  const logs = db.getAuditLogs(workflowId);
  const summary = await generateAuditSummary(logs);
  db.insertWorkflowSummary(workflowId, summary);

  logAndEmit({
    workflow_id: workflowId,
    step_number: 7,
    agent_type: 'orchestrator',
    action_taken: 'workflow_complete',
    status: 'success',
    rationale: 'All 7 steps completed autonomously',
    latency_ms: 0,
    recovery_used: 0,
    human_involved: 0,
  });
}
