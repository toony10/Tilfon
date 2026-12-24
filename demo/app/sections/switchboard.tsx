"use client";

import { useState, type CSSProperties } from "react";
import {
  CountryButton,
  CountryFlag,
  CountryList,
  NumberField,
  PhoneError,
  PhoneField,
  PhoneRoot,
  type CountryCode,
} from "tilfon";
import { CopyButton } from "../ui/copy";
import { highlight } from "../ui/highlight";

const GULF: CountryCode[] = ["SA", "AE", "KW", "QA", "BH", "OM"];
const ARAB: CountryCode[] = [
  ...GULF,
  ...(["EG", "JO", "PS", "LB", "SY", "IQ", "YE", "SD"] as const),
  ...(["LY", "TN", "DZ", "MA", "MR", "SO", "DJ", "KM"] as const),
];
const JACKS: CountryCode[] = [...ARAB, "GB", "US"];
const WIRES = ["phone", "blue", "orange", "green", "red", "slate", "brown"];

/** Plug a country in and the field offers it. */
export function Switchboard({ total }: { total: number }) {
  const [plugged, setPlugged] = useState<CountryCode[]>(["SA", "AE", "EG", "JO", "MA"]);
  const code = plugged.length
    ? `<PhoneInput countries={[${plugged.map((country) => `"${country}"`).join(", ")}]} />`
    : "<PhoneInput />";

  function toggle(country: CountryCode) {
    // In the order of the board, whichever was plugged in first.
    setPlugged(
      JACKS.filter((jack) => (jack === country ? !plugged.includes(jack) : plugged.includes(jack))),
    );
  }

  return (
    <PhoneRoot
      countries={plugged.length ? plugged : undefined}
      defaultCountry={plugged[0]}
      className="scene switchboard"
    >
      <div className="switchboard-head">
        <div className="section-words">
          <h2>Offer only the countries you serve</h2>
          <p>
            Plug in the ones your app works in. The list shows those alone, and a number from
            anywhere else doesn’t count as valid.
          </p>
        </div>
        <div className="switchboard-sets">
          <button type="button" onClick={() => setPlugged(GULF)}>
            The Gulf
          </button>
          <button type="button" onClick={() => setPlugged(ARAB)}>
            Arab countries
          </button>
          <button type="button" onClick={() => setPlugged([])}>
            Unplug all
          </button>
        </div>
      </div>

      <div className="jacks">
        {JACKS.map((country, index) => {
          const isPlugged = plugged.includes(country);
          return (
            <button
              key={country}
              type="button"
              aria-pressed={isPlugged}
              onClick={() => toggle(country)}
              className="jack"
              style={
                {
                  "--row-of-4": Math.floor(index / 4),
                  "--row-of-8": Math.floor(index / 8),
                  "--wire": `var(--color-${WIRES[index % WIRES.length]})`,
                } as CSSProperties
              }
            >
              <span className="jack-name">
                <CountryFlag country={country} loading="lazy" />
                {country}
              </span>
              <span className="jack-hole" />
              {isPlugged && <span className="jack-cord" />}
            </button>
          );
        })}
      </div>

      <div className="switchboard-field">
        <div>
          <label htmlFor="offered-phone">Mobile number</label>
          <PhoneField>
            <CountryButton />
            <NumberField id="offered-phone" />
          </PhoneField>
          <CountryList />
          <PhoneError />
        </div>
        <p role="status">
          {plugged.length === 0 && `Nothing plugged in, so it offers all ${total} countries and territories.`}
          {plugged.length === 1 && "One country, so there’s nothing to pick."}
          {plugged.length > 1 && `${plugged.length} countries to pick from.`}
        </p>
        <div className="switchboard-code">
          <pre>
            <code>{highlight(code)}</code>
          </pre>
          <CopyButton text={code} />
        </div>
      </div>
    </PhoneRoot>
  );
}
