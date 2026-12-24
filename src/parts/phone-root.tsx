import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentPropsWithoutRef,
  type FocusEvent,
} from "react";
import { dialCode, guessCountry, type CountryCode } from "../core/countries.js";
import { parsePhone, type Phone } from "../core/phone.js";
import { countryName } from "../core/search.js";
import { stripMarks, toAsciiDigits } from "../core/text.js";
import { directionOf, labelsFor, type PhoneLabels } from "../locales/index.js";
import { cx, PhoneContext, type PhoneClassNames } from "./context.js";

/** More about the number, next to its value. */
export type PhoneDetails = {
  country: CountryCode;
  isValid: boolean;
  /** The text as typed. With an empty value, it tells "nothing yet" from "not a number yet". */
  text: string;
};

export type PhoneRootProps = Omit<
  ComponentPropsWithoutRef<"div">,
  "defaultValue" | "onChange"
> & {
  /** The number as "+966501234567", or "" for none. */
  value?: string | null;
  /** The number to start with, when you don't control `value`. */
  defaultValue?: string;
  /** Called on every edit, with "+966501234567", or "" until the number is valid. */
  onChange?: (value: string, details: PhoneDetails) => void;
  /** The field's language: "ar" or "en". Other languages get translated country names, and take `labels`. */
  locale?: "ar" | "en" | (string & {});
  /** Your own texts, in place of the built-in ones. */
  labels?: Partial<PhoneLabels>;
  /** The country to start on. Without it: the visitor's, from their time zone. */
  defaultCountry?: CountryCode;
  /** The countries to offer. Every country by default. */
  countries?: readonly CountryCode[];
  /** The countries to list first, in this order. */
  topCountries?: readonly CountryCode[];
  /** Where flags are, with {code} for the country: "/flags/{code}.svg". */
  flagUrl?: string;
  /** The form field's name. The form sends the number as "+966501234567". */
  name?: string;
  /** The id of the form it belongs to, when it's outside of it. */
  form?: string;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  /**
   * Your own error message, or `true` for the error look without one.
   * Without it, the field points out a wrong number when the visitor leaves
   * it; `false` turns that off.
   */
  error?: string | boolean | null;
  classNames?: PhoneClassNames;
};

const TOP_COUNTRIES: readonly CountryCode[] = ["SA", "AE", "KW", "QA", "BH", "OM", "EG"];
const FLAG_URL = "https://cdn.jsdelivr.net/npm/country-flag-icons@1.6.20/3x2/{code}.svg";

// The visitor's country is worked out once per page load. The server doesn't
// know it, so the first render goes without and the browser fills it in right
// after, with no hydration mismatch.
let guess: CountryCode | "" | undefined;
const readGuess = () => (guess ??= guessCountry() ?? "");
const readNoGuess = () => "" as const;
const neverChanges = () => () => {};

/**
 * Whether the number goes with the country shown. Goes by dial code: a number
 * typed without one stays with the country the visitor sees, even when a
 * neighbor shares the code (Canada and the US).
 */
function fits(phone: Phone, shown: CountryCode): boolean {
  return phone.e164.startsWith(dialCode(shown));
}

type State = {
  text: string;
  /** Null until the visitor, or a number, says which country it is. */
  picked: CountryCode | null;
};

