"use client";

import { useId, useState, type CSSProperties } from "react";
import {
  CountryButton,
  CountryList,
  NumberField,
  PhoneError,
  PhoneField,
  PhoneInput,
  PhoneRoot,
  type PhoneClassNames,
} from "tilfon";
import { Code } from "../ui/code";

/** What the sliders and the colors change. */
type Settings = {
  /** In pixels. */
  radius: number;
  height: number;
  accent: string;
};

type Look = Settings & {
  /** The page around the field. */
  page: { background: string; color?: string };
  /** What the look sets besides the settings. */
  variables?: Record<string, string>;
  classNames?: PhoneClassNames;
};

/** The field's own, without any styles set. */
const DEFAULTS: Settings = { radius: 8, height: 44, accent: "currentColor" };

const LOOKS: Record<string, Look> = {
  Plain: { ...DEFAULTS, page: { background: "#f1f2f4" } },
  Round: {
    radius: 32,
    height: 60,
    accent: "#0f7650",
    page: { background: "#d8e9df" },
    variables: { "--tilfon-background": "white", "--tilfon-border": "transparent" },
  },
  Line: {
    radius: 0,
    height: 52,
    accent: "#1c57c4",
    page: { background: "#dfe9f8" },
    classNames: { field: "border-0 border-b-2 shadow-none", countryButton: "border-0 ps-0" },
  },
  Dark: {
    radius: 12,
    height: 52,
    accent: "#ffd21e",
    page: { background: "#16161a", color: "white" },
    variables: { "--tilfon-list-background": "#26262d", "--tilfon-list-color": "white" },
  },
  Block: {
    radius: 0,
    height: 56,
    accent: "#16161a",
    page: { background: "#f59a55" },
    variables: { "--tilfon-background": "white", "--tilfon-border": "#16161a" },
    classNames: { field: "border-2 shadow-[6px_6px_0_#16161a]", countryButton: "border-e-2" },
  },
  Soft: {
    radius: 16,
    height: 56,
    accent: "#cf3529",
    page: { background: "#fbe3e8" },
    variables: {
      "--tilfon-background": "rgb(255 255 255 / 0.7)",
      "--tilfon-button-background": "white",
      "--tilfon-border": "transparent",
    },
  },
};

const ACCENTS = {
  Blue: "#1c57c4",
  Green: "#0f7650",
  Red: "#cf3529",
  Yellow: "#ffd21e",
  "Text color": "currentColor",
};

/** Only what differs from the field's own look, as you would write it. */
function variablesOf(look: Look, { radius, height, accent }: Settings): Record<string, string> {
  return {
    ...(accent !== DEFAULTS.accent && { "--tilfon-accent": accent }),
    ...(radius !== DEFAULTS.radius && { "--tilfon-radius": `${radius}px` }),
    ...(height !== DEFAULTS.height && { "--tilfon-height": `${height / 16}rem` }),
    ...look.variables,
  };
}

function writeField(hasStyles: boolean, classNames?: PhoneClassNames): string {
  const className = hasStyles ? ' className="my-phone"' : "";
  if (!classNames) return `<PhoneInput${className} />`;
  const lines = Object.entries(classNames).map(([part, names]) => `    ${part}: "${names}",\n`);
  return `<PhoneInput\n${hasStyles ? `  ${className.trim()}\n` : ""}  classNames={{\n${lines.join("")}  }}\n/>`;
}

function writeStyles(variables: Record<string, string>): string {
  const lines = Object.entries(variables).map(([name, value]) => `  ${name}: ${value};\n`);
  return lines.length ? `.my-phone {\n${lines.join("")}}` : "/* Nothing to set for this one. */";
}

export function Looks() {
  const group = useId();
  const [name, setName] = useState("Round");
  const look = LOOKS[name] ?? LOOKS.Plain!;
  const [settings, setSettings] = useState<Settings>(look);
  // The accent only shows on a field in use, so that's how it looks after a change of color.
  const [showsFocus, setShowsFocus] = useState(false);

  function change(changed: Partial<Settings>) {
    setSettings({ ...settings, ...changed });
    setShowsFocus("accent" in changed);
  }

  const variables = variablesOf(look, settings);

  return (
    <div className="looks">
      <div className="looks-stage" style={look.page}>
        <PhoneRoot
          classNames={look.classNames}
          style={variables as CSSProperties}
          className="looks-field"
        >
          <label htmlFor="styled-phone">Mobile number</label>
          <PhoneField {...(showsFocus && { "data-open": true })}>
            <CountryButton />
            <NumberField id="styled-phone" />
          </PhoneField>
          <CountryList />
          <PhoneError />
        </PhoneRoot>
        <div className="looks-settings">
          <label>
            Corners
            <input
              type="range"
              min="0"
              max="36"
              value={settings.radius}
              onChange={(event) => change({ radius: event.target.valueAsNumber })}
            />
          </label>
          <label>
            Height
            <input
              type="range"
              min="36"
              max="72"
              step="2"
              value={settings.height}
              onChange={(event) => change({ height: event.target.valueAsNumber })}
            />
          </label>
          <fieldset>
            <legend>Accent</legend>
            {Object.entries(ACCENTS).map(([color, value]) => (
              <label key={color} title={color} style={{ background: value }}>
                <input
                  type="radio"
                  name={`${group}-accent`}
                  aria-label={color}
                  checked={settings.accent === value}
                  onChange={() => change({ accent: value })}
                />
              </label>
            ))}
          </fieldset>
        </div>
      </div>

      <fieldset className="looks-choices">
        <legend className="sr-only">Look</legend>
        {Object.entries(LOOKS).map(([key, option]) => (
          <label key={key} style={option.page}>
            <input
              type="radio"
              name={`${group}-look`}
              checked={key === name}
              onChange={() => {
                setName(key);
                setSettings(option);
                setShowsFocus(false);
              }}
            />
            <span aria-hidden inert className="looks-small">
              <PhoneInput
                classNames={option.classNames}
                style={variablesOf(option, option) as CSSProperties}
              />
            </span>
            {key}
          </label>
        ))}
      </fieldset>

      <div className="looks-code">
        <Code file="contact-form.tsx" code={writeField(Object.keys(variables).length > 0, look.classNames)} />
        <Code file="styles.css" code={writeStyles(variables)} />
      </div>
    </div>
  );
}
