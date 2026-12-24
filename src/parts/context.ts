import { createContext, useContext, type RefObject } from "react";
import type { CountryCode } from "../core/countries.js";
import type { PhoneLabels } from "../locales/index.js";

/** The field's state, for building parts of your own. */
export type PhoneState = {
  /** The selected country: "SA". */
  country: CountryCode;
  /** Its name in the field's language: "Saudi Arabia". */
  countryName: string;
  /** Its dial code: "+966". */
  dialCode: string;
  /** What the number box holds, as typed. */
  text: string;
  /** "+966501234567", or "" until the number is valid. */
  value: string;
  isValid: boolean;
  /** Whether the list of countries is open. */
  isOpen: boolean;
  setCountry: (country: CountryCode) => void;
  setText: (text: string) => void;
  setOpen: (open: boolean) => void;
};

/** Your own classes for the pieces of the field. */
export type PhoneClassNames = {
  /** The box around the country button and the number. */
  field?: string;
  countryButton?: string;
  flag?: string;
  number?: string;
  /** The popup with the search and the countries. */
  list?: string;
  search?: string;
  /** Each country in the list. */
  option?: string;
  error?: string;
};

export type PhoneContextValue = PhoneState & {
  locale: string;
  labels: PhoneLabels;
  countries?: readonly CountryCode[];
  topCountries: readonly CountryCode[];
  flagUrl: string;
  classNames: PhoneClassNames;
  form?: string;
  required: boolean;
  disabled: boolean;
  readOnly: boolean;
  invalid: boolean;
  errorText: string | null;
  errorId: string;
  listId: string;
  fieldRef: RefObject<HTMLDivElement | null>;
  buttonRef: RefObject<HTMLButtonElement | null>;
  numberRef: RefObject<HTMLInputElement | null>;
};

export const PhoneContext = createContext<PhoneContextValue | null>(null);

export function usePhoneContext(): PhoneContextValue {
  const context = useContext(PhoneContext);
  if (!context) throw new Error("Tilfon: this part has to be inside <PhoneRoot>.");
  return context;
}

/** The state of the field around your own part. Use it inside `<PhoneRoot>`. */
export function usePhone(): PhoneState {
  return usePhoneContext();
}

export function cx(...names: (string | undefined)[]): string {
  return names.filter(Boolean).join(" ");
}
