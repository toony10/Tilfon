# Tilfon

A phone number input for React and Next.js, in Arabic and English.

[اقرأ بالعربية](README.ar.md)

![The field with its list of countries open, in English and in Arabic](docs/tilfon.png)

- **Accepts numbers the way people write them**: `050 123 4567`, `٠٥٠١٢٣٤٥٦٧`, `+966 50 123 4567` or `00966…`. Your app always gets `+966501234567`.
- **Arabic and English**, or both in one app. Country names, messages and direction follow the page's language.
- **Starts on the visitor's country**, worked out from their time zone, with no request to any service.
- **Works in forms and Next.js Server Actions**, with the same check on the server.
- **Yours to style**, with CSS variables, your own classes (Tailwind too) or your own layout.
- **Works by keyboard and with screen readers.**

It needs React 18 or later and brings one other package, [libphonenumber-js](https://www.npmjs.com/package/libphonenumber-js). Together they add about 40 KB (gzipped) to your page, half of it the phone number rules of 245 countries and territories.

## Why Tilfon

Its search knows everyday Arabic, and takes Arabic and English on every page:

| People type | They find |
| ----------- | --------- |
| `الامارات`, without the hamza mark | United Arab Emirates |
| `السعوديه`, with ه in place of ة | Saudi Arabia |
| `هند`, without "the" (ال) in front | India |
| `بريطانيا`, the everyday name | United Kingdom |
| `egypt`, on an Arabic page | مصر |
| `٩٦٥`, the dial code in Arabic digits | Kuwait |

It also saves you two things you would otherwise add yourself: a service that tells you the visitor's country, and a check that stops a wrong number before the form is sent.

## Install

```bash
npm install tilfon
```

## Use

```tsx
import { useState } from "react";
import { PhoneInput } from "tilfon";
import "tilfon/styles.css";

export function ContactForm() {
  const [phone, setPhone] = useState("");
  return (
    <>
      <label htmlFor="phone">Mobile number</label>
      <PhoneInput id="phone" value={phone} onChange={setPhone} />
    </>
  );
}
```

`phone` is `"+966501234567"`, or `""` until the number is complete.

### Arabic, English or both

| Your site    | The field                         |
| ------------ | --------------------------------- |
| English      | `<PhoneInput />`                  |
| Arabic       | `<PhoneInput locale="ar" />`      |
| Both         | `<PhoneInput locale={locale} />`  |

With next-intl, `locale` is what `useLocale()` gives you. The number itself always reads left to right.

Other languages work too: country names come translated by the browser, and you pass the other texts in [`labels`](#your-own-texts).

### In a Next.js form

The field works straight from a server page. Give it a `name`, and the form sends the number ready to save:

```tsx
import { PhoneInput } from "tilfon";
import { toE164 } from "tilfon/core";

async function save(form: FormData) {
  "use server";
  const phone = toE164(form.get("phone"));
  if (!phone) return; // not a valid number
  // Save it: "+966501234567"
}

export default function Page() {
  return (
    <form action={save}>
      <label htmlFor="phone">Mobile number</label>
      <PhoneInput id="phone" name="phone" required />
      <button>Send</button>
    </form>
  );
}
```

The browser holds back an empty or wrong number, like it does for an email address. Check again on the server, because anyone can send it anything: `toE164` gives you the number, or `null` if it isn't valid. When a yes or no is enough, use `isValidPhone`.

Import the styles once, in your root layout: `import "tilfon/styles.css"`. With Tailwind, see [below](#your-own-classes).

### With React Hook Form

```tsx
<Controller
  name="phone"
  control={control}
  rules={{ required: "Enter a valid phone number." }}
  render={({ field, fieldState }) => (
    <PhoneInput {...field} error={fieldState.error?.message} />
  )}
/>
```

## Options

| Option           | What it does |
| ---------------- | ------------ |
| `value`          | The number, as `"+966501234567"`. `""` or `null` for none. |
| `defaultValue`   | The number to start with, when you don't keep `value` yourself. |
| `onChange`       | Called on every edit with the number, or `""` until it's valid. The second argument has `country`, `isValid` and `text`, which is what's typed so far. |
| `locale`         | `"en"` (default), `"ar"`, or any other language. |
| `defaultCountry` | The country to start on, like `"SA"`. Without it, the visitor's. |
| `topCountries`   | The countries to list first: `["EG", "SA"]`. The Gulf countries and Egypt by default. |
| `countries`      | The only countries to offer and accept. With one, there's nothing to pick. |
| `error`          | Your own message, or `true` for the red look without one. By default, the field points out a wrong number when the visitor leaves it; `false` turns that off. |
| `name`, `form`, `required`, `disabled`, `readOnly` | As on any input. |
| `labels`, `classNames`, `flagUrl` | See below. |

`className` and `style` go to the element around it all. Everything else, like `id`, `placeholder`, `autoFocus`, `onBlur` and the `ref`, goes to the number's `<input>`.

## Make it yours

The field takes its colors from the text around it, so it fits light and dark pages as it is.

### CSS variables

Set them on `:root` for every field, or on a class for one:

```css
:root {
  --tilfon-accent: #11624a;
  --tilfon-radius: 999px;
}
```

| Variable | What it changes |
| -------- | --------------- |
| `--tilfon-accent` | Focus ring and check mark |
| `--tilfon-radius` | Corners |
| `--tilfon-height`, `--tilfon-font-size` | Size |
| `--tilfon-background`, `--tilfon-button-background` | The field, and its country button |
| `--tilfon-border`, `--tilfon-muted` | Lines, and quieter text like dial codes |
| `--tilfon-hover`, `--tilfon-danger` | The highlighted country, and errors |
| `--tilfon-list-background`, `--tilfon-list-color` | The popup's colors |
| `--tilfon-list-width`, `--tilfon-list-height` | The popup's size |

With shadcn/ui, point them at your theme:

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

### Your own classes

```tsx
<PhoneInput
  classNames={{
    field: "rounded-none border-0 border-b-2 shadow-none",
    countryButton: "border-0 ps-0",
  }}
/>
```

You can style the `field`, `countryButton`, `flag`, `number`, `list`, `search`, `option` and `error`.

With **Tailwind 4**, import the styles in your CSS file rather than in your code, so that your classes win over them:

```css
@import "tailwindcss";
@import "tilfon/styles.css" layer(components);
```

With anything else, import `tilfon/styles.css` before your own styles.

### Your own texts

```tsx
<PhoneInput
  labels={{
    search: "Find your country",
    invalid: "This number doesn't look right.",
  }}
/>
```

The texts are `phone`, `countryButton`, `countries`, `search`, `empty`, `invalid` and `required`. Your editor shows what each one is for.

### Your own flags

Flags load from the jsDelivr CDN as they come into view. If your site has a Content Security Policy, allow `img-src https://cdn.jsdelivr.net`. To serve them yourself instead:

```bash
npm install --save-dev country-flag-icons
cp -r node_modules/country-flag-icons/3x2 public/flags
```

```tsx
<PhoneInput flagUrl="/flags/{code}.svg" />
```

### Your own layout

`PhoneInput` is made of parts you can arrange yourself, and `usePhone` gives you what they know:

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
    <PhoneRoot name="phone">
      <CountryButton>
        <CountryFlag />
        <CountryName />
      </CountryButton>
      <NumberField aria-label="Mobile number" />
      <CountryList />
      <PhoneError />
    </PhoneRoot>
  );
}

function CountryName() {
  const { countryName, dialCode } = usePhone();
  return (
    <span>
      {countryName} {dialCode}
    </span>
  );
}
```

`PhoneRoot` takes the same options as `PhoneInput`. For the usual box around the button and the number, wrap them in `PhoneField`. `usePhone` also gives you `country`, `text`, `value`, `isValid` and `isOpen`, with `setCountry`, `setText` and `setOpen` to change them.

## Without React

`tilfon/core` has the number rules on their own, for servers and scripts:

```ts
import { formatPhone, isValidPhone, parsePhone, toE164 } from "tilfon/core";

toE164("٠٥٠١٢٣٤٥٦٧", "SA"); // "+966501234567"
isValidPhone("+966 50"); // false
formatPhone("+966501234567"); // "+966 50 123 4567"
formatPhone("+966501234567", "national"); // "050 123 4567"
parsePhone("+966501234567")?.country; // "SA"
```

A phone number in Arabic text needs its own direction, or the browser shuffles it: `<bdi dir="ltr">{formatPhone(phone)}</bdi>`.

"Valid" means the number has the right length for its country. Only a message or a call can tell whether it's in use.

## Browsers

Chrome and Edge 111, Firefox 113, Safari 16.4, and anything later.

## Work on Tilfon

```bash
npm install
npx playwright install chromium
npm test
npm run demo
```

The demo opens at http://localhost:3210.

## License

[MIT](LICENSE)
