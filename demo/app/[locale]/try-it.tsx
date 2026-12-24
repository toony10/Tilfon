"use client";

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
import type { Locale, Texts } from "./texts";

/** The field at full size, with what it gives your app and numbers to try. */
export function TryIt({ locale, texts }: { locale: Locale; texts: Texts }) {
  return (
    <PhoneRoot
      locale={locale}
      className="[--tilfon-background:white] [--tilfon-border:currentColor] [--tilfon-radius:1.125rem]"
      classNames={{
        field: "h-18 border-2 text-xl sm:h-24 sm:text-4xl",
        error: "text-base",
      }}
    >
      <label htmlFor="try-it" className="sr-only">
        {texts.phone}
      </label>
      <PhoneField>
        <CountryButton />
        <NumberField id="try-it" />
      </PhoneField>
      <CountryList />
      <PhoneError />
      <Result title={texts.result} />
      <Examples texts={texts} />
    </PhoneRoot>
  );
}

function Result({ title }: { title: string }) {
  const { value, country, isValid } = usePhone();
  return (
    <>
      <h2 className="mt-8 font-semibold">{title}</h2>
      <dl className="mt-2">
        {Object.entries({ value, country, isValid }).map(([name, given]) => (
          <div key={name} className="flex items-baseline gap-2 py-1 font-mono">
            <dt>{name}</dt>
            <Leader />
            <dd dir="ltr">{JSON.stringify(given)}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}

function Examples({ texts }: { texts: Texts }) {
  const { setCountry, setText } = usePhone();
  const examples: [name: string, number: string, country?: CountryCode][] = [
    [texts.arabicDigits, "٠٥١ ٢٣٤ ٥٦٧٨", "SA"],
    [texts.withCode, "+20 100 123 4567"],
    [texts.doubleZero, "00971 50 123 4567"],
    [texts.incomplete, "051 234 567", "SA"],
  ];
  return (
    <>
      <h2 className="mt-8 font-semibold">{texts.examples}</h2>
      <ul className="mt-2">
        {examples.map(([name, number, country]) => (
          <li key={number}>
            <button
              type="button"
              className="group flex w-full cursor-pointer items-baseline gap-2 rounded py-1.5 text-start outline-offset-2 focus-visible:outline-2"
              onClick={() => {
                if (country) setCountry(country);
                setText(number);
              }}
            >
              <span className="underline-offset-4 group-hover:underline">{name}</span>
              <Leader />
              {/* bdo rather than dir="ltr": see NumberField on groups of Arabic digits. */}
              <bdo dir="ltr" className="whitespace-nowrap tabular-nums">
                {number}
              </bdo>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

/** The dots that lead from a name to its number, as in a phone directory. */
function Leader() {
  return <span aria-hidden className="min-w-4 flex-1 border-b-2 border-dotted border-current" />;
}
