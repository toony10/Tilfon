"use client";

import { useState } from "react";
import { PhoneInput } from "tilfon";
import { Choices } from "../ui/choices";
import { CopyButton } from "../ui/copy";
import { highlight } from "../ui/highlight";

const COMMANDS = {
  npm: "npm install tilfon",
  pnpm: "pnpm add tilfon",
  yarn: "yarn add tilfon",
  bun: "bun add tilfon",
};
const MANAGERS = ["npm", "pnpm", "yarn", "bun"] as const;

const CODE = `import { useState } from "react";
import { PhoneInput } from "tilfon";
import "tilfon/styles.css";

export function ContactForm() {
  const [phone, setPhone] = useState("");
  return (
    <>
      <label htmlFor="phone">Mobile number</label>
      <PhoneInput id="phone" value={phone} onChange={setPhone} />
    </>
  );
}`;

export function Install() {
  const [manager, setManager] = useState<(typeof MANAGERS)[number]>("npm");
  const [phone, setPhone] = useState("");
  const [before, after] = CODE.split(/(?<=useState\(""\);)/);

  return (
    <section id="install" className="section">
      <div className="section-words">
        <h2>Add it to your form</h2>
        <p>Install the package, import its styles once, and put the field where you need it.</p>
      </div>

      <div className="install-command">
        <Choices label="Package manager" names={MANAGERS} picked={manager} onPick={setManager} />
        <code>{COMMANDS[manager]}</code>
        <CopyButton text={COMMANDS[manager]} />
      </div>

      <div className="install-use">
        <figure className="code">
          <figcaption>contact-form.tsx</figcaption>
          <CopyButton text={CODE} />
          <pre tabIndex={0}>
            <code>
              {highlight(before ?? "")}
              <mark>{JSON.stringify(phone)}</mark>
              {highlight(after ?? "")}
            </code>
          </pre>
        </figure>
        <div className="install-result">
          <label htmlFor="contact-phone">Mobile number</label>
          <PhoneInput id="contact-phone" value={phone} onChange={setPhone} />
        </div>
      </div>
    </section>
  );
}
