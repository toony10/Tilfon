"use client";

import { useState, type KeyboardEvent } from "react";
import { PhoneInput } from "tilfon";

const KEYS = [
  {
    caps: ["↑", "↓"],
    does: "Open the list from the country button, then move through it. They go around at both ends.",
  },
  {
    caps: ["A", "ي", "9"],
    does: "Search by a name in Arabic or English, a code like SA, or a dial code like 966.",
  },
  { caps: ["Enter"], does: "Pick the country and go on to the number." },
  { caps: ["Esc"], does: "Close the list, and nothing else around it." },
  { caps: ["Tab"], does: "Go on to the number, or back to the button with Shift." },
];

/** Which of the keys above was pressed, by its place in the list. */
function keyOf({ key }: KeyboardEvent): string {
  if (key === "ArrowUp") return "↑";
  if (key === "ArrowDown") return "↓";
  if (key === "Escape") return "Esc";
  if (/^\p{Script=Arabic}$/u.test(key)) return "ي";
  if (/^\p{L}$/u.test(key)) return "A";
  if (/^\p{N}$/u.test(key)) return "9";
  return key;
}

/** The keys go down on the page as you press them in the field. */
export function Keyboard() {
  const [pressed, setPressed] = useState("");
  return (
    <section id="keyboard" className="section">
      <div className="keyboard-head">
        <div className="section-words">
          <h2>Everything works from the keyboard</h2>
          <p>
            Screen readers get a name for every part and hear about a wrong number, in the field’s
            own language.
          </p>
        </div>
        <div
          onKeyDownCapture={(event) => setPressed(keyOf(event))}
          onKeyUpCapture={() => setPressed("")}
          onBlur={({ currentTarget, relatedTarget }) => {
            // Not when the focus moves within the field, as it does when the list opens.
            if (!currentTarget.contains(relatedTarget)) setPressed("");
          }}
          className="keyboard-field"
        >
          <label htmlFor="keyed-phone">Try it without your mouse</label>
          <PhoneInput id="keyed-phone" />
        </div>
      </div>
      <dl className="keyboard-keys">
        {KEYS.map(({ caps, does }) => (
          <div key={caps[0]}>
            <dt>
              {caps.map((cap) => (
                <kbd key={cap} data-pressed={cap === pressed || undefined}>
                  {cap}
                </kbd>
              ))}
            </dt>
            <dd>{does}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
