import { runAgent, callGemini } from './base';
export const runVerifier = (task: string, context: any) => runAgent('verifier', task, context);
export { runAgent };
