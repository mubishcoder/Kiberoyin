import { PUBLIC_ROOMS } from '../src/data/roomsPublic.ts';

export interface ServerRoomData {
  id: number;
  title: string;
  prompt: string;
  displayCode?: string;
  note?: string;
  canonicalAnswer: string;
  acceptedAnswers: string[];
  hintGuidance: string;
  unlockLog: string;
  wrongHints: string[];
}

const SERVER_ANSWERS: Record<number, Omit<ServerRoomData, 'id' | 'title' | 'prompt' | 'displayCode' | 'note'>> = {
  1: {
    canonicalAnswer: 'KOD',
    acceptedAnswers: ['kod', 'k o d'],
    hintGuidance:
      "Bu ASCII ikkilik kodi. Har bir 8-bitli qism bitta katta harfga teng: 01001011 = 75, 01001111 = 79, 01000100 = 68. Foydalanuvchiga 64 ga kichik bitlar (8, 4, 2, 1) qo'shish orqali hisoblashni eslating. Hech qachon 'KOD' javobini yoki barcha uch harfni to'g'ridan-to'g'ri aytmang.",
    unlockLog: 'ASCII dekodlash tasdiqlandi. A-sektor eshigi ochildi — Sovutish yo\'lagiga o\'tildi.',
    wrongHints: [
      'Xato. Bitlarning o\'rnini tekshiring: o\'ngdan chapga 1, 2, 4, 8, 16, 32, 64.',
      'Qulf ochilmadi. Uchala bayt ham 0100 (64) dan boshlanadi — qolgan 4 ta bitni qo\'shib ko\'ring.',
    ],
  },
  2: {
    canonicalAnswer: 'SERVER',
    acceptedAnswers: ['server'],
    hintGuidance:
      "Bu Sezar shifri (+3). Har bir harfdan ingliz alifbosida 3 ta orqaga qaytiladi: V -> S, H -> E, U -> R. Foydalanuvchiga faqat birinchi harf (V -> S) qanday ochilishini ko'rsatib, qolganlarini o'zi topishga undang. To'liq javobni hech qachon yozmang.",
    unlockLog: 'Shifr kaliti mos keldi. B-sektor eshigi ochildi — Xavfsizlik devoriga yetib kelindi.',
    wrongHints: [
      'Xato. Ingliz alifbosida orqaga 3 qadam siljitib ko\'ring.',
      'Shifr noto\'g\'ri yechildi. Oxirgi harf U va uchinchi harf U bir xil harfga aylanadi.',
    ],
  },
  3: {
    canonicalAnswer: '443',
    acceptedAnswers: ['443', 'port 443', 'port443', 'https 443'],
    hintGuidance:
      "Bu HTTPS protokolining standart TCP porti. HTTP 80-portda ishlaydi, HTTPS esa 4 bilan boshlanadigan va 3 bilan tugaydigan uch xonali mashhur portda ishlaydi. '443' sonini to'g'ridan-to'g'ri yozmang.",
    unlockLog: 'Tarmoq porti ochildi. C-sektor xavfsizlik devori chetlab o\'tildi.',
    wrongHints: [
      'Xato. Bu TLS/SSL orqali himoyalangan veb-ulanishlarning standart porti.',
      'Port rad etildi. Javob 4 bilan boshlanadigan uch xonali raqam.',
    ],
  },
  4: {
    canonicalAnswer: '42',
    acceptedAnswers: ['42', 'qirq ikki'],
    hintGuidance:
      "Ketma-ketlikdagi farqlar: 2->6 (+4), 6->12 (+6), 12->20 (+8), 20->30 (+10). Keyingi farq +12 bo'ladi (yoki n×(n+1) formulasi: 1×2, 2×3, ... 6×7). '42' sonini to'g'ridan-to'g'ri aytmasdan, faqat oxirgi qadam farqini qanday topishni tushuntiring.",
    unlockLog: 'Quvvat balansi tiklandi. D-sektor generator bloki ishga tushdi.',
    wrongHints: [
      'Xato. Qo\'shni sonlar orasidagi farqlarning o\'zi 4, 6, 8, 10... bo\'lib o\'smoqda.',
      'Kuchlanish mos kelmadi. 30 ga navbatdagi juft sonni qo\'shib ko\'ring.',
    ],
  },
  5: {
    canonicalAnswer: 'RAM',
    acceptedAnswers: ['ram', 'tezkor xotira', 'operativ xotira', 'dram'],
    hintGuidance:
      "Bu kompyuterning operativ (tezkor) xotirasi — inglizcha 'Random Access Memory' qisqartmasi. Elektr o'chsa undagi ma'lumotlar yo'qoladi (volatile). 'RAM' qisqartmasini to'g'ridan-to'g'ri yozmang, balki uning to'liq vazifasi va birinchi harfi haqida yumshoq ishora bering.",
    unlockLog: 'Asosiy chiqish qulfi ochildi! Tashqi eshik muvaffaqiyatli ochildi.',
    wrongHints: [
      'Xato. Doimiy disk (SSD/HDD) emas — elektr o\'chganda tozalanadigan vaqtinchalik xotira haqida o\'ylang.',
      'Qulf ochilmadi. Bu atama o\'zbek tilida "operativ xotira" deb ham ataladi.',
    ],
  },
};

export function getServerRoom(roomId: number): ServerRoomData | null {
  const pub = PUBLIC_ROOMS.find((r) => r.id === roomId);
  const priv = SERVER_ANSWERS[roomId];
  if (!pub || !priv) return null;
  return {
    id: pub.id,
    title: pub.title,
    prompt: pub.prompt,
    displayCode: pub.displayCode,
    note: pub.note,
    ...priv,
  };
}

export function normalizeAnswer(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/['ʻʼ`´’]/g, "'")
    .replace(/\s+/g, ' ');
}

export function checkRoomAnswer(roomId: number, rawInput: string): boolean {
  const room = getServerRoom(roomId);
  if (!room) return false;
  const normalized = normalizeAnswer(rawInput);
  if (!normalized) return false;
  return room.acceptedAnswers.some((accepted) => normalizeAnswer(accepted) === normalized);
}
