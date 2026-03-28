import { extractJSON } from './agents/base';

console.log('--- extractJSON Verification ---');
const in1 = '{"status":"ok"}';
const in2 = '```json\n{"status":"ok"}\n```';
const in3 = 'Here is the result: {"status":"ok"} done.';

console.log('Test 1 ok?', JSON.stringify(JSON.parse(extractJSON(in1))) === JSON.stringify({"status":"ok"}));
console.log('Test 2 ok?', JSON.stringify(JSON.parse(extractJSON(in2))) === JSON.stringify({"status":"ok"}));
console.log('Test 3 ok?', JSON.stringify(JSON.parse(extractJSON(in3))) === JSON.stringify({"status":"ok"}));
