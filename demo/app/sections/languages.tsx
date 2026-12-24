import { dialCode, type CountryCode } from "tilfon/core";
import { PhoneBook, type BookPage } from "./phone-book";

const COUNTRIES: CountryCode[] = [
  ...(["DZ", "BH", "EG", "FR", "DE", "IN", "IQ", "JO", "KW", "LB", "LY"] as const),
  ...(["MA", "OM", "PS", "QA", "SA", "SD", "SY", "TN", "TR", "AE", "YE"] as const),
];

/** A page of the phone book. Made on the server, so every browser gets the same names. */
function page(locale: string): BookPage {
  const names = new Intl.DisplayNames([locale], { type: "region", style: "short" });
  const { compare } = new Intl.Collator(locale);
  return {
    locale,
    entries: COUNTRIES.map((code) => ({ code, name: names.of(code) ?? code, dial: dialCode(code) })).sort(
      (a, b) => compare(a.name, b.name),
    ),
  };
}

export function Languages() {
  return (
    <section id="languages" className="section">
      <div className="section-words">
        <h2>Arabic, English, or both in one app</h2>
        <p>
          Country names, search, messages and direction follow the language. The number itself
          always reads from left to right. Type on one page and the other follows.
        </p>
      </div>
      <PhoneBook left={page("en")} right={page("ar")} />
      <div className="notes">
        <p>
          For an app in both languages, pass the page’s own: <code>locale={"{locale}"}</code>. With
          next-intl, that’s what <code>useLocale()</code> gives you.
        </p>
        <p>
          Other languages work too. The browser translates the country names, and you write the
          other texts in <code>labels</code>.
        </p>
      </div>
    </section>
  );
}
