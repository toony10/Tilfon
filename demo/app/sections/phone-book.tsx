"use client";

import { useEffect, useRef, useState } from "react";
import {
  CountryButton,
  CountryList,
  NumberField,
  PhoneError,
  PhoneField,
  PhoneRoot,
  usePhone,
  type CountryCode,
} from "tilfon";
import { HANDSET } from "../telephone/handset";
import { highlight } from "../ui/highlight";

export type BookPage = {
  locale: string;
  entries: { code: CountryCode; name: string; dial: string }[];
};

/** What both fields show, whichever of them it was typed in. */
type Shown = { country: CountryCode; text: string };

/** The same field on an English page and an Arabic one, working as one. */
export function PhoneBook({ left, right }: { left: BookPage; right: BookPage }) {
  const [shown, setShown] = useState<Shown>({ country: "SA", text: "" });
  return (
    <div className="book">
      <div className="book-leaf">
        <Page {...left} number="12" shown={shown} show={setShown} />
        <div aria-hidden className="book-cover">
          <svg viewBox="-16 4 472 112" fill="currentColor">
            <path d={HANDSET} />
          </svg>
          <p>
            Phone
            <br />
            book
          </p>
        </div>
      </div>
      <Page {...right} number="١٣" shown={shown} show={setShown} />
    </div>
  );
}

function Page({
  locale,
  entries,
  number,
  shown,
  show,
}: BookPage & { number: string; shown: Shown; show: (shown: Shown) => void }) {
  const isArabic = locale === "ar";
  const id = `phone-${locale}`;
  return (
    <div lang={locale} dir={isArabic ? "rtl" : "ltr"} className="book-page">
      <p className="book-head">
        <span>{number}</span>
        <span>
          {entries[0]?.name} – {entries.at(-1)?.name}
        </span>
      </p>
      <PhoneRoot
        locale={locale}
        defaultCountry="SA"
        onChange={(_, { country, text }) => show({ country, text })}
        className="book-field"
      >
        <Follow {...shown} />
        <label htmlFor={id}>{isArabic ? "رقم الجوال" : "Mobile number"}</label>
        <PhoneField>
          <CountryButton />
          <NumberField id={id} />
        </PhoneField>
        <CountryList />
        <PhoneError />
      </PhoneRoot>
      <ul className="book-entries">
        {entries.map(({ code, name, dial }) => (
          <li key={code}>
            {/* Out of the tab order: the country button above does the same from a keyboard. */}
            <button
              type="button"
              tabIndex={-1}
              aria-pressed={code === shown.country}
              onClick={() => show({ country: code, text: "" })}
            >
              {name}
              <span aria-hidden className="book-dots" />
              <bdi dir="ltr">{dial}</bdi>
            </button>
          </li>
        ))}
      </ul>
      <code dir="ltr" lang="en" className="book-code">
        {highlight(isArabic ? '<PhoneInput locale="ar" />' : "<PhoneInput />")}
      </code>
    </div>
  );
}

/** Repeats in this field what was done in the other one, or picked in the book. */
function Follow({ country, text }: Shown) {
  const phone = usePhone();
  const latest = useRef(phone);
  useEffect(() => {
    latest.current = phone;
  });
  useEffect(() => {
    if (country !== latest.current.country) latest.current.setCountry(country);
    if (text !== latest.current.text) latest.current.setText(text);
  }, [country, text]);
  return null;
}
