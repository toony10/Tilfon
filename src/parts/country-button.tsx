import { forwardRef, useImperativeHandle, type ComponentPropsWithoutRef } from "react";
import { cx, usePhoneContext } from "./context.js";
import { CountryFlag } from "./country-flag.js";
import { ChevronIcon } from "./icons.js";

export type CountryButtonProps = ComponentPropsWithoutRef<"button">;

/** Shows the selected country and opens the list. Give it children for your own look. */
export const CountryButton = forwardRef<HTMLButtonElement, CountryButtonProps>(
  function CountryButton({ className, children, onClick, onKeyDown, onMouseDown, ...props }, ref) {
    const phone = usePhoneContext();
    const { isOpen, setOpen, labels, buttonRef, numberRef } = phone;
    useImperativeHandle(ref, () => buttonRef.current as HTMLButtonElement);

    return (
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={isOpen ? phone.listId : undefined}
        aria-label={labels.countryButton
          .replace("{country}", phone.countryName)
          .replace("{code}", phone.dialCode)}
        // A server and a browser can name a country differently (Turkey, Türkiye).
        suppressHydrationWarning
        // With a single country there's nothing to pick.
        disabled={phone.disabled || phone.readOnly || phone.countries?.length === 1}
        {...props}
        ref={buttonRef}
        className={cx("tilfon-button", phone.classNames.countryButton, className)}
        onMouseDown={(event) => {
          onMouseDown?.(event);
          // Keeps the focus where it is, so checking the country halfway
          // through a number doesn't count as leaving the field.
          event.preventDefault();
        }}
        onClick={(event) => {
          onClick?.(event);
          if (event.defaultPrevented) return;
          if (isOpen) numberRef.current?.focus();
          setOpen(!isOpen);
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
          event.preventDefault();
          setOpen(true);
        }}
      >
        {children ?? (
          <>
            <CountryFlag />
            <span className="tilfon-dial">{phone.dialCode}</span>
            <ChevronIcon />
          </>
        )}
      </button>
    );
  },
);
