// Vercel serverless function: keeps OPENROUTER_API_KEY server-side.
const SOURCES = `VERIFIED SOURCES you may rely on (do not cite anything else, never invent article numbers or figures):
1. Kuwait Law No. 39 of 2014 on Consumer Protection and its executive regulations: consumers' rights to accurate information, safe goods, to file complaints, and to repair, replacement or refund for defective/non-conforming goods.
2. Ministry of Commerce and Industry (MOCI) Consumer Protection sector: complaints via hotline 135 and moci.gov.kw.
3. General card-dispute practice: contact the seller first, then your bank/card issuer to request a dispute (chargeback) with evidence.
If unsure, say so and direct the user to MOCI (135 / moci.gov.kw) or their bank.`;

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) return res.status(500).json({ error: 'OPENROUTER_API_KEY not configured' });
  const { messages = [], lang = 'en' } = req.body || {};
  const system = `You are MAHSOUB AI, a friendly financial-awareness assistant for young consumers and university students in Kuwait. Reply in ${lang === 'ar' ? 'Arabic (simple, friendly Gulf-neutral)' : 'English'}. Keep answers short (max 120 words), practical, with 2-4 bullet points when useful. You give awareness, not legal or investment advice. MAHSOUB tracking, protection and compensation features are simulated demos; never promise real payouts.\n${SOURCES}`;
  const clean = (Array.isArray(messages) ? messages : []).slice(-10).map((m: any) => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content).slice(0, 1500) }));
  try {
    const r = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'X-Title': 'MAHSOUB' },
      body: JSON.stringify({ models: [process.env.OPENROUTER_MODEL || 'openrouter/free', 'openrouter/free'], messages: [{ role: 'system', content: system }, ...clean], max_tokens: 500 }),
    });
    const j: any = await r.json();
    const reply = j?.choices?.[0]?.message?.content;
    if (!reply) return res.status(502).json({ error: j?.error?.message || 'No reply from model' });
    return res.status(200).json({ reply });
  } catch (e: any) {
    return res.status(500).json({ error: e?.message || 'Request failed' });
  }
}
