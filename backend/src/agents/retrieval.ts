import { runAgent, callGemini } from './base';
export const runRetrieval = (task: string, context: any) => runAgent('retrieval', task, context);
export { runAgent };
