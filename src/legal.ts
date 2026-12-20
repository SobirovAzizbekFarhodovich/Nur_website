import { type Lang, toCyrillic } from './i18n'

/*
 * The three legal pages. They describe what the app and the server actually do; check the
 * backend before changing a claim. Sources (main repo, 2026-11-20):
 *   - recitation_sessions keeps every check's transcript + feedback (ws/recitation.go
 *     updateSessionResult); audio only passes through the Redis stream.
 *   - "wrong result" reports keep audio + texts (httpapi/recitation_reports.go, no pruning).
 *   - AI answer reports ("Xabar berish" in the chat, since 2026-11-21): ai_answer_reports keeps
 *     question, answer, sources, reason, comment per user (httpapi/ai_reports.go, migration
 *     009); no pruning, ON DELETE CASCADE with the user.
 *   - Owner test accounts: RECITATION_RECORD_USER_IDS, pruned after
 *     RECITATION_RECORDINGS_KEEP_DAYS (30).
 *   - AI memory: ai/rag rag:history:<uid>, last 20 messages, 7-day TTL; answer cache 24 h;
 *     questions are not written to spiritual_queries. Name + gender go to Gemini.
 *   - Site demo: httpapi/public_ask.go, per-IP day counter (26 h TTL), 24 h answer cache.
 *   - Logs: nginx + gin access logs (IP), docker json-file rotation (10 MB x 3).
 *   - Backups: deploy/backup.sh RETAIN_DAYS (14) — the pages promise at most 30 days.
 * {email} is replaced with CONTACT_EMAIL (src/contact.ts) when the page is rendered.
 */

export type LegalSection = { h: string; p?: string[]; list?: string[]; ordered?: boolean }
export type LegalDoc = { title: string; updated: string; intro: string; sections: LegalSection[] }
export type LegalId = 'privacy' | 'terms' | 'delete-account'

export const LEGAL_IDS: LegalId[] = ['privacy', 'terms', 'delete-account']
/** Last substantive change of each page, for the sitemap. */
export const LEGAL_UPDATED: Record<LegalId, string> = {
  privacy: '2026-12-20',
  terms: '2026-12-13',
  'delete-account': '2026-12-13',
}

type Docs = Record<LegalId, LegalDoc>

