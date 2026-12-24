import type { ReactNode } from "react";

// Just enough to color the examples on this page. A real highlighter would
// weigh more than the package it explains.
const TOKENS = new RegExp(
  [
    String.raw`(?<comment>\/\/.*|\/\*[\s\S]*?\*\/)`,
    String.raw`(?<string>"[^"\n]*")`,
    String.raw`(?<tag><\/?[\w.]*|\/>|(?<!=)>)`,
    String.raw`(?<name>--[\w-]+|@[\w-]+|\b[\w-]+(?==["{]))`,
    String.raw`(?<keyword>\b(?:import|from|export|default|async|function|const|return|if|npm|pnpm|yarn|bun)\b)`,
    String.raw`(?<call>\b[a-z]\w*(?=\())`,
  ].join("|"),
  "g",
);

/** Code as colored text. */
export function highlight(code: string): ReactNode[] {
  const parts: ReactNode[] = [];
  let end = 0;
  for (const match of code.matchAll(TOKENS)) {
    const [kind] = Object.entries(match.groups ?? {}).find(([, text]) => text !== undefined) ?? [];
    parts.push(code.slice(end, match.index));
    parts.push(
      <span key={match.index} className={`code-${kind}`}>
        {match[0]}
      </span>,
    );
    end = match.index + match[0].length;
  }
  parts.push(code.slice(end));
  return parts;
}
