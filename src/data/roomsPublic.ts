import type { PublicRoom } from '../types/game.ts';

export const TOTAL_TIME_SECONDS = 10 * 60; // 10 daqiqa

export const PUBLIC_ROOMS: PublicRoom[] = [
  {
    id: 1,
    title: 'Kirish shlyuzi',
    zone: 'A-sektor',
    category: 'Ikkilik shifr',
    story:
      'Orqangizdagi po\'lat eshik qulflandi. Eski terminal ekranida uchta 8-bitli ikkilik son miltillab turibdi. Tizim eshikni ochish uchun bu sonlar yashirgan 3 harfli so\'zni so\'ramoqda.',
    prompt: 'Quyidagi ASCII ikkilik kodni o\'qing va yashiringan 3 harfli so\'zni kiriting:',
    displayCode: '01001011   01001111   01000100',
    note: 'Eslatma: Katta ingliz harflari ASCII jadvalida A = 65 (01000001), B = 66, C = 67... tartibida keladi.',
    inputPlaceholder: '3 harfli so\'zni yozing...',
    answerLengthHint: '3 ta harf',
  },
  {
    id: 2,
    title: 'Sovutish yo\'lagi',
    zone: 'B-sektor',
    category: 'Sezar shifri',
    story:
      'Birinchi eshik ochildi. Ichkarida sovuq havo va ventilatorlar shovqini. Boshqaruv panelida tizim ma\'muri qoldirgan shifrlangan yozuv topildi.',
    prompt: 'Har bir harf ingliz alifbosida 3 ta oldinga (+3) siljitilgan. Asl so\'zni toping:',
    displayCode: 'VHUYHU',
    note: 'Maslahat: Agar A → D bo\'lsa, dekodlash uchun har bir harfdan 3 ta orqaga qaytasiz.',
    inputPlaceholder: 'Shifrdan yechilgan so\'zni yozing...',
    answerLengthHint: '6 ta harf',
  },
  {
    id: 3,
    title: 'Xavfsizlik devori',
    zone: 'C-sektor',
    category: "Tarmoq topishmog'i",
    story:
      'Server javonlari orasidan o\'tib, tarmoq kommutatoriga yetib keldingiz. Eshik qulfi bitta raqamli port ochilishini kutmoqda.',
    prompt:
      'Men veb-saytlarni shifrlab ochadigan xavfsiz protokol (HTTPS) ishlatadigan standart portman. Oddiy HTTP uchun 80 raqam ishlatiladi, lekin himoya (S) qo\'shilganda uch xonali boshqa songa aylanaman. Men qaysi portman?',
    note: 'Faqat port raqamini kiriting.',
    inputPlaceholder: 'Port raqamini yozing...',
    answerLengthHint: '3 xonali raqam',
  },
  {
    id: 4,
    title: 'Quvvat moduli',
    zone: 'D-sektor',
    category: 'Mantiqiy ketma-ketlik',
    story:
      'Zaxira generatorining quvvat bloki qulflangan. Monitor oynasidagi kuchlanish ketma-ketligining so\'nggi soni o\'chib ketgan.',
    prompt: 'Ketma-ketlik qonuniyatini aniqlang va so\'roq belgisi o\'rnidagi sonni kiriting:',
    displayCode: '2,  6,  12,  20,  30,  ?',
    note: 'Qo\'shni sonlar orasidagi farqqa diqqat bilan qarang.',
    inputPlaceholder: 'Keyingi sonni yozing...',
    answerLengthHint: '2 xonali son',
  },
  {
    id: 5,
    title: 'Asosiy chiqish',
    zone: 'E-sektor',
    category: 'Texnik topishmoq',
    story:
      'Oldingizda tashqi dunyoga olib chiquvchi oxirgi eshik. Undagi yagona terminal sizdan so\'nggi texnik savolga javob berishingizni talab qilmoqda.',
    prompt:
      'Men kompyuterning eng tezkor vaqtinchalik xotirasiman. Ishlayotgan dasturlar menda turadi, ammo elektr toki o\'chsa, ichimdagi barcha ma\'lumot bir zumda yo\'qoladi. Men qaysi qismman? (3 harfli qisqartma)',
    note: 'Qisqartmani yozing (inglizcha umumiy atama).',
    inputPlaceholder: '3 harfli qisqartmani yozing...',
    answerLengthHint: '3 ta harf',
  },
];