const uz: Docs = {
  privacy: {
    title: 'Maxfiylik siyosati',
    updated: 'Oxirgi yangilanish: 2026-yil 20-dekabr',
    intro:
      "Bu siyosat Noorain Android va iOS ilovalari hamda noorain.uz sayti qaysi ma'lumotlarni oladi, nima uchun, qayerda va qancha muddat saqlaydi hamda ularni qanday o'chirish mumkinligini tushuntiradi. Biz faqat ilova ishlashi uchun kerak bo'lgan ma'lumotni olamiz va uni hech qachon sotmaymiz.",
    sections: [
      {
        h: "Qaysi ma'lumotlarni olamiz va nima uchun",
        list: [
          "Hisob: ismingiz, email manzilingiz, parolingiz (faqat qaytarib bo'lmaydigan xesh ko'rinishida) va tanlagan tilingiz — hisobingizga kirish va sozlamalarni saqlash uchun. Google orqali kirsangiz, Google bizga ismingiz, email manzilingiz va hisob identifikatorini beradi.",
          "Profil (ixtiyoriy): rasmingiz, tug'ilgan yilingiz, jinsingiz, Qur'on o'qish darajangiz va maqsadingiz — profil sahifasida ko'rsatish uchun. Rasm yuklanganda qayta kodlanadi, shuning uchun undagi joylashuv kabi metama'lumotlar o'chadi; rasm faqat sizga ko'rinadi.",
          "AI yordamchiga savollaringiz — javob tayyorlash uchun serverimizga yuboriladi. Yordamchi suhbatni davom ettira olishi uchun server suhbatning oxirgi 20 ta xabarini oxirgi xabaringizdan keyin 7 kun saqlaydi. Savollaringizning bundan uzoqroq tarixini saqlamaymiz.",
          "«Xabar berish» (AI javobi haqida): javobni noto'g'ri yoki nomaqbul deb xabar bersangiz, savolingiz, o'sha javob va uning manbalari, tanlagan sababingiz va izohingiz hisobingizga bog'lab saqlanadi. Ularni javoblarni yaxshilash uchun faqat Noorain jamoasining vakolatli a'zolari ko'rib chiqadi.",
          "Tilovat tekshiruvi: o'qiyotganingizda ovozingiz real vaqtda tekshirish uchun serverimizga uzatiladi. Ovoz qisqa muddatli ishlov navbatidan o'tadi va yozuv sifatida saqlanmaydi. Har bir tekshiruv natijasi esa hisobingizga bog'lab saqlanadi: sura va oyat, tekshiruv eshitgan matn, qaysi so'zlar to'g'ri, xato yoki tushib qolgani va vaqt.",
          "Tilovat natijalari: har bir oyat bo'yicha so'zlar soni, to'g'ri, xato va tushib qolgan so'zlar soni, rejim va sana — telefonni almashtirsangiz tiklanishi uchun hisobingizga zaxiralanadi.",
          "«Natija noto'g'ri» xabari: uni o'zingiz yuborsangiz va rozilik bersangizgina, o'sha tilovatning ovoz yozuvi kutilgan matn, eshitilgan matn, ilova versiyasi va izohingiz bilan birga tekshiruvni yaxshilash uchun saqlanadi. Ularni faqat Noorain jamoasining vakolatli a'zolari tinglaydi.",
          "Bundan boshqa ovoz yozuvlari faqat Noorain jamoasining o'z sinov hisoblaridan saqlanadi va 30 kundan keyin o'chiriladi. Boshqa foydalanuvchilarning tilovati yozib olinmaydi.",
          "Texnik ma'lumotlar: ilova yoki sayt serverga ulanganda server jurnallariga IP manzilingiz, vaqt, so'ralgan manzil, javob holati va brauzer yoki ilova turi yoziladi. Ular xavfsizlik (masalan, so'rovlar sonini cheklash) va nosozliklarni topish uchun kerak.",
          "Saytdagi «Hoziroq sinab ko'ring» oynasi: yozgan savolingiz javob tayyorlash uchun serverimizga va Google Gemini'ga hech qanday hisob ma'lumotisiz yuboriladi. Kuniga 3 ta savol cheklovi uchun server o'sha kun davomida IP manzil bo'yicha savollar sonini sanaydi.",
          "Sayt tanlagan tilingizni brauzeringizning lokal xotirasida eslab qoladi. Saytning o'zi cookie fayllarni o'rnatmaydi va unda reklama yo'q. Tashriflar sonini bilish uchun Cloudflare Web Analytics ishlatiladi: u cookie o'rnatmaydi, sizni boshqa saytlarda kuzatmaydi va faqat umumiy sonlarni (sahifa ko'rishlar, davlat, qurilma turi, qaysi saytdan kelingani) ko'rsatadi.",
        ],
      },
      {
        h: "Telefoningizda qoladigan ma'lumotlar",
        p: [
          "Qulf ekrani foni telefoningizning o'zida tayyorlanadi. Saqlangan oyatlar, eslatmalar, ilova sozlamalari va yuklab olingan tarjimalar telefonda saqlanadi va serverga yuborilmaydi.",
        ],
      },
      {
        h: "Ma'lumotlarni yana kim qayta ishlaydi",
        list: [
          "Google (Gemini): AI javobini tayyorlash uchun savolingiz, suhbatdagi oldingi bir necha xabar, ismingiz va jinsingiz (sizga to'g'ri murojaat qilish uchun), Qur'on o'qish darajangiz (javobni darajangizga moslash uchun) hamda mos manba parchalari Google kompaniyasining Gemini sun'iy intellekt xizmatiga yuboriladi. Email manzilingiz, rasmingiz, tug'ilgan yilingiz va ovozingiz yuborilmaydi. Saytdagi sinov savollari hech qanday shaxsiy ma'lumotsiz yuboriladi.",
          "Amazon Web Services (AWS): serverlarimiz AWS'ning Germaniyadagi (Frankfurt) ma'lumotlar markazida joylashgan.",
          "Cloudflare: noorain.uz saytini yetkazib beradi va hujumlardan himoya qiladi; buning uchun sayt tashrifchilarining IP manzili va so'rov ma'lumotlarini qayta ishlaydi va himoya uchun zarur cookie fayllarni o'rnatishi mumkin; Web Analytics orqali tashriflar sonini cookie'siz sanaydi.",
          "Email yuborish xizmati (Resend): sizga xat yuborganimizda (masalan, parolni tiklash uchun) email manzilingiz va xat shu xizmat orqali yetkaziladi.",
        ],
        p: ["Ilovada reklama, reklama kuzatuvchilari va analitika vositalari yo'q. Ma'lumotlaringizni sotmaymiz va reklama uchun ishlatmaymiz."],
      },
      {
        h: 'Saqlash joyi va himoya',
        p: [
          "Serverlarimiz Amazon Web Services'ning Germaniyadagi (Frankfurt) ma'lumotlar markazida joylashgan, ya'ni ma'lumotlaringiz O'zbekistondan tashqarida, Yevropa Ittifoqida saqlanadi.",
          "Ilova va sayt server bilan faqat shifrlangan HTTPS aloqa orqali ishlaydi. Parollar va kirish tokenlari faqat xesh ko'rinishida saqlanadi. Ma'lumotlarga faqat Noorain jamoasining vakolatli a'zolari, ishi uchun kerak bo'lgan darajada kira oladi.",
        ],
      },
      {
        h: 'Qancha muddat saqlaymiz',
        list: [
          "Hisob, profil, tilovat va tekshiruv natijalari — hisobingizni o'chirguningizcha.",
          "«Natija noto'g'ri» xabarlari va ularning yozuvlari — hisobingizni o'chirguningizcha yoki kerak bo'lmay qolganda undan oldinroq.",
          "AI javoblari haqidagi xabarlar — hisobingizni o'chirguningizcha.",
          "AI suhbati xotirasi — oxirgi 20 ta xabar, oxirgi xabaringizdan keyin 7 kun.",
          "Ko'p beriladigan savollarga tayyorlangan AI javoblari — 24 soatgacha, hisobingizga bog'lanmagan holda.",
          'Saytdagi sinov savollari hisoblagichi — bir kungacha.',
          "Server jurnallari — xavfsizlik va nosozliklarni topish uchun qisqa muddat; eski yozuvlar avtomatik ravishda o'chib boradi.",
          "Ma'lumotlar bazasining shifrlangan zaxira nusxalari — 30 kundan oshmaydi.",
          'Jamoa sinov hisoblaridagi ovoz yozuvlari — 30 kun.',
        ],
      },
      {
        h: 'Huquqlaringiz',
        p: [
          "Siz ma'lumotlaringiz nusxasini so'rashingiz, ularni tuzatishingiz (profilni ilovada o'zingiz o'zgartira olasiz), yuborgan «natija noto'g'ri» xabaringizni yoki AI javobi haqidagi xabaringizni o'chirishni so'rashingiz yoki hisobingizni butunlay o'chirishingiz mumkin. Hisobni ilovaning o'zida o'chirish mumkin: Sozlamalar → Hisobni o'chirish. Batafsil — «Hisobni o'chirish» sahifasida.",
          "So'rovlarga 30 kun ichida javob beramiz. Shuningdek, shaxsiy ma'lumotlarni himoya qilish bo'yicha vakolatli davlat organiga shikoyat qilishingiz mumkin.",
        ],
      },
      { h: "Bog'lanish", p: ["Savol va so'rovlar uchun: {email}."] },
      {
        h: "O'zgarishlar",
        p: ["Siyosat o'zgarsa, yangi matnni shu sahifada yangilanish sanasi bilan e'lon qilamiz; muhim o'zgarishlar haqida Telegram kanalimizda ham xabar beramiz."],
      },
    ],
  },
  terms: {
    title: 'Foydalanish shartlari',
    updated: 'Oxirgi yangilanish: 2026-yil 13-dekabr',
    intro: 'Noorain ilovasi va noorain.uz saytidan foydalanib, siz quyidagi shartlarga rozilik bildirasiz.',
    sections: [
      {
        h: 'Xizmat',
        p: [
          "Noorain — Qur'on o'qish, qulf ekranida oyat ko'rsatish, AI yordamchi va tilovat tekshiruvi imkoniyatlariga ega ilova. Xizmat «boricha» taqdim etiladi va vaqti-vaqti bilan o'zgarishi mumkin.",
        ],
      },
      {
        h: 'AI javoblari',
        p: [
          "AI yordamchi javoblari manbalarga tayanadi, lekin xato bo'lishi mumkin. Ular fatvo emas va olim maslahatining o'rnini bosmaydi. Diniy hukm talab qiladigan masalada ishonchli olimga murojaat qiling.",
        ],
      },
      {
        h: 'Tilovat tekshiruvi',
        p: [
          "Tekshiruv nutqni avtomatik tanib olishga asoslangan va xato qilishi mumkin. Uni ustoz bilan o'qishning o'rniga emas, mashq uchun yordamchi sifatida ishlating.",
        ],
      },
      {
        h: "Qur'on matni va tarjimalar",
        p: [
          "Arabcha matn va tarjimalar ishonchli ochiq manbalardan, jumladan QuranEnc'dan olingan va o'zgartirilmagan. Tarjima — Qur'on ma'nolarining tarjimasi, Qur'onning o'zi emas.",
        ],
      },
      {
        h: 'Hisobingiz',
        p: [
          "Hisob ma'lumotlaringiz to'g'ri bo'lishi va kirish ma'lumotlaringizni boshqalarga bermasligingiz kerak. Xizmatdan noqonuniy yoki boshqalarga zarar yetkazadigan maqsadda foydalanish taqiqlanadi; bunday holda hisob to'xtatilishi mumkin. Hisobingizni istalgan vaqtda o'chirishingiz mumkin.",
        ],
      },
      {
        h: 'Javobgarlik',
        p: ["Qonun ruxsat bergan darajada, xizmatdan foydalanish natijasida yuzaga kelgan bilvosita zarar uchun javobgar emasmiz."],
      },
      {
        h: "O'zgarishlar va bog'lanish",
        p: ["Shartlar o'zgarsa, shu sahifada e'lon qilamiz. Savollar uchun: {email}."],
      },
    ],
  },
  'delete-account': {
    title: "Hisobni o'chirish",
    updated: 'Oxirgi yangilanish: 2026-yil 13-dekabr',
    intro:
      "Noorain hisobingizni va unga bog'liq ma'lumotlarni istalgan vaqtda ilovaning o'zida yoki bizga yozib o'chirishingiz mumkin. Sabab ko'rsatish shart emas.",
    sections: [
      {
        h: 'Ilovada',
        ordered: true,
        list: [
          'Noorain ilovasini oching va hisobingizga kiring.',
          "Sozlamalar → Hisobni o'chirish bandini tanlang.",
          "Tasdiqlang. Hisobingiz va undagi ma'lumotlar serverdan darhol o'chiriladi, siz esa hisobdan chiqasiz.",
        ],
      },
      {
        h: 'Ilovasiz: email orqali',
        ordered: true,
        list: [
          "Ro'yxatdan o'tgan email manzilingizdan {email} manziliga yozing.",
          "Noorain hisobingizni o'chirishni so'rang.",
          "Boshqa manzildan yozsangiz, hisobingizni boshqa hech kim o'chira olmasligi uchun avval hisobingizning email manziliga tasdiqlash xati yuboramiz.",
        ],
        p: ["So'rov 30 kun ichida (odatda ancha tezroq) bajariladi va natijasini sizga xabar qilamiz."],
      },
      {
        h: "Nima o'chiriladi",
        list: [
          "Hisob: ism, email, parol xeshi, til sozlamasi, Google orqali kirish bog'lanishi (bo'lsa) va barcha kirish seanslari.",
          "Profil: rasm, tug'ilgan yil, jins, Qur'on o'qish darajasi va maqsad.",
          "Tilovat: serverdagi barcha tekshiruv natijalari (eshitilgan matn va xatolar) va oyatlar bo'yicha natijalaringiz.",
          "Siz yuborgan «natija noto'g'ri» xabarlari va ularning ovoz yozuvlari.",
          "AI javoblari haqida yuborgan xabarlaringiz (savol, javob va izoh bilan).",
          'Serverdagi AI suhbati xotirasi.',
        ],
        p: ["O'chirilgan ma'lumotlarni qayta tiklab bo'lmaydi. Keyinroq yana ro'yxatdan o'tsangiz, yangi, bo'sh hisob ochiladi."],
      },
      {
        h: 'Nima qoladi va qancha muddat',
        list: [
          "Server jurnallari (so'rovning IP manzili va vaqti; ism, savol yoki ovoz yo'q) — jurnallar almashganda avtomatik o'chib ketadi.",
          "Ma'lumotlar bazasining shifrlangan zaxira nusxalari — o'chirilgan ma'lumot ulardan nusxalar yangilanganda, 30 kun ichida yo'qoladi.",
          "Ko'p beriladigan savollarga tayyorlangan AI javoblari (sizga bog'lanmagan) — 24 soat ichida o'chadi.",
          "Qonun saqlashni talab qiladigan yozuvlar — hozircha yo'q, chunki Noorain to'lov qabul qilmaydi. Pullik imkoniyatlar paydo bo'lsa, to'lov yozuvlari soliq qonunchiligi talab qilgan muddat saqlanadi.",
        ],
      },
      {
        h: "Telefondagi ma'lumotlar",
        p: [
          "Saqlangan oyatlar, eslatmalar, sozlamalar va yuklab olingan tarjimalar telefoningizda saqlanadi. Ularni o'chirish uchun ilovani telefondan o'chiring yoki Android'da sozlamalardan ilova ma'lumotlarini tozalang.",
        ],
      },
    ],
  },
}

