import {
  getCountries,
  getCountryCallingCode,
  getExampleNumber,
  type CountryCode,
} from "libphonenumber-js/min";
import examples from "libphonenumber-js/mobile/examples";
import { TIME_ZONES } from "./time-zones.js";

export type { CountryCode };

/** Every country with phone numbers of its own, as two-letter codes. */
export const COUNTRIES: readonly CountryCode[] = getCountries();

/** "+966" */
export function dialCode(country: CountryCode): string {
  return `+${getCountryCallingCode(country)}`;
}

/** A sample mobile number in the country's own format, for a placeholder. */
export function examplePhone(country: CountryCode): string {
  return getExampleNumber(country, examples)?.formatNational() ?? "";
}

/**
 * The visitor's country, from their device's time zone. The time zone says
 * where someone is; the browser's language doesn't (en-US is the default
 * almost everywhere). Browser only: on a server it finds the server's country.
 */
export function guessCountry(): CountryCode | undefined {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const entry = TIME_ZONES.find((zones) => zones.split(" ").includes(zone, 1));
  return entry?.slice(0, 2) as CountryCode | undefined;
}
