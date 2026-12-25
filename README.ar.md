<div dir="rtl">

# تلفون

حقل لإدخال أرقام الهاتف في React وNext.js، بالعربية والإنجليزية.

[Read this in English](README.md)

![الحقل وقائمة الدول مفتوحة، بالإنجليزية وبالعربية](docs/tilfon.png)

- **يقبل الرقم كما يكتبه الناس**: <code dir="ltr">050 123 4567</code> أو <code dir="ltr">٠٥٠١٢٣٤٥٦٧</code> أو <code dir="ltr">+966 50 123 4567</code> أو <code dir="ltr">00966…</code>، ويصل إلى تطبيقك دائمًا بصيغة <code dir="ltr">+966501234567</code>.
- **بالعربية أو الإنجليزية**، أو باللغتين في تطبيق واحد. أسماء الدول والرسائل واتجاه الكتابة كلها تتبع لغة الصفحة.
- **يبدأ بدولة الزائر**، ويعرفها من منطقته الزمنية دون الاتصال بأي خدمة.
- **يعمل داخل النماذج ومع Server Actions في Next.js**، مع التحقق نفسه على الخادم.
- **شكله بيدك**، بمتغيرات CSS أو بكلاسات من عندك (ومنها Tailwind) أو بترتيب جديد لأجزائه.
- **يعمل بلوحة المفاتيح ومع قارئات الشاشة.**

