"use client";

import { useEffect, useState } from "react";
import { CountryFlag, PhoneRoot } from "tilfon";
// The search in the field's list. The package doesn't export it, so it comes from the build.
import { countryList, searchCountries } from "../../../dist/core/search.js";

/** Countries as people type them, and the language of the list they type them in. */
const SAMPLES = [
  { text: "الامارات", note: "No hamza mark", locale: "en" },
  { text: "السعوديه", note: "ه in place of\u00a0ة", locale: "en" },
  { text: "هند", note: "No “the” in front", locale: "en" },
  { text: "بريطانيا", note: "The everyday name", locale: "en" },
  { text: "egypt", note: "English in an Arabic list", locale: "ar" },
  { text: "٩٦٥", note: "Dial code in Arabic digits", locale: "en" },
] as const;

/** How many countries fit on the screen. */
const ROWS = 3;

/** A telephone with words for keys. Each one is typed into the field's own search. */
export function Finder() {
  const [locale, setLocale] = useState<string>(SAMPLES[0].locale);
  const [wanted, setWanted] = useState<string>(SAMPLES[0].text);
  const [typed, setTyped] = useState(wanted);
  const found = typed.trim() ? searchCountries(countryList(locale), typed) : [];
  const count = found.length === 1 ? "1 country" : `${found.length || "No"} countries`;

  // After a key, the rest of its word follows letter by letter.
  useEffect(() => {
    if (typed === wanted) return;
    const next = setTimeout(() => setTyped(wanted.slice(0, typed.length + 1)), 80);
    return () => clearTimeout(next);
  }, [typed, wanted]);

  function press(sample: (typeof SAMPLES)[number]) {
    const isCalm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setLocale(sample.locale);
    setWanted(sample.text);
    setTyped(isCalm ? sample.text : sample.text.slice(0, 1));
  }

  return (
    <div className="finder">
      <PhoneRoot locale={locale} className="finder-screen">
        <label htmlFor="country-search" dir="ltr" lang="en">
          Type a country, or press a key
        </label>
        <input
          id="country-search"
          type="text"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          value={typed}
          onChange={(event) => {
            setWanted(event.target.value);
            setTyped(event.target.value);
          }}
        />
        <ul>
          {found.slice(0, ROWS).map(({ code, name, dial }) => (
            <li key={code}>
              <CountryFlag country={code} />
              <span className="finder-name">{name}</span>
              <bdi dir="ltr">{dial}</bdi>
            </li>
          ))}
        </ul>
        <p dir="ltr" lang="en">
          {typed.trim() && count}
        </p>
        {/* Read out once the word is whole, not at every letter. */}
        <p role="status" dir="ltr" lang="en" className="sr-only">
          {typed === wanted && typed.trim() && `${count} found. ${found[0]?.name ?? ""}`}
        </p>
      </PhoneRoot>
      <div role="group" aria-label="Examples" className="finder-keys">
        {SAMPLES.map((sample) => (
          <button
            key={sample.text}
            type="button"
            aria-pressed={sample.text === wanted && sample.locale === locale}
            onClick={() => press(sample)}
          >
            <span className="finder-word">{sample.text}</span>
            {sample.note}
          </button>
        ))}
      </div>
    </div>
  );
}
