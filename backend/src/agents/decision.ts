import { runAgent, callGemini } from './base';
export const runDecision = (task: string, context: any) => runAgent('decision', task, context);
export { runAgent };
