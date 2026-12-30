import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { PUBLIC_ROOMS } from './src/data/roomsPublic.ts';
import { checkRoomAnswer, getServerRoom } from './server/puzzles.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const app = express();
app.use(express.json({ limit: '64kb' }));

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

app.get('/api/rooms', (_req, res) => {
  res.json({ rooms: PUBLIC_ROOMS });
});

app.post('/api/check', (req, res) => {
  const roomId = Number(req.body?.roomId);
  const answer = typeof req.body?.answer === 'string' ? req.body.answer : '';
  const wrongCount = Number(req.body?.wrongCount) || 0;

  if (!Number.isInteger(roomId) || roomId < 1 || roomId > PUBLIC_ROOMS.length) {
    res.status(400).json({ error: 'Noto\'g\'ri eshik raqami.' });
    return;
  }

  const room = getServerRoom(roomId);
  if (!room) {
    res.status(404).json({ error: 'Eshik topilmadi.' });
    return;
  }

  if (!answer.trim()) {
    res.status(400).json({ error: 'Javob maydoni bo\'sh bo\'lishi mumkin emas.' });
    return;
  }

  const correct = checkRoomAnswer(roomId, answer);
  if (correct) {
    res.json({
      correct: true,
      message: `TO'G'RI: "${answer.trim().toUpperCase()}" qabul qilindi.`,
      unlockLog: room.unlockLog,
    });
    return;
  }

  const feedback = room.wrongHints[Math.min(wrongCount, room.wrongHints.length - 1)];
  res.json({
    correct: false,
    message: feedback,
  });
});

app.post('/api/hint', async (req, res) => {
  const roomId = Number(req.body?.roomId);
  const previousHintsRaw = Array.isArray(req.body?.previousHints) ? req.body.previousHints : [];
  const previousAttemptsRaw = Array.isArray(req.body?.previousAttempts) ? req.body.previousAttempts : [];

  const previousHints = previousHintsRaw
    .filter((item: unknown): item is string => typeof item === 'string')
    .slice(0, 5)
    .map((h: string) => h.slice(0, 300));

  const previousAttempts = previousAttemptsRaw
    .filter((item: unknown): item is string => typeof item === 'string')
    .slice(-5)
    .map((a: string) => a.slice(0, 80));

  const room = getServerRoom(roomId);
  if (!room) {
    res.status(400).json({ error: 'Noto\'g\'ri eshik raqami.' });
    return;
  }

  const ai = getAiClient();
  if (!ai) {
    res.status(503).json({
      error: "AI yordamchisi hozircha sozlanmagan. GEMINI_API_KEY qiymatini tekshiring.",
    });
    return;
  }

  const hintLevel = previousHints.length + 1;
  const userPrompt = [
    `Eshik: ${room.id}-eshik (${room.title})`,
    `Topishmoq: ${room.prompt}`,
    room.displayCode ? `Kod / ifoda: ${room.displayCode}` : '',
    room.note ? `Qo'shimcha izoh: ${room.note}` : '',
    `To'g'ri javob (O'QUVCHIGA HECH QACHON AYTILMASIN!): ${room.canonicalAnswer}`,
    `Ishora strategiyasi: ${room.hintGuidance}`,
    previousAttempts.length > 0
      ? `Foydalanuvchining oxirgi noto'g'ri urinishlari: ${previousAttempts.join(', ')}`
      : "Foydalanuvchi hali urinish kiritmagan.",
    previousHints.length > 0
      ? `Oldin berilgan ishoralar (bularni takrorlama!): ${previousHints.join(' | ')}`
      : 'Bu birinchi ishora.',
    `Ishora darajasi: ${hintLevel} (1 = juda yumshoq yo'naltirish, 2 = biroz aniqroq usul, 3+ = yechim yo'lini bosqichma-bosqich tushuntirish, lekin baribir to'g'ri javobni yozmaslik).`,
  ]
    .filter(Boolean)
    .join('\n');

  const systemInstruction =
    "Sen virtual server xonasidagi o'zbek tilida gaplashuvchi aqlli terminal yordamchisisan. " +
    "Foydalanuvchiga mantiqiy jumboqni yechishi uchun faqat 1-2 ta qisqa, tushunarli va do'stona jumlada ishora ber. " +
    "MUHIM QOIDA: To'g'ri javobni HECH QACHON to'g'ridan-to'g'ri yozma, harflab aytma va shifrdan to'liq yechib berma. " +
    "Faqat to'g'ri o'zbek tilida (lotin yozuvida) javob ber, markdown sarlavhalarsiz, oddiy matn shaklida.";

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: userPrompt,
      system_instruction: systemInstruction,
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const text = interaction.output_text?.trim();
    if (!text) {
      res.status(502).json({
        error: "AI javob qaytarmadi. Bir ozdan so'ng qayta urinib ko'ring.",
      });
      return;
    }

    res.json({ hint: text });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    const lower = message.toLowerCase();
    console.error('[api/hint] Gemini error:', message);

    if (lower.includes('403') || lower.includes('permission_denied') || lower.includes('api_key_invalid')) {
      res.status(500).json({
        error: "API kalitida xatolik yuz berdi. Settings > Secrets bo'limida kalitni tekshiring.",
      });
      return;
    }

    if (lower.includes('429') || lower.includes('resource_exhausted') || lower.includes('quota')) {
      res.status(429).json({
        error: "AI so'rovlar chegarasi tugadi. Bir oz kutib, qayta urinib ko'ring.",
      });
      return;
    }

    res.status(500).json({
      error: "AI yordamchisiga ulanib bo'lmadi. Qayta urinib ko'ring.",
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, '..', 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Serverdan Qochish serveri http://localhost:${PORT} manzilida ishlamoqda`);
  });
}

startServer().catch((err) => {
  console.error('Serverni ishga tushirishda xatolik:', err);
  process.exit(1);
});
