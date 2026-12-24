// Makes everything here usable straight from a Next.js server page.
"use client";

export { PhoneInput, type PhoneInputProps } from "./phone-input.js";

// The parts PhoneInput is made of, to build a layout of your own.
export { CountryButton, type CountryButtonProps } from "./parts/country-button.js";
export { CountryFlag, type CountryFlagProps } from "./parts/country-flag.js";
export { CountryList, type CountryListProps } from "./parts/country-list.js";
export { NumberField, type NumberFieldProps } from "./parts/number-field.js";
export { PhoneError, type PhoneErrorProps } from "./parts/phone-error.js";
export { PhoneField, type PhoneFieldProps } from "./parts/phone-field.js";
export { PhoneRoot, type PhoneDetails, type PhoneRootProps } from "./parts/phone-root.js";
export { usePhone, type PhoneClassNames, type PhoneState } from "./parts/context.js";

export type { CountryCode } from "./core/countries.js";
export type { PhoneLabels } from "./locales/index.js";
