"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Choices } from "../ui/choices";
import { highlight } from "../ui/highlight";

const PARTS = {
  PhoneRoot: "Holds the number, the country and the language. It takes the same options as PhoneInput.",
  PhoneField: "The box around the button and the number. It runs left to right in every language.",
  CountryButton: "Shows the country and opens the list. Give it children for a look of your own.",
  CountryFlag: "The picked country’s flag, or another’s with the country option.",
  NumberField: "The box for the number. It takes anything an <input> does.",
  PhoneError: "The message, when there is one.",
  CountryList: "The countries, with a search. It’s only there while it’s open.",
} as const;

type Part = keyof typeof PARTS;

/**
 * Where a part lies on the drawing, in pixels. Once apart, it floats `level`
 * steps high, and `away` from the others so that they don't hide behind it.
 */
type Place = { x: number; y: number; width: number; height: number; level: number; away?: number };

/** Two ways to put them together, as code and as a drawing. */
const LAYOUTS = {
  "As it comes": {
    code: [
      ["PhoneRoot", "<PhoneRoot>"],
      ["PhoneField", "  <PhoneField>"],
      ["CountryButton", "    <CountryButton>"],
      ["CountryFlag", "      <CountryFlag />"],
      ["CountryButton", "    </CountryButton>"],
      ["NumberField", "    <NumberField />"],
      ["PhoneField", "  </PhoneField>"],
      ["CountryList", "  <CountryList />"],
      ["PhoneError", "  <PhoneError />"],
      ["PhoneRoot", "</PhoneRoot>"],
    ],
    places: {
      PhoneRoot: { x: -28, y: -28, width: 476, height: 372, level: 0 },
      PhoneField: { x: 0, y: 0, width: 420, height: 60, level: 1 },
      CountryButton: { x: 0, y: 0, width: 142, height: 60, level: 2 },
      CountryFlag: { x: 18, y: 18, width: 36, height: 24, level: 3 },
      NumberField: { x: 142, y: 0, width: 278, height: 60, level: 2 },
      PhoneError: { x: 0, y: 70, width: 420, height: 34, level: 1 },
      CountryList: { x: 0, y: 70, width: 286, height: 244, level: 1.25, away: 86 },
    },
  },
  "As in the telephone": {
    code: [
      ["PhoneRoot", "<PhoneRoot>"],
      ["CountryButton", "  <CountryButton>"],
      ["CountryFlag", "    <CountryFlag />"],
      ["CountryButton", "    {countryName} {dialCode}"],
      ["CountryButton", "  </CountryButton>"],
      ["NumberField", "  <NumberField />"],
      ["CountryList", "  <CountryList />"],
      ["PhoneError", "  <PhoneError />"],
      ["PhoneRoot", "</PhoneRoot>"],
    ],
    places: {
      PhoneRoot: { x: -28, y: -28, width: 476, height: 372, level: 0 },
      PhoneField: null,
      CountryButton: { x: 0, y: 0, width: 420, height: 46, level: 2 },
      CountryFlag: { x: 18, y: 12, width: 33, height: 22, level: 3 },
      NumberField: { x: 0, y: 54, width: 420, height: 78, level: 2 },
      PhoneError: { x: 0, y: 142, width: 420, height: 34, level: 1 },
      CountryList: { x: 0, y: 142, width: 286, height: 172, level: 1.25, away: 86 },
    },
  },
} satisfies Record<string, { code: [Part, string][]; places: Record<Part, Place | null> }>;

type Layout = keyof typeof LAYOUTS;
const NAMES = Object.keys(LAYOUTS) as Layout[];

/** The field taken apart: point at a line of code to see its part, or the other way around. */
export function Parts() {
  const [layout, setLayout] = useState<Layout>("As it comes");
  const [part, setPart] = useState<Part>("CountryButton");
  const { ref, apart, setApart, isMoved } = useApart();
  const { code, places } = LAYOUTS[layout];
  const isStacked = layout !== "As it comes";

  const drawing: Record<Part, ReactNode> = {
    PhoneRoot: null,
    PhoneField: null,
    CountryButton: isStacked ? (
      <>
        <span>Saudi Arabia</span>
        <span className="ms-auto">+966</span>
      </>
    ) : (
      "+966"
    ),
    CountryFlag: null,
    NumberField: "050 123 4567",
    PhoneError: "Enter a valid phone number.",
    CountryList: ["Saudi Arabia", "Kuwait", "Qatar", "Egypt"].map((name) => <span key={name}>{name}</span>),
  };

  return (
    <section id="parts" className="section parts">
      <div className="parts-code">
        <div className="section-words">
          <h2>Take it apart and build your own</h2>
          <p>
            Seven parts make up the field. Put them in another order, leave some out, or add your
            own between them. The telephone at the top of this page is made that way.
          </p>
        </div>
        <Choices label="Layout" names={NAMES} picked={layout} onPick={setLayout} />
        <ol className="parts-lines">
          {code.map(([name, line], index) => (
            <li key={`${name}-${index}`}>
              <button
                type="button"
                aria-pressed={name === part}
                onPointerEnter={() => setPart(name)}
                onFocus={() => setPart(name)}
                onClick={() => setPart(name)}
              >
                {highlight(line)}
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div ref={ref} className="parts-model">
        <div
          aria-hidden
          className="parts-drawing"
          style={{ "--apart": apart, transitionDuration: isMoved ? "0s" : undefined } as CSSProperties}
        >
          {(Object.keys(PARTS) as Part[]).map((name) => {
            const place: Place | null = places[name];
            return (
              <div
                key={name}
                data-part={name}
                data-picked={name === part || undefined}
                data-out={!place || undefined}
                onPointerEnter={() => setPart(name)}
                style={
                  place
                    ? ({
                        left: place.x,
                        top: place.y,
                        width: place.width,
                        height: place.height,
                        "--level": place.level,
                        "--away": `${place.away ?? 0}px`,
                      } as CSSProperties)
                    : undefined
                }
              >
                {drawing[name]}
              </div>
            );
          })}
        </div>
        <p role="status" className="parts-about">
          <b>{part}</b> {PARTS[part]}
        </p>
        <label className="parts-slider">
          Together
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={apart}
            aria-label="How far apart the parts are"
            onChange={(event) => setApart(event.target.valueAsNumber)}
          />
          Apart
        </label>
      </div>
    </section>
  );
}

/** Comes apart once, when it scrolls into view. After that it's up to the slider. */
function useApart() {
  const ref = useRef<HTMLDivElement>(null);
  const [apart, set] = useState(0);
  const [isMoved, setMoved] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        set(1);
      },
      { threshold: 0.6 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);
  function setApart(next: number) {
    setMoved(true);
    set(next);
  }
  return { ref, apart, setApart, isMoved };
}
