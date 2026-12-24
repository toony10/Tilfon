import type { ReactNode } from "react";
import { Code } from "../ui/code";

type Row = [name: string, about: ReactNode];

const OPTIONS: Row[] = [
  ["value", <>The number, as <code>"+966501234567"</code>. <code>""</code> or <code>null</code> for none.</>],
  ["defaultValue", <>The number to start with, when you don’t keep <code>value</code> yourself.</>],
  ["onChange", <>Called on every edit with the number, or <code>""</code> until it’s valid. The second argument has <code>country</code>, <code>isValid</code> and <code>text</code>, which is what’s typed so far.</>],
  ["locale", <><code>"en"</code> unless you say otherwise, <code>"ar"</code>, or any other language.</>],
  ["defaultCountry", <>The country to start on, like <code>"SA"</code>. Without it, the visitor’s.</>],
  ["topCountries", <>The countries to list first: <code>{'["EG", "SA"]'}</code>.</>],
  ["countries", "The only countries to offer and accept. With one, there’s nothing to pick."],
  ["error", <>Your own message, or <code>true</code> for the red look without one. On its own, the field points out a wrong number when the visitor leaves it; <code>false</code> turns that off.</>],
  ["name, form, required, disabled, readOnly", "As on any input."],
  ["labels, classNames, flagUrl", "Your own texts, classes and flags. They’re all below."],
  ["className, style", "Go to the element around it all."],
  ["Everything else", <>Goes to the number’s <code>{"<input>"}</code>: <code>id</code>, <code>placeholder</code>, <code>autoFocus</code>, <code>onBlur</code>, the <code>ref</code> and so on.</>],
];

const VARIABLES: Row[] = [
  ["--tilfon-accent", "Focus ring and check mark"],
  ["--tilfon-radius", "Corners"],
  ["--tilfon-height", "Height of the field"],
  ["--tilfon-font-size", "Size of the text, and with it the flag and the spacing"],
  ["--tilfon-background", "The field"],
  ["--tilfon-button-background", "Its country button"],
  ["--tilfon-border", "Lines"],
  ["--tilfon-muted", "Quieter text, like dial codes in the list"],
  ["--tilfon-hover", "The highlighted country"],
  ["--tilfon-danger", "Errors"],
  ["--tilfon-list-background", "The list"],
  ["--tilfon-list-color", "Its text"],
  ["--tilfon-list-width", "Its width"],
  ["--tilfon-list-height", "Its height, at most"],
];

const CLASS_NAMES = ["field", "countryButton", "flag", "number", "list", "search", "option", "error"];

const HOOK: Row[] = [
  ["value", <>The finished number, or <code>""</code></>],
  ["text", "What’s in the box right now"],
  ["isValid", "Whether it’s a complete number"],
  ["country", <>The picked country’s code: <code>"SA"</code></>],
  ["countryName", "Its name in the field’s language"],
  ["dialCode", <><code>"+966"</code></>],
  ["isOpen", "Whether the list is open"],
  ["setText, setCountry, setOpen", "Change any of them"],
];

/** The field's own texts, in both languages. */
const LABELS: [name: string, english: string, arabic: string][] = [
  ["phone", "Phone number", "رقم الهاتف"],
  ["countryButton", "Country code: {country}, {code}", "رمز الدولة: {country}، {code}"],
  ["countries", "Countries", "الدول"],
  ["search", "Search countries", "ابحث عن دولة"],
  ["empty", "No country found.", "لا توجد دولة بهذا الاسم."],
  ["invalid", "Enter a valid phone number for the country you picked.", "أدخل رقم هاتف صحيحًا للدولة المختارة."],
  ["required", "Enter your phone number.", "أدخل رقم الهاتف."],
];

export function Reference() {
  return (
    <section id="options" className="section">
      <div className="section-words">
        <h2>All options</h2>
      </div>

      <Group title="PhoneInput" about={<><code>PhoneRoot</code> takes the same ones, for a layout of your own.</>}>
        <Rows rows={OPTIONS} />
      </Group>

      <Group title="CSS variables" about={<>Set them on <code>:root</code> for every field, or on a class for one.</>}>
        <Rows rows={VARIABLES} />
      </Group>

      <Group title="Class names" about={<>The parts you can style with <code>classNames</code>.</>}>
        <ul className="reference-names">
          {CLASS_NAMES.map((name) => (
            <li key={name}>
              <code>{name}</code>
            </li>
          ))}
        </ul>
      </Group>

      <Group title="Texts" about={<>What it says on its own. Pass <code>labels</code> to replace any of them.</>}>
        <dl className="reference-rows reference-labels">
          {LABELS.map(([name, english, arabic]) => (
            <div key={name}>
              <dt>
                <code>{name}</code>
              </dt>
              <dd>{english}</dd>
              <dd lang="ar" dir="rtl">
                {arabic}
              </dd>
            </div>
          ))}
        </dl>
      </Group>

      <Group title="usePhone" about="What the parts know, for parts of your own.">
        <Rows rows={HOOK} />
      </Group>

      <Group
        title="Flags"
        about={
          <>
            They load from the jsDelivr CDN as they come into view. With a Content Security Policy,
            allow <code>img-src https://cdn.jsdelivr.net</code>, or serve them yourself.
          </>
        }
      >
        <div className="reference-codes">
          <Code
            file="Terminal"
            code={`npm install --save-dev country-flag-icons
cp -r node_modules/country-flag-icons/3x2 public/flags`}
          />
          <Code file="contact-form.tsx" code={`<PhoneInput flagUrl="/flags/{code}.svg" />`} />
        </div>
      </Group>
    </section>
  );
}

function Group({ title, about, children }: { title: string; about: ReactNode; children: ReactNode }) {
  return (
    <div className="reference-group">
      <div className="reference-about">
        <h3>{title}</h3>
        <p>{about}</p>
      </div>
      {children}
    </div>
  );
}

function Rows({ rows }: { rows: Row[] }) {
  return (
    <dl className="reference-rows">
      {rows.map(([name, about]) => (
        <div key={name}>
          <dt>
            {name.split(", ").map((one) => (
              <code key={one}>{one}</code>
            ))}
          </dt>
          <dd>{about}</dd>
        </div>
      ))}
    </dl>
  );
}
