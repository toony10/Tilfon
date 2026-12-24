"use client";

import { useState } from "react";
import { Choices } from "./choices";
import { CopyButton } from "./copy";
import { highlight } from "./highlight";

type Example = { file: string; code: string };

/** A block of code to copy, with the file it goes in. */
export function Code({ file, code }: Example) {
  return (
    <figure className="code">
      <figcaption>{file}</figcaption>
      <CodeText code={code} />
    </figure>
  );
}

/** The same thing done in more than one way, one at a time. */
export function CodeChoices({ label, examples }: { label: string; examples: Record<string, string> }) {
  const [name, setName] = useState(Object.keys(examples)[0] ?? "");
  return (
    <figure className="code">
      <Choices label={label} names={Object.keys(examples)} picked={name} onPick={setName} />
      <CodeText code={examples[name] ?? ""} />
    </figure>
  );
}

function CodeText({ code }: { code: string }) {
  return (
    <>
      <CopyButton text={code} />
      <pre tabIndex={0}>
        <code>{highlight(code)}</code>
      </pre>
    </>
  );
}
