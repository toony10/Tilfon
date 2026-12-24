import { COUNTRIES, dialCode, type CountryCode } from "./countries.js";
import { toAsciiDigits } from "./text.js";

/** A country as the list shows it. */
export type Country = {
  code: CountryCode;
  name: string;
  /** "+966" */
  dial: string;
  /** What a search can match, in Arabic and English whatever the list's language. */
  words: readonly string[];
};

// Names come from the browser, so there are no lists to ship or translate.
// These three use the standard short name: "Hong Kong", not "Hong Kong SAR China".
const SHORT_NAMES: readonly CountryCode[] = ["HK", "MO", "PS"];

// What people type that the standard names don't contain.
const ALSO_KNOWN_AS: Partial<Record<CountryCode, readonly string[]>> = {
  AE: ["UAE"],
  CD: ["DRC"],
  CI: ["Ivory Coast"],
  CV: ["Cabo Verde"],
  CZ: ["Czech Republic"],
  GB: ["UK", "England", "Britain", "Scotland", "Wales", "بريطانيا", "إنجلترا"],
  NL: ["Holland"],
  PS: ["Palestinian Territories", "الأراضي الفلسطينية"],
  SA: ["KSA"],
  SZ: ["Swaziland"],
  TL: ["East Timor"],
  TR: ["Turkey"],
  US: ["USA", "America", "أمريكا"],
};

const namers = new Map<string, (country: CountryCode) => string>();

/** The country's name in a language: "Egypt", "مصر". */
export function countryName(country: CountryCode, locale: string): string {
  let namer = namers.get(locale);
  if (!namer) {
    const long = new Intl.DisplayNames([locale], { type: "region" });
    const short = new Intl.DisplayNames([locale], { type: "region", style: "short" });
    namer = (code) => (SHORT_NAMES.includes(code) ? short : long).of(code) ?? code;
    namers.set(locale, namer);
  }
  return namer(country);
}

const lists = new Map<string, readonly Country[]>();

/** Every country, named and sorted for a language. Made once per language. */
export function countryList(locale: string): readonly Country[] {
  let list = lists.get(locale);
  if (!list) {
    const { compare } = new Intl.Collator(locale);
    list = COUNTRIES.map((code) => ({
      code,
      name: countryName(code, locale),
      dial: dialCode(code),
      words: [
        ...new Set([locale, "en", "ar"].map((language) => countryName(code, language))),
        ...(ALSO_KNOWN_AS[code] ?? []),
      ].map(fold),
    })).sort((a, b) => compare(a.name, b.name));
    lists.set(locale, list);
  }
  return list;
}

/**
 * Text reduced to what a search compares. Case, accents and punctuation go,
 * and so do the Arabic spellings people swap or skip: الإمارات and الامارات,
 * السعودية and السعوديه, short vowels, the stretching line (ـ).
 */
export function fold(text: string): string {
  return toAsciiDigits(text)
    .toLowerCase()
    .normalize("NFKD") // parts accents and hamzas from their letters
    .replace(/[\p{M}\u0640]/gu, "")
    .replace(/ة/g, "ه")
    .replace(/[ىی]/g, "ي")
    .replace(/ک/g, "ك")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

/**
 * The countries that match a search, best first: by name in Arabic or
 * English, by code ("SA"), or by dial code ("966", "+966", "00966").
 */
export function searchCountries(list: readonly Country[], query: string): readonly Country[] {
  const text = fold(query);
  if (!text) return list;
  if (/^[\d ]+$/.test(text)) {
    const digits = text.replace(/ /g, "").replace(/^0+/, "");
    // Either way around: "96" is a code still being typed, "966501234567" a
    // whole number, which finds its country too.
    return list.filter(({ dial }) => {
      const code = dial.slice(1);
      return code.startsWith(digits) || digits.startsWith(code);
    });
  }
  return list
    .map((country) => ({ country, rank: rankName(country, text) }))
    .filter((match) => match.rank !== NO_MATCH)
    .sort((a, b) => a.rank - b.rank) // keeps the list's order within a rank
    .map((match) => match.country);
}

const NO_MATCH = -1;

function rankName({ code, words }: Country, text: string): number {
  // Arabic names often start with "the" (الهند), and people leave it out (هند).
  const forms = [text, `ال${text}`];
  if (code.toLowerCase() === text || words.some((word) => forms.includes(word))) return 0;
  if (words.some((word) => forms.some((form) => word.startsWith(form)))) return 1;
  if (words.some((word) => forms.some((form) => word.includes(` ${form}`)))) return 2;
  if (words.some((word) => word.includes(text))) return 3;
  return NO_MATCH;
}
