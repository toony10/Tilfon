import { forwardRef, useImperativeHandle, type ComponentPropsWithoutRef } from "react";
import { cx, usePhoneContext } from "./context.js";

export type PhoneFieldProps = ComponentPropsWithoutRef<"div">;

/**
 * The box around the country button and the number. It runs left to right in
 * every language, because that's how phone numbers are read.
 */
export const PhoneField = forwardRef<HTMLDivElement, PhoneFieldProps>(function PhoneField(
  { className, ...props },
  ref,
) {
  const { fieldRef, classNames, invalid, disabled, isOpen } = usePhoneContext();
  useImperativeHandle(ref, () => fieldRef.current as HTMLDivElement);
  return (
    <div
      dir="ltr"
      data-invalid={invalid || undefined}
      data-disabled={disabled || undefined}
      data-open={isOpen || undefined}
      {...props}
      ref={fieldRef}
      className={cx("tilfon-field", classNames.field, className)}
    />
  );
});
