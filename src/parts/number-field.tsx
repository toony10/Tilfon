import { forwardRef, useEffect, useImperativeHandle, type ComponentPropsWithoutRef } from "react";
import { examplePhone } from "../core/countries.js";
import { cx, usePhoneContext } from "./context.js";

export type NumberFieldProps = Omit<
  ComponentPropsWithoutRef<"input">,
  "defaultValue" | "disabled" | "form" | "name" | "readOnly" | "required" | "type" | "value"
>;

/** The box for the number itself. */
export const NumberField = forwardRef<HTMLInputElement, NumberFieldProps>(function NumberField(
  { className, style, onChange, "aria-describedby": describedBy, ...props },
  ref,
) {
  const phone = usePhoneContext();
  const { labels, numberRef, text, isValid, required, errorText } = phone;
  useImperativeHandle(ref, () => numberRef.current as HTMLInputElement);

  // Lets the browser hold back a form with a wrong number, like it does for
  // <input type="email">, with the message in the field's language.
  useEffect(() => {
    const isEmpty = text.trim() === "";
    const problem = isEmpty ? required && labels.required : !isValid && labels.invalid;
    numberRef.current?.setCustomValidity(problem || "");
  }, [labels.invalid, labels.required, numberRef, text, isValid, required]);

  return (
    <input
      type="tel"
      inputMode="tel"
      // "tel" rather than "tel-national": browsers then fill in the country
      // code too, and the field picks the right country from it.
      autoComplete="tel"
      dir="ltr"
      placeholder={examplePhone(phone.country)}
      // With an id, a <label> names the field, and this would replace it.
      aria-label={props.id || props["aria-labelledby"] ? undefined : labels.phone}
      aria-invalid={phone.invalid || undefined}
      aria-describedby={cx(describedBy, errorText ? phone.errorId : undefined) || undefined}
      {...props}
      ref={numberRef}
      form={phone.form}
      required={required}
      disabled={phone.disabled}
      readOnly={phone.readOnly}
      className={cx("tilfon-number", phone.classNames.number, className)}
      // dir="ltr" alone isn't enough: with Arabic digits, browsers would still
      // put the groups of a number in right-to-left order, its end first.
      style={{ unicodeBidi: "bidi-override", ...style }}
      value={text}
      onChange={(event) => {
        onChange?.(event);
        phone.setText(event.target.value);
      }}
    />
  );
});
