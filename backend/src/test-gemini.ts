import 'dotenv/config';
import { GoogleGenerativeAI } from '@google/generative-ai';

async function test() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
    generationConfig: { responseMimeType: 'application/json', maxOutputTokens: 100 }
  });
  const result = await model.generateContent(
    'Return this JSON: {"status": "ok", "message": "Gemini connected"}'
  );
  console.log('Gemini response:', result.response.text());
}

test().catch(err => {
  console.error('GEMINI ERROR:', err.message);
  if (err.message.includes('API_KEY_INVALID')) console.error('→ Check your GEMINI_API_KEY in .env');
  if (err.message.includes('quota')) console.error('→ You have hit the free tier limit. Wait 1 minute.');
});
