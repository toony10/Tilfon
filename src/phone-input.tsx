import { forwardRef } from "react";
import { CountryButton } from "./parts/country-button.js";
import { CountryList } from "./parts/country-list.js";
import { NumberField, type NumberFieldProps } from "./parts/number-field.js";
import { PhoneError } from "./parts/phone-error.js";
import { PhoneField } from "./parts/phone-field.js";
import { PhoneRoot, type PhoneRootProps } from "./parts/phone-root.js";

type FieldProps = Pick<
  PhoneRootProps,
  | "value"
  | "defaultValue"
  | "onChange"
  | "locale"
  | "labels"
  | "defaultCountry"
  | "countries"
  | "topCountries"
  | "flagUrl"
  | "name"
  | "form"
  | "required"
  | "disabled"
  | "readOnly"
  | "error"
  | "classNames"
  | "className"
  | "style"
>;

/** Takes the field's own props, and any other `<input>` prop for the number box. */
export type PhoneInputProps = FieldProps & Omit<NumberFieldProps, keyof FieldProps>;

/** A phone number with its country. The ref is the number's `<input>`. */
export const PhoneInput = forwardRef<HTMLInputElement, PhoneInputProps>(function PhoneInput(
  {
    value,
    defaultValue,
    onChange,
    locale,
    labels,
    defaultCountry,
    countries,
    topCountries,
    flagUrl,
    name,
    form,
    required,
    disabled,
    readOnly,
    error,
    classNames,
    className,
    style,
    ...inputProps
  },
  ref,
) {
  const fieldProps: FieldProps = {
    value,
    defaultValue,
    onChange,
    locale,
    labels,
    defaultCountry,
    countries,
    topCountries,
    flagUrl,
    name,
    form,
    required,
    disabled,
    readOnly,
    error,
    classNames,
    className,
    style,
  };
  return (
    <PhoneRoot {...fieldProps}>
      <PhoneField>
        <CountryButton />
        <NumberField {...inputProps} ref={ref} />
      </PhoneField>
      <CountryList />
      <PhoneError />
    </PhoneRoot>
  );
});
