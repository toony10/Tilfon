"use client";

import { useState } from "react";
import { formatPhone, isValidPhone, parsePhone, toE164 } from "tilfon/core";
import { highlight } from "../ui/highlight";

const SAMPLES = ["٠٥٠ ١٢٣ ٤٥٦٧", "+20 100 123 4567", "00971 50 123 4567", "+966 50"];

/** Code that runs as you type into it. */
export function Server() {
  const [typed, setTyped] = useState(SAMPLES[0] ?? "");
  const phone = toE164(typed, "SA");
  const lines: [code: string, result: unknown][] = [
    ['const phone = toE164(typed, "SA");', phone],
    ['isValidPhone(typed, "SA");', isValidPhone(typed, "SA")],
    ["formatPhone(phone);", phone && formatPhone(phone)],
    ['formatPhone(phone, "national");', phone && formatPhone(phone, "national")],
    ["parsePhone(phone)?.country;", phone ? parsePhone(phone)?.country : undefined],
  ];

  return (
    <section id="server" className="section">
      <div className="section-words">
        <h2>The same rules on your server</h2>
        <p>
          <code>tilfon/core</code> has them without React, for servers and scripts. Change the
          number and see what each one gives back.
        </p>
      </div>
      <div className="code console">
        <p className="console-line">
          <code>{highlight('import { … } from "tilfon/core";')}</code>
        </p>
        <p className="console-line">
          <code>{highlight("const typed =")}</code>
          <input
            type="text"
            dir="ltr"
            aria-label="The number to read"
            autoComplete="off"
            spellCheck={false}
            value={typed}
            onChange={(event) => setTyped(event.target.value)}
          />
        </p>
        <dl>
          {lines.map(([code, result]) => (
            <div key={code} className="console-line">
              <dt>
                <code>{highlight(code)}</code>
              </dt>
              <dd>
                <output data-nothing={!result || undefined}>{JSON.stringify(result) ?? "undefined"}</output>
              </dd>
            </div>
          ))}
        </dl>
        <div className="console-samples">
          <span>Try</span>
          {SAMPLES.map((sample) => (
            <button key={sample} type="button" aria-pressed={sample === typed} onClick={() => setTyped(sample)}>
              <bdo dir="ltr">{sample}</bdo>
            </button>
          ))}
        </div>
      </div>
      <div className="notes">
        <p>
          Valid means the number has the right length for its country. Only a message or a call can
          tell whether someone has it.
        </p>
        <p>
          In Arabic text a phone number needs its own direction, or the browser shuffles it:{" "}
          <code>{'<bdi dir="ltr">{formatPhone(phone)}</bdi>'}</code>
        </p>
      </div>
    </section>
  );
}