/** Holds the field's state for the parts inside it. */
export const PhoneRoot = forwardRef<HTMLDivElement, PhoneRootProps>(function PhoneRoot(
  {
    value: givenValue,
    defaultValue,
    onChange,
    locale = "en",
    labels,
    defaultCountry,
    countries,
    topCountries = TOP_COUNTRIES,
    flagUrl = FLAG_URL,
    name,
    form,
    required = false,
    disabled = false,
    readOnly = false,
    error,
    classNames = {},
    className,
    onBlur,
    children,
    ...props
  },
  ref,
) {
  const id = useId();
  const fieldRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const numberRef = useRef<HTMLInputElement>(null);
  const guessed = useSyncExternalStore(neverChanges, readGuess, readNoGuess);

  const offers = (code: CountryCode) => !countries || countries.includes(code);

  /** The country in effect: the picked one, else the best starting point on offer. */
  const resolve = (picked: CountryCode | null): CountryCode =>
    [picked, defaultCountry, guessed, ...topCountries].find((code) => code && offers(code)) ||
    countries?.[0] ||
    "SA";

  /** The number in the text, if it's complete and from a country on offer. */
  const read = (text: string, country: CountryCode): Phone | null => {
    const phone = parsePhone(text, country);
    return phone && (phone.country ? offers(phone.country) : !countries) ? phone : null;
  };

  /** A number that names its country: written that country's way, with it picked. */
  const settle = (phone: Phone): State =>
    phone.country && offers(phone.country)
      ? { text: phone.national, picked: phone.country }
      : { text: phone.international, picked: null };

  const start = (value: string): State => {
    const phone = parsePhone(value, defaultCountry);
    return phone ? settle(phone) : { text: value, picked: null };
  };

  const [state, setState] = useState(() => start(givenValue ?? defaultValue ?? ""));
  const [isOpen, setOpen] = useState(false);
  const [left, setLeft] = useState(false);

  // What the setters build on, so that two of them in a row add up.
  const latest = useRef(state);
  useEffect(() => {
    latest.current = state;
  }, [state]);

  const country = resolve(state.picked);
  const phone = read(state.text, country);
  const value = phone?.e164 ?? "";

  // A new `value` from outside replaces what's typed. Our own coming back
  // doesn't: "" while someone is still typing must not clear the box.
  const [lastGiven, setLastGiven] = useState(givenValue);
  if (givenValue !== lastGiven) {
    setLastGiven(givenValue);
    if ((givenValue ?? "") !== value) {
      setState(start(givenValue ?? ""));
      setLeft(false);
    }
  }

  function change(next: State) {
    const nextCountry = resolve(next.picked);
    const nextPhone = read(next.text, nextCountry);
    latest.current = next;
    setState(next);
    setLeft(false);
    onChange?.(nextPhone?.e164 ?? "", {
      country: (nextPhone && !fits(nextPhone, nextCountry) && nextPhone.country) || nextCountry,
      isValid: nextPhone !== null,
      text: next.text,
    });
  }

  function setText(typed: string) {
    const text = stripMarks(typed);
    const { picked } = latest.current;
    // A full international number, pasted or autofilled: its country goes to
    // the button and the rest stays in the box.
    const full = /^\s*(\+|00)/.test(toAsciiDigits(text)) ? read(text, resolve(picked)) : null;
    change(full ? settle(full) : { text, picked });
  }

  function handleBlur(event: FocusEvent<HTMLDivElement>) {
    onBlur?.(event);
    const { currentTarget, relatedTarget, target } = event;
    // Not done yet: the focus is still inside, or only the window lost it.
    if (currentTarget.contains(relatedTarget) || target.ownerDocument.activeElement === target) return;
    setLeft(true);
    if (phone) {
      setState(fits(phone, country) ? { ...state, text: phone.national } : settle(phone));
    }
  }

  // Resetting the form resets the field, like any other. No dependency list:
  // it always resets to what the props say now.
  useEffect(() => {
    const owner = numberRef.current?.form;
    if (!owner) return;
    const reset = () => {
      setState(start(givenValue ?? defaultValue ?? ""));
      setLeft(false);
    };
    owner.addEventListener("reset", reset);
    return () => owner.removeEventListener("reset", reset);
  });

  const texts = { ...labelsFor(locale), ...labels };
  const isWrong = left && !phone && state.text.trim() !== "";
  const errorText = typeof error === "boolean" ? null : error || (isWrong ? texts.invalid : null);

  return (
    <PhoneContext.Provider
      value={{
        country,
        countryName: countryName(country, locale),
        dialCode: dialCode(country),
        text: state.text,
        value,
        isValid: phone !== null,
        isOpen,
        setCountry: (picked) => change({ text: latest.current.text, picked }),
        setText,
        setOpen,
        locale,
        labels: texts,
        countries,
        topCountries,
        flagUrl,
        classNames,
        form,
        required,
        disabled,
        readOnly,
        invalid: error === true || errorText !== null,
        errorText,
        errorId: `${id}-error`,
        listId: `${id}-list`,
        fieldRef,
        buttonRef,
        numberRef,
      }}
    >
      <div
        dir={directionOf(locale)}
        lang={locale}
        {...props}
        ref={ref}
        className={cx("tilfon", className)}
        onBlur={handleBlur}
      >
        {children}
        {name && <input type="hidden" name={name} form={form} value={value} disabled={disabled} />}
      </div>
    </PhoneContext.Provider>
  );
});
