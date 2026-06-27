const OWNER_TAG = "kdb.2";

interface BotResponse {
  text: string;
}

const responses: Array<{ patterns: RegExp[]; reply: string }> = [
  {
    patterns: [/valorant|فالورانت|فالو|val/i],
    reply:
      `🎮 **Valorant**

  📈 نقدم خدمة **تلفيل الحسابات فقط**.
  💰 السعر: **100 EGP**.

  🚀 لخدمة **البوستينج (رفع الرتبة)**، تواصل مع **${OWNER_TAG}** على ديسكورد.`,
  },
  {
    patterns: [/بوستنج|بوست|boost|رفع رتبة|rank|رانك/i],
    reply:
      "⚡ **خدمات البوستنج في THUNDER LVL**\n\n" +
      "✅ رفع رتبة آمن 100%\n" +
      "✅ بوسترز محترفين ومتخصصين\n" +
      "✅ ضمان إتمام الطلب\n" +
      "✅ VPN مفعّل دايماً لحماية أكونتك\n\n" +
      "روح **الخدمات** واختار اللعبة اللي تريدها 🚀",
 
  {
    patterns: [/وقت|كام يوم|مدة|بسرعة|متى|time|how long/i],
    reply:
      "⏱️ **مدة التنفيذ**\n\n" +
      "• Iron → Gold: 24–48 ساعة\n" +
      "• Gold → Platinum: 2–3 أيام\n" +
      "• Platinum → Diamond: 3–5 أيام\n\n" +
      "نبدأ الشغل فور تأكيد الدفع! ⚡",
  },
  {
    patterns: [/امان|آمان|حساب|safe|account|اكونت/i],
    reply:
      "🔒 **أمان حسابك أولويتنا**\n\n" +
      "✅ VPN دايماً مفعّل أثناء اللعب\n" +
      "✅ بوسترات محترفين فقط\n" +
      "✅ لا نشارك بياناتك مع أي طرف ثالث\n" +
      "✅ نشغل على حسابك بشكل طبيعي لتجنب أي ريبة\n\n" +
      "حسابك في أمان تام معنا! 💪",
  },
  {
    patterns: [/مرحب|هلا|السلام|اهلا|هاي|hi|hello|مرحبا/i],
    reply:
      "أهلاً وسهلاً! 👋 مرحباً بك في **THUNDER LVL** ⚡\n\n" +
      "أنا هنا أساعدك في أي سؤال عن خدمات البوستنج للألعاب.\n\n" +
      "كيف أقدر أساعدك اليوم؟ 🎮",
  },
  {
    patterns: [/شكر|تمام|حلو|ممتاز|كويس/i],
    reply: "العفو! يسعدنا خدمتك دايماً في **THUNDER LVL** ⚡\nلو في أي سؤال تاني، أنا هنا! 💪",
  },
  {
    patterns: [/discord|ديسكورد|تواصل|owner|اونر|مالك/i],
    reply:
      `💬 للتواصل المباشر مع الأونر، تقدر تتواصل مع **${OWNER_TAG}** على ديسكورد.\n\n` +
      "🔗 سيرفرنا: https://discord.gg/QzrNwnUR6j",
  },
  {
    patterns: [/طلب|اطلب|order|كيف أطلب/i],
    reply:
      "📝 **كيف تبعت طلب؟**\n\n" +
      "1️⃣ روح **الخدمات** واختار اللعبة\n" +
      "2️⃣ اضغط **اطلب الآن**\n" +
      "3️⃣ ادخل بيانات حسابك والرانك المطلوب\n" +
      "4️⃣ اختار طريقة الدفع وابعت إثبات الدفع\n" +
      "5️⃣ نبدأ الشغل فور التأكيد! ⚡",
  },
];

const fallbackReply =
  `آسف، مش متخصص في هذا الموضوع 😅\n\n` +
  `للأسئلة خارج نطاق الألعاب والبوستنج، تواصل مع الأونر **${OWNER_TAG}** على ديسكورد.\n` +
  `🔗 https://discord.gg/QzrNwnUR6j`;

export function getBotReply(userMessage: string): BotResponse {
  const msg = userMessage.trim().toLowerCase();

  for (const { patterns, reply } of responses) {
    if (patterns.some((p) => p.test(msg))) {
      return { text: reply };
    }
  }

  return { text: fallbackReply };
}
