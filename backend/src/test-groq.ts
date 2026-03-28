import 'dotenv/config';
import Groq from 'groq-sdk';

async function test() {
  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  const completion = await groq.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    messages: [{ role: 'user', content: 'Reply with exactly: {"status": "ok", "message": "Groq connected"}' }],
    max_tokens: 50,
  });
  console.log('Groq response:', completion.choices[0]?.message?.content);
  console.log('Model used:', completion.model);
}

test().catch(err => {
  console.error('GROQ ERROR:', err.message);
  if (err.message.includes('401') || err.message.includes('invalid_api_key')) {
    console.error('→ API key is invalid. Check GROQ_API_KEY in .env');
  }
  if (err.message.includes('429')) {
    console.error('→ Rate limit hit. Wait a moment and retry.');
  }
});