const ru: Docs = {
  privacy: {
    title: 'Политика конфиденциальности',
    updated: 'Последнее обновление: 20 декабря 2026 г.',
    intro:
      'Эта политика объясняет, какие данные получают приложения Noorain для Android и iOS и сайт noorain.uz, зачем, где и как долго они хранятся и как их удалить. Мы берём только то, что нужно для работы приложения, и никогда не продаём данные.',
    sections: [
      {
        h: 'Какие данные мы получаем и зачем',
        list: [
          'Аккаунт: имя, адрес электронной почты, пароль (только в виде необратимого хеша) и выбранный язык — для входа и сохранения настроек. Если вы входите через Google, Google передаёт нам ваше имя, адрес почты и идентификатор аккаунта.',
          'Профиль (по желанию): фото, год рождения, пол, уровень чтения Корана и цель — для страницы профиля. При загрузке фото перекодируется, поэтому метаданные вроде местоположения удаляются; фото видно только вам.',
          'Вопросы ИИ-помощнику — отправляются на наш сервер, чтобы подготовить ответ. Чтобы помощник понимал продолжение беседы, сервер хранит её последние 20 сообщений в течение 7 дней после вашего последнего сообщения. Более длинную историю ваших вопросов мы не храним.',
          '«Сообщить о проблеме» (об ответе ИИ): если вы отметите ответ как неверный или неуместный, ваш вопрос, этот ответ с его источниками, выбранная причина и комментарий сохраняются с вашим аккаунтом. Их просматривают только уполномоченные члены команды Noorain, чтобы улучшать ответы.',
          'Проверка чтения: пока вы читаете, голос в реальном времени передаётся на наш сервер для проверки. Звук проходит через кратковременную очередь обработки и не сохраняется как запись. Результат каждой проверки сохраняется в вашем аккаунте: сура и аят, текст, который услышала проверка, какие слова верны, ошибочны или пропущены, и время.',
          'Результаты чтения: по каждому аяту число слов, верных, ошибочных и пропущенных слов, режим и дата — сохраняются в аккаунте, чтобы восстановиться на новом телефоне.',
          'Отчёт «результат неверный»: только если вы сами его отправите и дадите согласие, аудиозапись этого чтения сохраняется вместе с ожидаемым и распознанным текстом, версией приложения и вашим комментарием, чтобы улучшить проверку. Их прослушивают только уполномоченные члены команды Noorain.',
          'Помимо этого записи голоса сохраняются только с собственных тестовых аккаунтов команды Noorain и удаляются через 30 дней. Чтение других пользователей не записывается.',
          'Технические данные: когда приложение или сайт обращаются к серверу, в журналы сервера записываются ваш IP-адрес, время, запрошенный адрес, статус ответа и тип браузера или приложения. Это нужно для безопасности (например, чтобы ограничивать число запросов) и поиска неполадок.',
          'Окно «Спросите прямо сейчас» на сайте: ваш вопрос отправляется на наш сервер и в Google Gemini без каких-либо данных аккаунта. Чтобы соблюдать лимит 3 вопроса в день, сервер в течение этого дня считает вопросы по IP-адресу.',
          'Сайт запоминает выбранный язык в локальном хранилище вашего браузера. Сам сайт не устанавливает cookie, рекламы на нём нет. Чтобы знать число посещений, используется Cloudflare Web Analytics: он не ставит cookie, не следит за вами на других сайтах и показывает только общие цифры (просмотры страниц, страна, тип устройства, с какого сайта пришли).',
        ],
      },
      {
        h: 'Что остаётся на телефоне',
        p: [
          'Фон экрана блокировки создаётся на самом телефоне. Сохранённые аяты, напоминания, настройки приложения и загруженные переводы хранятся на телефоне и на сервер не отправляются.',
        ],
      },
      {
        h: 'Кто ещё обрабатывает данные',
        list: [
          'Google (Gemini): чтобы подготовить ответ ИИ, ваш вопрос, несколько предыдущих сообщений беседы, имя и пол (чтобы правильно к вам обращаться), уровень чтения Корана (чтобы ответ соответствовал вашему уровню) и подходящие фрагменты источников отправляются в сервис искусственного интеллекта Gemini компании Google. Адрес почты, фото, год рождения и голос не отправляются. Вопросы с сайта отправляются без каких-либо личных данных.',
          'Amazon Web Services (AWS): наши серверы находятся в дата-центре AWS в Германии (Франкфурт).',
          'Cloudflare: доставляет сайт noorain.uz и защищает его от атак; для этого обрабатывает IP-адреса посетителей и данные запросов и может устанавливать необходимые для защиты cookie; через Web Analytics считает посещения без cookie.',
          'Сервис отправки почты (Resend): когда мы отправляем вам письмо (например, для сброса пароля), ваш адрес и письмо проходят через этот сервис.',
        ],
        p: ['В приложении нет рекламы, рекламных трекеров и инструментов аналитики. Мы не продаём ваши данные и не используем их для рекламы.'],
      },
      {
        h: 'Где хранятся данные и как они защищены',
        p: [
          'Наши серверы находятся в дата-центре Amazon Web Services в Германии (Франкфурт), то есть данные хранятся за пределами Узбекистана, в Европейском союзе.',
          'Приложение и сайт связываются с сервером только по зашифрованному соединению HTTPS. Пароли и токены входа хранятся только в виде хешей. Доступ к данным есть только у уполномоченных членов команды Noorain и только в том объёме, который нужен для работы.',
        ],
      },
      {
        h: 'Сроки хранения',
        list: [
          'Аккаунт, профиль, результаты чтения и проверок — пока вы не удалите аккаунт.',
          'Отчёты «результат неверный» и их записи — пока вы не удалите аккаунт или раньше, когда они станут не нужны.',
          'Сообщения об ответах ИИ — пока вы не удалите аккаунт.',
          'Память беседы с ИИ — последние 20 сообщений, 7 дней после вашего последнего сообщения.',
          'Готовые ответы ИИ на частые вопросы — до 24 часов, без связи с вашим аккаунтом.',
          'Счётчик вопросов на сайте — до суток.',
          'Журналы сервера — недолго, для безопасности и поиска неполадок; старые записи автоматически перезаписываются.',
          'Зашифрованные резервные копии базы данных — не дольше 30 дней.',
          'Записи голоса с тестовых аккаунтов команды — 30 дней.',
        ],
      },
      {
        h: 'Ваши права',
        p: [
          'Вы можете запросить копию своих данных, исправить их (профиль можно изменить в приложении), попросить удалить отправленный вами отчёт «результат неверный» или сообщение об ответе ИИ, или полностью удалить аккаунт. Удалить аккаунт можно прямо в приложении: «Настройки» → «Удалить аккаунт». Подробнее — на странице «Удаление аккаунта».',
          'Мы отвечаем на запросы в течение 30 дней. Вы также можете подать жалобу в уполномоченный государственный орган по защите персональных данных.',
        ],
      },
      { h: 'Связь', p: ['По вопросам и запросам: {email}.'] },
      {
        h: 'Изменения',
        p: ['Если политика изменится, мы опубликуем новый текст на этой странице с датой обновления, а о существенных изменениях сообщим и в Telegram-канале.'],
      },
    ],
  },
  terms: {
    title: 'Условия использования',
    updated: 'Последнее обновление: 13 декабря 2026 г.',
    intro: 'Пользуясь приложением Noorain и сайтом noorain.uz, вы соглашаетесь со следующими условиями.',
    sections: [
      {
        h: 'Сервис',
        p: [
          'Noorain — приложение для чтения Корана, показа аятов на экране блокировки, с ИИ-помощником и проверкой чтения. Сервис предоставляется «как есть» и может время от времени меняться.',
        ],
      },
      {
        h: 'Ответы ИИ',
        p: [
          'Ответы ИИ-помощника опираются на источники, но могут содержать ошибки. Это не фетвы, и они не заменяют совета учёного. В вопросах, требующих религиозного решения, обращайтесь к знающему учёному.',
        ],
      },
      {
        h: 'Проверка чтения',
        p: [
          'Проверка основана на автоматическом распознавании речи и может ошибаться. Используйте её как помощника для практики, а не вместо чтения с устазом.',
        ],
      },
      {
        h: 'Текст Корана и переводы',
        p: [
          'Арабский текст и переводы взяты из надёжных открытых источников, в том числе QuranEnc, и не изменялись. Перевод — это перевод смыслов Корана, а не сам Коран.',
        ],
      },
      {
        h: 'Ваш аккаунт',
        p: [
          'Данные аккаунта должны быть верными, а данные для входа нельзя передавать другим. Запрещено использовать сервис в незаконных целях или во вред другим; в таком случае аккаунт может быть заблокирован. Вы можете удалить свой аккаунт в любой момент.',
        ],
      },
      {
        h: 'Ответственность',
        p: ['В пределах, допустимых законом, мы не отвечаем за косвенный ущерб, возникший при использовании сервиса.'],
      },
      {
        h: 'Изменения и связь',
        p: ['Об изменении условий мы сообщим на этой странице. По вопросам: {email}.'],
      },
    ],
  },
  'delete-account': {
    title: 'Удаление аккаунта',
    updated: 'Последнее обновление: 13 декабря 2026 г.',
    intro: 'Вы можете удалить аккаунт Noorain и связанные с ним данные в любой момент — прямо в приложении или написав нам. Указывать причину не нужно.',
    sections: [
      {
        h: 'В приложении',
        ordered: true,
        list: [
          'Откройте Noorain и войдите в аккаунт.',
          'Выберите «Настройки» → «Удалить аккаунт».',
          'Подтвердите. Аккаунт и его данные сразу удаляются с сервера, а вы выходите из аккаунта.',
        ],
      },
      {
        h: 'Без приложения: по почте',
        ordered: true,
        list: [
          'Напишите на {email} с адреса, с которым регистрировались.',
          'Попросите удалить аккаунт Noorain.',
          'Если вы пишете с другого адреса, сначала мы отправим письмо для подтверждения на адрес аккаунта, чтобы никто другой не смог удалить ваш аккаунт.',
        ],
        p: ['Запрос выполняется в течение 30 дней (обычно гораздо быстрее), о результате мы вам сообщим.'],
      },
      {
        h: 'Что удаляется',
        list: [
          'Аккаунт: имя, почта, хеш пароля, настройка языка, привязка входа через Google (если была) и все сеансы входа.',
          'Профиль: фото, год рождения, пол, уровень чтения Корана и цель.',
          'Чтение: все результаты проверок на сервере (распознанный текст и ошибки) и ваши результаты по аятам.',
          'Отправленные вами отчёты «результат неверный» и их аудиозаписи.',
          'Ваши сообщения об ответах ИИ (с вопросом, ответом и комментарием).',
          'Память беседы с ИИ на сервере.',
        ],
        p: ['Удалённые данные восстановить нельзя. Если позже вы зарегистрируетесь снова, будет создан новый пустой аккаунт.'],
      },
      {
        h: 'Что остаётся и как долго',
        list: [
          'Журналы сервера (IP-адрес и время запроса; без имени, вопросов и голоса) — автоматически перезаписываются при ротации журналов.',
          'Зашифрованные резервные копии базы данных — удалённые данные исчезают из них при обновлении копий, в течение 30 дней.',
          'Готовые ответы ИИ на частые вопросы (не связаны с вами) — удаляются в течение 24 часов.',
          'Записи, которые закон требует хранить, — сейчас их нет, так как Noorain не принимает платежей. Если появятся платные функции, записи о платежах будут храниться столько, сколько требует налоговое законодательство.',
        ],
      },
      {
        h: 'Данные на телефоне',
        p: [
          'Сохранённые аяты, напоминания, настройки и загруженные переводы хранятся на телефоне. Чтобы удалить их, удалите приложение или очистите его данные в настройках Android.',
        ],
      },
    ],
  },
}

