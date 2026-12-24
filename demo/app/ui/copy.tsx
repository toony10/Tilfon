"use client";

import { useRef, useState } from "react";

function useCopy(text: string) {
  const [isCopied, setCopied] = useState(false);
  const reset = useRef<ReturnType<typeof setTimeout>>(undefined);
  async function copy() {
    await navigator.clipboard.writeText(text);
    clearTimeout(reset.current);
    setCopied(true);
    reset.current = setTimeout(() => setCopied(false), 2000);
  }
  return { isCopied, copy };
}

/** The install command as a button that copies it. */
export function InstallButton() {
  const command = "npm install tilfon";
  const { isCopied, copy } = useCopy(command);
  return (
    <button type="button" onClick={copy} className="button">
      <span className="sr-only">Copy{" "}</span>
      <code className="font-mono">{command}</code>
      <CopyIcon isCopied={isCopied} />
    </button>
  );
}

/** Copies the code it stands next to. */
export function CopyButton({ text }: { text: string }) {
  const { isCopied, copy } = useCopy(text);
  return (
    <button type="button" onClick={copy} aria-label="Copy the code" className="copy-button">
      <CopyIcon isCopied={isCopied} />
    </button>
  );
}

function CopyIcon({ isCopied }: { isCopied: boolean }) {
  return (
    <>
      <svg
        aria-hidden
        viewBox="0 0 20 20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-[1.2em] flex-none"
      >
        {isCopied ? (
          <path d="m4 10.8 4 4 8-9.3" />
        ) : (
          <path d="M7.2 7.2V4.8A1.8 1.8 0 0 1 9 3h6.2A1.8 1.8 0 0 1 17 4.8V11a1.8 1.8 0 0 1-1.8 1.8h-2.4M4.8 7.2H11A1.8 1.8 0 0 1 12.8 9v6.2A1.8 1.8 0 0 1 11 17H4.8A1.8 1.8 0 0 1 3 15.2V9a1.8 1.8 0 0 1 1.8-1.8Z" />
        )}
      </svg>
      <span role="status" className="sr-only">
        {isCopied && "Copied"}
      </span>
    </>
  );
}
