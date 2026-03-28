import { AgentOutput, StepConfig, WorkflowState } from '../types';
import { runAgent } from '../agents/base';
import * as db from '../db/client';
import { logAndEmit } from '../audit/logger';

export async function withRecovery(
  agentFn: (fallback?: string) => Promise<AgentOutput>,
  opts: {
    workflowId: string;
    stepNumber: number;
    fallbackTool?: string;
    maxRetries?: number;
  }
): Promise<AgentOutput> {
  const maxRetries = opts.maxRetries ?? 3;
  let attempt = 0;
  let lastError: Error | null = null;
  let useFallback = false;

  while (attempt <= maxRetries) {
    try {
      return await agentFn(useFallback ? opts.fallbackTool : undefined);
    } catch (err: any) {
      lastError = err;
      attempt++;

      if (err.message && err.message.includes('TOOL_UNAVAILABLE') && opts.fallbackTool && !useFallback) {
        logAndEmit({
          workflow_id: opts.workflowId,
          step_number: opts.stepNumber,
          agent_type: 'system',
          action_taken: 'fallback_initiated',
          status: 'fallback',
          rationale: `Tool failed, switching to fallback: ${opts.fallbackTool}`,
          recovery_used: 1,
        });
        useFallback = true;
      } else if (attempt <= maxRetries) {
        logAndEmit({
          workflow_id: opts.workflowId,
          step_number: opts.stepNumber,
          agent_type: 'system',
          action_taken: 'retry_initiated',
          status: 'retry',
          rationale: `Error encountered, retrying attempt ${attempt}`,
          recovery_used: 1,
        });
        await new Promise(r => setTimeout(r, 1000 * Math.pow(2, attempt)));
      }
    }
  }

  await escalateToHuman(opts.workflowId, opts.stepNumber, lastError?.message || 'Max retries exhausted');
  throw new Error('ESCALATED_TO_HUMAN');
}

export async function actionWithCorrection(
  stepConfig: StepConfig,
  workflowState: WorkflowState,
  maxCorrections: number = 2
): Promise<AgentOutput> {
  let attempt = 0;
  let currentTask = stepConfig.task;

  while (attempt <= maxCorrections) {
    const actionResult = await withRecovery(
      (fallback) => {
        const currentTools = fallback ? [fallback] : stepConfig.tools;
        const updatedContext = { ...workflowState, tool_list: currentTools };
        return runAgent(stepConfig.agent, currentTask, updatedContext);
      },
      {
        workflowId: workflowState.workflow_id,
        stepNumber: stepConfig.stepNumber,
        fallbackTool: stepConfig.fallbackTool,
        maxRetries: 3,
      }
    );
    
    // Verify
    const verifierTask = `Verify the following output against the expected schema and constraints. 
Action output: ${JSON.stringify(actionResult.output)}
Action errors: ${JSON.stringify(actionResult.errors)}
Action status: ${actionResult.status}
Expected produces: ${stepConfig.produces}`;
    
    const verifierResult = await runAgent('verifier', verifierTask, workflowState);

    // Provide some leniency, if actionResult says success but had prior internal tool fail, verifier might be okay or not.
    if (verifierResult.status === 'success') {
      return actionResult; // Verified!
    }

    attempt++;
    if (attempt <= maxCorrections) {
      logAndEmit({
         workflow_id: workflowState.workflow_id,
         step_number: stepConfig.stepNumber,
         agent_type: 'system',
         action_taken: 'correction_initiated',
         status: 'retry',
         rationale: verifierResult.rationale || 'Verification failed, requesting self-correction',
         recovery_used: 1,
      });

      const correctionContext = `\n\nIMPORTANT: Your previous attempt failed verification.
Errors found: ${verifierResult.errors.join(', ')}
Fix required: ${verifierResult.rationale}
Retry with these corrections applied.`;

      currentTask = stepConfig.task + correctionContext;
    } else {
       // if we ran out of corrections
       break;
    }
  }

  await escalateToHuman(workflowState.workflow_id, stepConfig.stepNumber, 'Verification failed after max corrections');
  throw new Error('ESCALATED_TO_HUMAN');
}

export async function escalateToHuman(
  workflowId: string,
  stepNumber: number,
  reason: string
): Promise<void> {
  db.updateWorkflow(workflowId, { status: 'escalated' });
  logAndEmit({
    workflow_id: workflowId,
    step_number: stepNumber,
    agent_type: 'orchestrator',
    action_taken: 'escalate_to_human',
    human_involved: 1,
    status: 'escalated',
    rationale: reason,
  });
  console.warn('[ESCALATION] workflow', workflowId, 'step', stepNumber, reason);
}
