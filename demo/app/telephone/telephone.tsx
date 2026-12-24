"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  CountryButton,
  CountryFlag,
  CountryList,
  NumberField,
  PhoneError,
  PhoneRoot,
  usePhone,
} from "tilfon";
import { Handset } from "./handset";
import { playTone } from "./tone";

const DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];
const ARABIC_ZERO = 0x660;
const toArabic = (digit: string) => String.fromCharCode(ARABIC_ZERO + Number(digit));

/** What the telephone dials by itself, once, to show how it works. */
const SAMPLE = "٠٥٠ ١٢٣ ٤٥٦٧";

/**
 * A telephone around the real field. Its screen is Tilfon, its keys have the
 * Arabic and the English digit side by side, and it picks up when the number
 * is valid.
 */
export function Telephone() {
  const [pressed, setPressed] = useState("");
  const [hasTones, setTones] = useState(false);
  const release = useRef<ReturnType<typeof setTimeout>>(undefined);

  function press(key: string) {
    clearTimeout(release.current);
    setPressed(key);
    release.current = setTimeout(() => setPressed(""), 140);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    // Not the search box in the list of countries, only the number.
    if ((event.target as Element).id !== "phone" || event.repeat) return;
    const key = event.key === "Backspace" ? "back" : event.key;
    if (/^[\d٠-٩+]$|^back$/.test(key)) press(key);
  }

  return (
    <PhoneRoot
      defaultCountry="SA"
      className="telephone"
      onKeyDown={handleKeyDown}
    >
      <PickedUp />
      <div className="telephone-body">
        <div className="telephone-screen">
          <label htmlFor="phone" className="sr-only">
            Try it: write a phone number
          </label>
          <CountryButton className="telephone-country">
            <Country />
          </CountryButton>
          <NumberField id="phone" className="telephone-number" />
          <CountryList />
          <Readout />
        </div>
        <Keys pressed={pressed} press={press} hasTones={hasTones} />
        <div className="telephone-foot">
          <span>Press the keys, or type</span>
          <button type="button" aria-pressed={hasTones} onClick={() => setTones(!hasTones)}>
            Key tones {hasTones ? "on" : "off"}
          </button>
        </div>
      </div>
      <Dialer press={press} />
    </PhoneRoot>
  );
}

function PickedUp() {
  return <Handset isUp={usePhone().isValid} />;
}

function Country() {
  const { countryName, dialCode } = usePhone();
  return (
    <>
      <CountryFlag />
      <span className="telephone-country-name">{countryName}</span>
      <span>{dialCode}</span>
      <svg aria-hidden viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="m4 6 4 4 4-4" />
      </svg>
    </>
  );
}

/** What the app around the field gets, or what's wrong with the number. */
function Readout() {
  const { value } = usePhone();
  return (
    <div className="telephone-readout">
      <output htmlFor="phone">
        Your app gets <code>{JSON.stringify(value)}</code>
      </output>
      <PhoneError className="telephone-error" />
    </div>
  );
}

function Keys({
  pressed,
  press,
  hasTones,
}: {
  pressed: string;
  press: (key: string) => void;
  hasTones: boolean;
}) {
  const { text, isValid, setText } = usePhone();

  function type(key: string) {
    press(key);
    if (hasTones) playTone(key);
    // A complete number is done, so the next key starts a new one.
    const before = isValid ? "" : text;
    if (key === "back") setText(before.trim().slice(0, -1).trim());
    else setText(key === "+" ? "+" : spaced(before + key));
  }

  // Out of the tab order: the field right above takes the same digits from a
  // keyboard. Focus stays where it is, so a touch keyboard doesn't come up.
  const key = (name: string, label: string) => ({
    type: "button" as const,
    tabIndex: -1,
    "aria-label": label,
    onMouseDown: (event: { preventDefault: () => void }) => event.preventDefault(),
    onClick: () => type(name),
  });

  return (
    <div role="group" aria-label="Keypad" dir="ltr" className="telephone-keys">
      {DIGITS.map((digit) => {
        const arabic = toArabic(digit);
        const side = pressed === digit ? "left" : pressed === arabic ? "right" : undefined;
        return (
          <div key={digit} className="telephone-key" data-pressed={side} data-digit={digit}>
            <button {...key(digit, digit)}>{digit}</button>
            <button {...key(arabic, `${digit} in Arabic digits`)} lang="ar">
              {arabic}
            </button>
          </div>
        );
      })}
      <div className="telephone-key" data-pressed={pressed === "+" ? "all" : undefined} data-digit="+">
        <button {...key("+", "Plus")}>+</button>
      </div>
      <div className="telephone-key" data-pressed={pressed === "back" ? "all" : undefined} data-digit="back">
        <button {...key("back", "Delete the last digit")}>
          <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8.6 5.5H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H8.6a2 2 0 0 1-1.5-.7L2.5 12l4.6-5.8a2 2 0 0 1 1.5-.7ZM11 9.5l5 5M16 9.5l-5 5" />
          </svg>
        </button>
      </div>
    </div>
  );
}

/** Dials the sample once the telephone comes into view, unless the visitor was faster. */
function Dialer({ press }: { press: (key: string) => void }) {
  const { setText } = usePhone();
  const marker = useRef<HTMLSpanElement>(null);
  const actions = useRef({ setText, press });
  useEffect(() => {
    actions.current = { setText, press };
  });

  useEffect(() => {
    const phone = marker.current?.closest(".telephone");
    if (!phone) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      actions.current.setText(SAMPLE);
      return;
    }

    let timer: ReturnType<typeof setTimeout> | undefined;
    let typed = 0;
    const next = () => {
      typed += SAMPLE[typed] === " " ? 2 : 1;
      actions.current.press(SAMPLE[typed - 1] ?? "");
      actions.current.setText(SAMPLE.slice(0, typed));
      timer = typed < SAMPLE.length ? setTimeout(next, 150) : undefined;
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        timer = setTimeout(next, 700);
      },
      { threshold: 0.5 },
    );
    observer.observe(phone);

    // The visitor's turn: stop, and clear a number that's only half dialed.
    const takeOver = () => {
      if (typed > 0 && typed < SAMPLE.length) actions.current.setText("");
      stop();
    };
    const stop = () => {
      observer.disconnect();
      clearTimeout(timer);
      phone.removeEventListener("pointerdown", takeOver, true);
      phone.removeEventListener("keydown", takeOver, true);
    };
    phone.addEventListener("pointerdown", takeOver, true);
    phone.addEventListener("keydown", takeOver, true);
    return stop;
  }, []);

  return <span ref={marker} hidden />;
}

/** Puts spaces where the country does: the field's placeholder is its example. */
function spaced(text: string): string {
  if (text.startsWith("+")) return text;
  const field = document.getElementById("phone") as HTMLInputElement | null;
  const digits = text.replace(/[^\d٠-٩]/g, "");
  let result = "";
  let used = 0;
  for (const sign of field?.placeholder ?? "") {
    if (used === digits.length) break;
    result += /\d/.test(sign) ? digits[used++] : sign;
  }
  return result + digits.slice(used);
}
