import type { ComponentPropsWithoutRef } from "react";
import { cx, usePhoneContext } from "./context.js";

export type PhoneErrorProps = Omit<ComponentPropsWithoutRef<"p">, "children">;

/** The error message, when there is one. */
export function PhoneError({ className, ...props }: PhoneErrorProps) {
  const { errorText, errorId, classNames } = usePhoneContext();
  if (!errorText) return null;
  return (
    <p
      role="alert"
      {...props}
      id={errorId}
      className={cx("tilfon-error", classNames.error, className)}
    >
      {errorText}
    </p>
  );
}