const en: Docs = {
  privacy: {
    title: 'Privacy policy',
    updated: 'Last updated: 20 December 2026',
    intro:
      'This policy explains which data the Noorain Android and iOS apps and the noorain.uz website collect, why, where and for how long it is kept, and how to have it deleted. We only take what the app needs to work, and we never sell it.',
    sections: [
      {
        h: 'What we collect and why',
        list: [
          'Account: your name, email address, password (only as a one-way hash) and chosen language, to sign you in and keep your settings. If you sign in with Google, Google gives us your name, email address and an account identifier.',
          'Profile (optional): your photo, year of birth, gender, Quran reading level and goal, shown on your profile page. The photo is re-encoded on upload, which strips metadata such as location, and is shown only to you.',
          'Questions you ask the AI assistant, sent to our server to prepare the answer. So that the assistant can follow the conversation, the server keeps its last 20 messages for 7 days after your last message. We keep no longer history of your questions.',
          'A “Report” on an AI answer: if you report an answer as incorrect or inappropriate, your question, that answer with its sources, the reason you chose and your comment are saved with your account. Only authorised members of the Noorain team review them, to improve the answers.',
          'Recitation checking: while you recite, your voice is streamed to our server and checked in real time. The audio passes through a short-lived processing queue and is not saved as a recording. The result of each check is saved with your account: the surah and ayah, the text the checker heard, which words were correct, wrong or missed, and the time.',
          'Recitation results: for each ayah, the number of words, correct, wrong and missed words, the mode and the date. Backed up to your account so they come back on a new phone.',
          'A “wrong result” report: only if you send one yourself and consent is that recitation’s audio kept, together with the expected text, the text heard, the app version and your note, to improve the checker. Only authorised members of the Noorain team listen to them.',
          'Apart from that, voice recordings are kept only from the Noorain team’s own test accounts, and deleted after 30 days. No other user’s recitation is recorded.',
          'Technical data: when the app or the website talks to our server, the server logs record your IP address, the time, the address requested, the response status and the browser or app type. We need them for security (for example, rate limits) and to fix problems.',
          'The website’s “Ask it now” box: your question is sent to our server and to Google Gemini without any account details. To keep the limit of 3 questions a day, the server counts questions per IP address for that day.',
          'The website remembers the language you pick in your browser’s local storage. The website itself sets no cookies and shows no ads. To know how many people visit, it uses Cloudflare Web Analytics, which sets no cookies, does not follow you across other sites and reports only totals (page views, country, device type, the site you came from).',
        ],
      },
      {
        h: 'What stays on your phone',
        p: [
          'The lock-screen wallpaper is made on your phone. Saved ayahs, reminders, app settings and downloaded translations are kept on the phone and not sent to the server.',
        ],
      },
      {
        h: 'Who else processes data',
        list: [
          "Google (Gemini): to prepare an AI answer, your question, a few earlier messages of the conversation, your name and gender (so the answer addresses you correctly), your Quran reading level (so the answer suits your level) and matching source passages are sent to Google's Gemini artificial-intelligence service. Your email address, photo, year of birth and voice are not sent. Questions from the website are sent without any personal details.",
          'Amazon Web Services (AWS): our servers are in an AWS data centre in Germany (Frankfurt).',
          'Cloudflare: delivers the noorain.uz website and protects it from attacks. To do so it processes visitors’ IP addresses and request data, and may set cookies needed for that protection; through Web Analytics it counts visits without cookies.',
          'Email delivery (Resend): when we email you (for example to reset your password), your email address and the message pass through this service.',
        ],
        p: ['The app has no ads, no ad trackers and no analytics tools. We do not sell your data or use it for advertising.'],
      },
      {
        h: 'Where data is kept and how it is protected',
        p: [
          'Our servers are in an Amazon Web Services data centre in Germany (Frankfurt), so your data is stored outside Uzbekistan, in the European Union.',
          'The app and the website talk to the server only over encrypted HTTPS. Passwords and sign-in tokens are stored only as hashes. Only authorised members of the Noorain team can access the data, and only as far as their work needs.',
        ],
      },
      {
        h: 'How long we keep it',
        list: [
          'Account, profile, recitation and check results: until you delete your account.',
          '“Wrong result” reports and their recordings: until you delete your account, or sooner once they are no longer needed.',
          'Reports on AI answers: until you delete your account.',
          'AI conversation memory: the last 20 messages, for 7 days after your last message.',
          'Cached AI answers to common questions: up to 24 hours, not linked to your account.',
          'The website’s question counter: up to a day.',
          'Server logs: a short time, for security and fixing problems; old entries are overwritten automatically.',
          'Encrypted database backups: no longer than 30 days.',
          'Voice recordings from the team’s test accounts: 30 days.',
        ],
      },
      {
        h: 'Your rights',
        p: [
          'You can ask for a copy of your data, correct it (you can edit your profile in the app), ask us to delete a “wrong result” report or a report on an AI answer you sent, or delete your account completely. You can delete your account in the app itself: Settings → Delete account. The “Delete account” page explains every option.',
          'We answer requests within 30 days. You can also complain to the government authority responsible for personal data protection.',
        ],
      },
      { h: 'Contact', p: ['For questions and requests: {email}.'] },
      {
        h: 'Changes',
        p: ['If this policy changes, we will publish the new text on this page with the date of the update, and announce important changes on our Telegram channel.'],
      },
    ],
  },
  terms: {
    title: 'Terms of use',
    updated: 'Last updated: 13 December 2026',
    intro: 'By using the Noorain app and the noorain.uz website you agree to the following terms.',
    sections: [
      {
        h: 'The service',
        p: [
          'Noorain is an app for reading the Quran and showing ayahs on the lock screen, with an AI assistant and recitation checking. The service is provided “as is” and may change from time to time.',
        ],
      },
      {
        h: 'AI answers',
        p: [
          "The AI assistant's answers rely on sources but can contain mistakes. They are not fatwas and do not replace a scholar's advice. For anything that needs a religious ruling, ask a trusted scholar.",
        ],
      },
      {
        h: 'Recitation checking',
        p: [
          'Checking is based on automatic speech recognition and can be wrong. Use it as a practice aid, not as a replacement for reciting to a teacher.',
        ],
      },
      {
        h: 'Quran text and translations',
        p: [
          'The Arabic text and translations come from reliable open sources, including QuranEnc, and are not altered. A translation conveys the meanings of the Quran; it is not the Quran itself.',
        ],
      },
      {
        h: 'Your account',
        p: [
          'Keep your account details accurate and do not share your sign-in details. Using the service for unlawful purposes or to harm others is not allowed; in that case the account may be suspended. You can delete your account at any time.',
        ],
      },
      {
        h: 'Liability',
        p: ['To the extent the law allows, we are not liable for indirect damage arising from use of the service.'],
      },
      {
        h: 'Changes and contact',
        p: ['If these terms change, we will publish them on this page. For questions: {email}.'],
      },
    ],
  },
  'delete-account': {
    title: 'Delete your account',
    updated: 'Last updated: 13 December 2026',
    intro: 'You can delete your Noorain account and the data linked to it at any time, in the app or by writing to us. You do not need to give a reason.',
    sections: [
      {
        h: 'In the app',
        ordered: true,
        list: [
          'Open Noorain and sign in.',
          'Go to Settings → Delete account.',
          'Confirm. Your account and its data are deleted from our servers at once, and you are signed out.',
        ],
      },
      {
        h: 'Without the app: by email',
        ordered: true,
        list: [
          'Write to {email} from the email address you signed up with.',
          'Ask for your Noorain account to be deleted.',
          'If you write from another address, we first send a confirmation to your account’s email address, so that nobody else can delete your account.',
        ],
        p: ['We complete the request within 30 days (usually much sooner) and let you know when it is done.'],
      },
      {
        h: 'What is deleted',
        list: [
          'Your account: name, email, password hash, language setting, Google sign-in link (if any) and all sign-in sessions.',
          'Your profile: photo, year of birth, gender, Quran reading level and goal.',
          'Recitation: every check result stored on the server (the text heard and the mistakes) and your per-ayah results.',
          '“Wrong result” reports you sent, with their audio recordings.',
          'Your reports on AI answers, with their question, answer and comment.',
          'Your AI conversation memory on the server.',
        ],
        p: ['Deleted data cannot be recovered. If you sign up again later, you start with a new, empty account.'],
      },
      {
        h: 'What is kept, and for how long',
        list: [
          'Server logs (the IP address and time of each request; no name, questions or voice): overwritten automatically as the logs rotate.',
          'Encrypted database backups: the deleted data drops out of them as they are replaced, within 30 days.',
          'Cached answers to common AI questions (not linked to you): gone within 24 hours.',
          'Records the law requires us to keep: none at present, because Noorain takes no payments. If paid features are added, payment records will be kept for as long as tax law requires.',
        ],
      },
      {
        h: 'Data on your phone',
        p: [
          'Saved ayahs, reminders, settings and downloaded translations are kept on your phone. To remove them, uninstall the app or clear its storage in Android settings.',
        ],
      },
    ],
  },
}

function cyr(d: Docs): Docs {
  const conv = (doc: LegalDoc): LegalDoc => ({
    title: toCyrillic(doc.title),
    updated: toCyrillic(doc.updated),
    intro: toCyrillic(doc.intro),
    sections: doc.sections.map((s) => ({
      ...s,
      h: toCyrillic(s.h),
      p: s.p?.map(toCyrillic),
      list: s.list?.map(toCyrillic),
    })),
  })
  return { privacy: conv(d.privacy), terms: conv(d.terms), 'delete-account': conv(d['delete-account']) }
}

export const LEGAL: Record<Lang, Docs> = { uz, uzc: cyr(uz), ru, en }
