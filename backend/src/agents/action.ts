import { runAgent, callGemini } from './base';
export const runAction = (task: string, context: any) => runAgent('action', task, context);
export { runAgent };