يحتاج إلى React 18 أو أحدث، ويجلب معه حزمة واحدة هي [libphonenumber-js](https://www.npmjs.com/package/libphonenumber-js). تضيف الحزمتان معًا نحو 40 كيلوبايت (بعد ضغط gzip) إلى صفحتك، ونصفها قواعد أرقام الهاتف لـ245 دولة وإقليمًا.

## لماذا تلفون؟

بحثه يفهم العربية كما يكتبها الناس كل يوم، ويقبل العربية والإنجليزية في كل صفحة:

| يكتب الزائر | فيجد |
| ----------- | ---- |
| «الامارات» دون همزة | الإمارات العربية المتحدة |
| «السعوديه» بالهاء بدل التاء المربوطة | المملكة العربية السعودية |
| «هند» دون أل التعريف | الهند |
| «بريطانيا»، وهو الاسم الشائع | المملكة المتحدة |
| <code dir="ltr">egypt</code> في صفحة عربية | مصر |
| «٩٦٥»، وهو رمز الدولة بالأرقام العربية | الكويت |

ويوفّر عليك أمرين كنت ستضيفهما بنفسك: خدمة تخبرك بدولة الزائر، وفحص يوقف الرقم الخاطئ قبل إرسال النموذج.

## التثبيت

</div>

```bash
npm install tilfon
```

<div dir="rtl">

## الاستخدام

</div>

```tsx
import { useState } from "react";
import { PhoneInput } from "tilfon";
import "tilfon/styles.css";

export function ContactForm() {
  const [phone, setPhone] = useState("");
  return (
    <>
      <label htmlFor="phone">رقم الهاتف</label>
      <PhoneInput id="phone" locale="ar" value={phone} onChange={setPhone} />
    </>
  );
}
```

<div dir="rtl">

قيمة `phone` هي <code dir="ltr">"+966501234567"</code>، أو <code dir="ltr">""</code> إلى أن يكتمل الرقم.

### بالعربية أو الإنجليزية أو كلتيهما

| موقعك       | الحقل                            |
| ----------- | -------------------------------- |
| بالعربية    | <code dir="ltr">&lt;PhoneInput locale="ar" /&gt;</code>     |
| بالإنجليزية | <code dir="ltr">&lt;PhoneInput /&gt;</code>                 |
| باللغتين    | <code dir="ltr">&lt;PhoneInput locale={locale} /&gt;</code> |

مع next-intl تأتي `locale` من <code dir="ltr">useLocale()</code>. أما الرقم نفسه فيُقرأ دائمًا من اليسار إلى اليمين.

يعمل الحقل بلغات أخرى أيضًا: يترجم المتصفح أسماء الدول، وتكتب أنت بقية النصوص في [`labels`](#نصوص-من-عندك).

### داخل نموذج في Next.js

يعمل الحقل مباشرة من صفحة على الخادم. أعطه `name`، فيرسل النموذج الرقم جاهزًا للحفظ:

</div>

```tsx
import { PhoneInput } from "tilfon";
import { toE164 } from "tilfon/core";

async function save(form: FormData) {
  "use server";
  const phone = toE164(form.get("phone"));
  if (!phone) return; // ليس رقمًا صحيحًا
  // احفظ الرقم هنا
}

export default function Page() {
  return (
    <form action={save}>
      <label htmlFor="phone">رقم الهاتف</label>
      <PhoneInput id="phone" name="phone" locale="ar" required />
      <button>إرسال</button>
    </form>
  );
}
```

<div dir="rtl">

يمنع المتصفح إرسال رقم فارغ أو خاطئ، كما يفعل مع البريد الإلكتروني. لكن تحقق منه مرة أخرى على الخادم، فأي شخص يستطيع أن يرسل إليه أي شيء: تعيد `toE164` الرقم، أو `null` إن لم يكن صحيحًا. وإن كان يكفيك نعم أو لا فاستخدم `isValidPhone`.

استورد ملف التنسيق مرة واحدة في التخطيط الرئيسي: <code dir="ltr">import "tilfon/styles.css"</code>. أما مع Tailwind [فانظر أدناه](#كلاسات-من-عندك).

### مع React Hook Form

</div>

```tsx
<Controller
  name="phone"
  control={control}
  rules={{ required: "أدخل رقم هاتف صحيحًا." }}
  render={({ field, fieldState }) => (
    <PhoneInput {...field} locale="ar" error={fieldState.error?.message} />
  )}
/>
```

<div dir="rtl">

## الخيارات

| الخيار           | وظيفته |
| ---------------- | ------ |
| `value`          | الرقم بصيغة <code dir="ltr">"+966501234567"</code>، و<code dir="ltr">""</code> أو `null` إن لم يوجد رقم. |
| `defaultValue`   | الرقم الذي يبدأ به الحقل، إن كنت لا تحتفظ بـ`value` بنفسك. |
| `onChange`       | تُستدعى مع كل تعديل ومعها الرقم، أو <code dir="ltr">""</code> إلى أن يصبح صحيحًا. وفي المعامل الثاني `country` و`isValid` و`text`، وهو ما كُتب حتى الآن. |
| `locale`         | <code dir="ltr">"en"</code> (الافتراضي) أو <code dir="ltr">"ar"</code> أو أي لغة أخرى. |
| `defaultCountry` | الدولة التي يبدأ بها الحقل، مثل <code dir="ltr">"SA"</code>. ومن دونها يبدأ بدولة الزائر. |
| `topCountries`   | الدول التي تظهر أولًا: <code dir="ltr">["EG", "SA"]</code>. والافتراضي دول الخليج ومصر. |
| `countries`      | الدول الوحيدة التي يعرضها الحقل ويقبلها. وإن كانت دولة واحدة فلا حاجة إلى الاختيار. |
| `error`          | رسالة من عندك، أو `true` للون الخطأ دون رسالة. ومن دونها ينبّه الحقل إلى الرقم الخاطئ حين يغادره الزائر، وتوقف `false` ذلك. |
| `name` و`form` و`required` و`disabled` و`readOnly` | كما في أي حقل. |
| `labels` و`classNames` و`flagUrl` | انظر أدناه. |

تذهب `className` و`style` إلى العنصر المحيط بالحقل كله. وكل ما عدا ذلك، مثل `id` و`placeholder` و`autoFocus` و`onBlur` و`ref`، يذهب إلى مربع الرقم <code dir="ltr">&lt;input&gt;</code>.

## اجعله يشبه موقعك

يأخذ الحقل ألوانه من النص المحيط به، فيناسب الصفحات الفاتحة والداكنة كما هو.

### متغيرات CSS

ضعها على <code dir="ltr">:root</code> لكل الحقول، أو على كلاس لحقل واحد:

</div>

```css
:root {
  --tilfon-accent: #11624a;
  --tilfon-radius: 999px;
}
```

<div dir="rtl">

| المتغير | ما يغيّره |
| ------- | --------- |
| <code dir="ltr">--tilfon-accent</code> | إطار التركيز وعلامة الاختيار |
| <code dir="ltr">--tilfon-radius</code> | استدارة الزوايا |
| <code dir="ltr">--tilfon-height</code> و<code dir="ltr">--tilfon-font-size</code> | الحجم |
| <code dir="ltr">--tilfon-background</code> و<code dir="ltr">--tilfon-button-background</code> | خلفية الحقل، وخلفية زر الدولة |
| <code dir="ltr">--tilfon-border</code> و<code dir="ltr">--tilfon-muted</code> | الخطوط، والنص الخافت مثل رموز الدول |
| <code dir="ltr">--tilfon-hover</code> و<code dir="ltr">--tilfon-danger</code> | الدولة المظللة، والأخطاء |
| <code dir="ltr">--tilfon-list-background</code> و<code dir="ltr">--tilfon-list-color</code> | ألوان القائمة |
| <code dir="ltr">--tilfon-list-width</code> و<code dir="ltr">--tilfon-list-height</code> | حجم القائمة |

ومع shadcn/ui اربطها بألوان موقعك:

</div>

```css
:root {
  --tilfon-accent: var(--ring);
  --tilfon-radius: var(--radius);
  --tilfon-border: var(--input);
  --tilfon-muted: var(--muted-foreground);
  --tilfon-hover: var(--accent);
  --tilfon-danger: var(--destructive);
  --tilfon-list-background: var(--popover);
  --tilfon-list-color: var(--popover-foreground);
}
```

<div dir="rtl">

### كلاسات من عندك

</div>

```tsx
<PhoneInput
  classNames={{
    field: "rounded-none border-0 border-b-2 shadow-none",
    countryButton: "border-0 ps-0",
  }}
/>
```

<div dir="rtl">

يمكنك تنسيق `field` و`countryButton` و`flag` و`number` و`list` و`search` و`option` و`error`.

مع **Tailwind 4** استورد التنسيق داخل ملف CSS لا داخل الكود، لتكون الأولوية لكلاساتك:

</div>

```css
@import "tailwindcss";
@import "tilfon/styles.css" layer(components);
```

<div dir="rtl">

ومع أي شيء آخر، استورد `tilfon/styles.css` قبل تنسيق موقعك.

### نصوص من عندك

</div>

```tsx
<PhoneInput
  locale="ar"
  labels={{
    search: "ابحث عن دولتك",
    invalid: "يبدو أن هذا الرقم غير صحيح.",
  }}
/>
```

<div dir="rtl">

النصوص هي `phone` و`countryButton` و`countries` و`search` و`empty` و`invalid` و`required`، ويعرض لك محرر الكود فائدة كل منها.

### أعلام من عندك

تُحمَّل الأعلام من jsDelivr حين تظهر على الشاشة. إن كان لموقعك Content Security Policy فاسمح بـ<code dir="ltr">img-src https://cdn.jsdelivr.net</code>. أو قدّمها من موقعك:

</div>

```bash
npm install --save-dev country-flag-icons
cp -r node_modules/country-flag-icons/3x2 public/flags
```

```tsx
<PhoneInput flagUrl="/flags/{code}.svg" />
```

<div dir="rtl">

### ترتيب من عندك

يتكوّن `PhoneInput` من أجزاء ترتبها كما تشاء، ويعطيك `usePhone` ما تعرفه هذه الأجزاء:

</div>

```tsx
"use client";

import {
  CountryButton,
  CountryFlag,
  CountryList,
  NumberField,
  PhoneError,
  PhoneRoot,
  usePhone,
} from "tilfon";

export function StackedPhone() {
  return (
    <PhoneRoot name="phone" locale="ar">
      <CountryButton>
        <CountryFlag />
        <CountryName />
      </CountryButton>
      <NumberField aria-label="رقم الهاتف" />
      <CountryList />
      <PhoneError />
    </PhoneRoot>
  );
}

function CountryName() {
  const { countryName, dialCode } = usePhone();
  return (
    <span>
      {countryName} <bdi>{dialCode}</bdi>
    </span>
  );
}
```

<div dir="rtl">

يقبل `PhoneRoot` خيارات `PhoneInput` نفسها. وللإطار المعتاد حول الزر والرقم ضعهما داخل `PhoneField`. ويعطيك `usePhone` أيضًا `country` و`text` و`value` و`isValid` و`isOpen`، ومعها `setCountry` و`setText` و`setOpen` لتغييرها.

## من دون React

في `tilfon/core` قواعد الأرقام وحدها، للخوادم والسكربتات:

</div>

```ts
import { formatPhone, isValidPhone, parsePhone, toE164 } from "tilfon/core";

toE164("٠٥٠١٢٣٤٥٦٧", "SA"); // "+966501234567"
isValidPhone("+966 50"); // false
formatPhone("+966501234567"); // "+966 50 123 4567"
formatPhone("+966501234567", "national"); // "050 123 4567"
parsePhone("+966501234567")?.country; // "SA"
```

<div dir="rtl">

حين تعرض رقمًا داخل نص عربي حدّد اتجاهه، وإلا بدّل المتصفح ترتيب أجزائه: <code dir="ltr">&lt;bdi dir="ltr"&gt;{formatPhone(phone)}&lt;/bdi&gt;</code>.

والرقم «الصحيح» هو ما كان طوله صحيحًا لدولته. أما هل هو مستخدم فعلًا فلا يُعرف إلا برسالة أو مكالمة.

## المتصفحات

Chrome وEdge 111، وFirefox 113، وSafari 16.4، وكل ما هو أحدث.

## العمل على تلفون

</div>

```bash
npm install
npx playwright install chromium
npm test
npm run demo
```

<div dir="rtl">

تفتح التجربة على http://localhost:3210.

## الرخصة

[MIT](LICENSE)

</div>
