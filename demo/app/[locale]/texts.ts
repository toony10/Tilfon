export const LOCALES = ["en", "ar"] as const;
export type Locale = (typeof LOCALES)[number];

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

const en = {
  name: "Tilfon",
  otherLanguage: "العربية",
  description: "Try Tilfon, a phone number field for React and Next.js in Arabic and English.",

  title: "One phone field for Arabic and English",
  intro: "For React and Next.js. Write a number the way you usually do and see what your app gets.",
  phone: "Mobile number",
  result: "What your app gets",
  examples: "Or try one of these",
  arabicDigits: "Saudi number in Arabic digits",
  withCode: "Egyptian number with its country code",
  doubleZero: "Emirati number starting with 00",
  incomplete: "Incomplete Saudi number",

  formTitle: "In a Next.js form",
  formIntro:
    "The field sends the number in the form you store. The server checks it again with the same rules.",
  send: "Send number",
  sending: "Sending…",
  sent: "The server got this number:",
  refused: "The server turned this number down.",

  looksTitle: "Make it look like your site",
  looksIntro: "It takes its colors from the text around it, so it fits light and dark pages as it is.",
  variables: "Set CSS variables",
  classes: "Add Tailwind classes",
  parts: "Arrange the parts yourself",
  country: "Country",

  limitsTitle: "Choose what it accepts",
  gulf: "Gulf countries only",
  egypt: "Egypt only",
  ownError: "Your own error message",
  taken: "This number is already registered.",

  license: "Tilfon is open source under the MIT license.",
};

const ar: typeof en = {
  name: "تلفون",
  otherLanguage: "English",
  description: "جرّب تلفون، حقل لأرقام الهاتف في React وNext.js بالعربية والإنجليزية.",

  title: "حقل هاتف واحد للعربية والإنجليزية",
  intro: "لمواقع React وNext.js. اكتب الرقم كما اعتدت أن تكتبه وشاهد ما يصل إلى تطبيقك.",
  phone: "رقم الهاتف",
  result: "ما يصل إلى تطبيقك",
  examples: "أو جرّب أحد هذه الأرقام",
  arabicDigits: "رقم سعودي بالأرقام العربية",
  withCode: "رقم مصري مع رمز الدولة",
  doubleZero: "رقم إماراتي يبدأ بـ 00",
  incomplete: "رقم سعودي ناقص",

  formTitle: "داخل نموذج في Next.js",
  formIntro: "يرسل الحقل الرقم بالصيغة التي تحفظها، ثم يتحقق منه الخادم بالقواعد نفسها.",
  send: "أرسل الرقم",
  sending: "جارٍ الإرسال…",
  sent: "وصل هذا الرقم إلى الخادم:",
  refused: "لم يقبل الخادم هذا الرقم.",

  looksTitle: "اجعله يشبه موقعك",
  looksIntro: "يأخذ ألوانه من النص المحيط به، فيناسب الصفحات الفاتحة والداكنة كما هو.",
  variables: "غيّر متغيرات CSS",
  classes: "أضف كلاسات Tailwind",
  parts: "رتّب الأجزاء بنفسك",
  country: "الدولة",

  limitsTitle: "حدّد ما يقبله",
  gulf: "دول الخليج فقط",
  egypt: "مصر فقط",
  ownError: "رسالة خطأ من عندك",
  taken: "هذا الرقم مسجّل من قبل.",

  license: "تلفون مفتوح المصدر برخصة MIT.",
};

export const texts = { en, ar };
export type Texts = typeof en;
