import { parsePhoneNumberFromString, type CountryCode } from "libphonenumber-js/min";
import { stripMarks, toAsciiDigits } from "./text.js";

// Phone numbers, on libphonenumber-js (Google's phone number rules) with its
// "min" data. That data checks each country's number lengths, not every digit
// pattern: patterns go stale as countries add new ranges, and a field that
// turns down a working number is worse than one that lets a wrong one through.

/** A complete, valid phone number. */
export type Phone = {
  /** The form to store and send: "+966501234567". */
  e164: string;
  /** Missing for the few numbers that belong to no country, like satellite phones. */
  country?: CountryCode;
  /** As written inside its country: "050 123 4567". */
  national: string;
  /** As written from abroad: "+966 50 123 4567". */
  international: string;
};

/**
 * Reads a phone number the way people write it: with spaces or dashes, in
 * Arabic digits, starting with + or 00, or without a country code when
 * `country` is given. Null if it isn't a complete, valid number, or not even
 * text: a server can pass in whatever it was sent, like `formData.get("phone")`.
 */
export function parsePhone(text: unknown, country?: CountryCode): Phone | null {
  if (typeof text !== "string") return null;
  const clean = toAsciiDigits(stripMarks(text)).trim().replace(/^00/, "+");
  // extract: false reads the whole text, so "call +966501234567 now" is not a
  // number. Servers rely on this: what passes is a number and nothing else.
  const phone = parsePhoneNumberFromString(clean, { defaultCountry: country, extract: false });
  if (!phone?.isValid()) return null;
  // An extension has no place in the stored form, so don't show one either.
  phone.ext = undefined;
  return {
    e164: phone.number,
    country: phone.country,
    national: phone.formatNational(),
    international: phone.formatInternational(),
  };
}

/** Whether it's a complete, valid phone number. */
export function isValidPhone(text: unknown, country?: CountryCode): boolean {
  return parsePhone(text, country) !== null;
}

/** The number as "+966501234567", the form to store and send, or null if it isn't valid. */
export function toE164(text: unknown, country?: CountryCode): string | null {
  return parsePhone(text, country)?.e164 ?? null;
}

/**
 * The number written for people: "+966 50 123 4567", or "050 123 4567" with
 * "national". Text that isn't a valid number comes back as it was.
 */
export function formatPhone(
  text: string,
  style: "international" | "national" = "international",
  country?: CountryCode,
): string {
  return parsePhone(text, country)?.[style] ?? text;
}
