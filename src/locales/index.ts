import { ar } from "./ar.js";
import { en } from "./en.js";

/** Every text the field shows or reads out. */
export type PhoneLabels = {
  /** Read out for the number box when it has no label of its own. */
  phone: string;
  /** Read out for the country button. {country} and {code} are filled in. */
  countryButton: string;
  /** Read out for the list of countries. */
  countries: string;
  /** Hint in the search box. */
  search: string;
  /** Shown when a search finds nothing. */
  empty: string;
  /** Shown when the number isn't valid. */
  invalid: string;
  /** Shown by the browser when a required field is left empty. */
  required: string;
};

const RIGHT_TO_LEFT = ["ar", "ckb", "dv", "fa", "he", "ps", "sd", "ug", "ur", "yi"];

function language(locale: string): string {
  return locale.toLowerCase().split("-")[0] ?? "";
}

/** Arabic for any Arabic locale ("ar", "ar-EG"), English for the rest. */
export function labelsFor(locale: string): PhoneLabels {
  return language(locale) === "ar" ? ar : en;
}

/** The reading direction of a language. */
export function directionOf(locale: string): "ltr" | "rtl" {
  return RIGHT_TO_LEFT.includes(language(locale)) ? "rtl" : "ltr";
}
