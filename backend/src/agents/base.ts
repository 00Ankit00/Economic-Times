import { WorkflowState, AgentOutput } from '../types';
import { executeTool } from '../tools/registry';
import { logAndEmit } from '../audit/logger';
import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });


export async function callGemini(systemPrompt: string, userMessage: string): Promise<string> {
  const completion = await groq.chat.completions.create({
    model: 'llama-3.1-8b-instant',
    temperature: 0.1,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage }
    ],
    response_format: { type: 'json_object' }
  });
  
  return completion.choices[0]?.message?.content ?? '{}';
}

export function extractJSON(text: string): string {
  const fenceMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch) return fenceMatch[1].trim();
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start !== -1 && end !== -1) return text.slice(start, end + 1);
  throw new Error('No JSON found in Gemini response: ' + text.slice(0, 100));
}

export function buildSystemPrompt(agentType: string, context: WorkflowState): string {
  let roleParagraph = "";
  if (agentType === 'orchestrator') {
    roleParagraph = "You are the Master Orchestrator. You plan, delegate, and oversee the entire workflow. On the final step, review all prior work and write a 3-paragraph audit summary covering what was done, errors encountered and how they were resolved, and the final outcome.";
  } else if (agentType === 'retrieval') {
    roleParagraph = "You extract, fetch, and structure information from documents, forms, and data sources. You do not make decisions — only gather and return clean structured data. Be thorough and return every field available.";
  } else if (agentType === 'decision') {
    roleParagraph = "You apply business rules, validate compliance, and make recommendations. Always provide a confidence score between 0.0 and 1.0. If confidence is below 0.7, explain why in the rationale field. Never take actions — only return decisions and recommendations.";
  } else if (agentType === 'action') {
    roleParagraph = "You execute actions against external systems using the tools provided. Call the appropriate tools in your tool_calls array. Always confirm the action succeeded before returning status:success. If a tool returns an error, set status:failed and list the error in the errors array.";
  } else if (agentType === 'verifier') {
    roleParagraph = "You verify that an action was completed correctly. Compare the expected output structure with the actual output provided. Check for missing fields, wrong values, and incomplete states. Return status:success only if everything matches expectations. If anything is wrong, describe exactly what needs to be fixed in the errors array.";
  }

  return `You are the ${agentType} Agent in an autonomous enterprise workflow system.

Current workflow: Employee Onboarding
Workflow ID: ${context.workflow_id}
Step: ${context.current_step} of ${context.total_steps}
Employee: ${context.employee_name}, ${context.employee_role}, ${context.department}

Work completed so far:
${JSON.stringify(context.prior_steps, null, 2)}

Available tools: ${context.tool_list.join(', ')}

${roleParagraph}

You must respond with a single valid JSON object and nothing else.
No prose. No explanation outside the JSON. No markdown.

Required response schema:
{
  "status": "success" | "partial" | "failed",
  "output": { ... },
  "confidence": 0.95,
  "rationale": "<one sentence explaining your decision>",
  "tool_calls": [ { "tool": "<tool_name>", "params": { } } ],
  "errors": [ "<error string if any>" ]
}`;
}

export async function runAgent(
  agentType: string,
  task: string,
  context: WorkflowState
): Promise<AgentOutput> {
  const start = Date.now();
  const systemPrompt = buildSystemPrompt(agentType, context);

  try {
    const raw = await callGemini(systemPrompt, task);
    let parsed: any;
    try {
      parsed = JSON.parse(extractJSON(raw));
    } catch(e) {
      console.error("JSON parse failed. Raw text:", raw);
      throw e;
    }

    const output: AgentOutput = {
      status: parsed.status ?? "failed",
      output: parsed.output ?? {},
      confidence: parsed.confidence ?? 0.5,
      rationale: parsed.rationale ?? "",
      tool_calls: (agentType === 'verifier' || agentType === 'decision') ? [] : (parsed.tool_calls ?? []),
      errors: parsed.errors ?? [],
    };

    await logAndEmit({
      workflow_id: context.workflow_id,
      step_number: context.current_step,
      agent_type: agentType,
      action_taken: task.slice(0, 80),
      output_summary: JSON.stringify(output.output).slice(0, 200),
      confidence: output.confidence,
      rationale: output.rationale,
      status: output.status,
      latency_ms: Date.now() - start,
      recovery_used: 0,
      human_involved: 0,
    });

    for (const tc of output.tool_calls) {
      const toolResult = await executeTool(tc.tool, tc.params, context);
      output.output[tc.tool + "_result"] = toolResult;
      
      const isSuccess = toolResult.success;
      if (!isSuccess && toolResult.error?.includes('TOOL_UNAVAILABLE')) {
         throw new Error(toolResult.error);
      }

      await logAndEmit({
        workflow_id: context.workflow_id,
        step_number: context.current_step,
        agent_type: agentType,
        action_taken: "tool:" + tc.tool,
        tool_used: tc.tool,
        output_summary: JSON.stringify(toolResult).slice(0, 200),
        confidence: 1,
        rationale: "Tool execution",
        status: isSuccess ? "success" : "failed",
        latency_ms: 0,
        recovery_used: 0,
        human_involved: 0,
      });

      if (!isSuccess) {
         output.status = "failed";
         output.errors.push(toolResult.error || "Unknown tool error");
      }
    }

    return output;
  } catch (err: any) {
    await logAndEmit({
      workflow_id: context.workflow_id,
      step_number: context.current_step,
      agent_type: agentType,
      action_taken: task.slice(0, 80),
      status: "failed",
      error_message: err.message,
      latency_ms: Date.now() - start,
      recovery_used: 0,
      human_involved: 0,
    });
    throw err;
  }
}
