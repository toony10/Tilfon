"use client";

import { useEffect, useRef, useState } from "react";
import { AUTHOR, GITHUB, NPM } from "./links";

const SECTIONS = [
  ["numbers", "What it does"],
  ["why", "Why Tilfon"],
  ["install", "Install"],
  ["languages", "Languages"],
  ["forms", "Forms"],
  ["styling", "Styling"],
  ["countries", "Countries"],
  ["parts", "Parts"],
  ["server", "On the server"],
  ["keyboard", "Keyboard"],
  ["options", "All options"],
  ["size", "Size and browsers"],
] as const;

/** The page's index: beside it on a wide screen, in a menu on a narrow one. */
export function PageIndex({ version }: { version: string }) {
  const current = useCurrentSection();
  const menu = useRef<HTMLDivElement>(null);

  const links = (
    <ul className="page-index-links">
      {SECTIONS.map(([id, name]) => (
        <li key={id}>
          <a href={`#${id}`} aria-current={current === id || undefined}>
            {name}
          </a>
        </li>
      ))}
    </ul>
  );
  const elsewhere = (
    <ul className="page-index-links">
      <li>
        <a href={GITHUB}>GitHub</a>
      </li>
      <li>
        <a href={NPM}>npm</a>
      </li>
      <li>
        <a href={AUTHOR} target="_blank">
          Author
          <svg
            aria-hidden
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="ms-1.5 inline size-[0.7em] align-baseline"
          >
            <path d="M2 10 10 2M3.5 2H10v6.5" />
          </svg>
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </li>
    </ul>
  );

  return (
    <header className="page-index">
      <a href="#top" className="page-index-name">
        Tilfon
      </a>
      <nav aria-label="On this page" className="page-index-wide">
        {links}
        <div className="mt-auto">
          {elsewhere}
          <p className="mt-3 text-base text-quiet">Version {version}</p>
        </div>
      </nav>

      <button type="button" popoverTarget="page-menu" className="page-index-toggle">
        Menu
      </button>
      <div
        ref={menu}
        id="page-menu"
        popover="auto"
        className="page-menu"
        onClick={(event) => {
          if ((event.target as Element).closest("a")) menu.current?.hidePopover();
        }}
      >
        <nav aria-label="On this page">
          {links}
          {elsewhere}
        </nav>
      </div>
    </header>
  );
}

/** The section being read: the last one whose top went past the upper third. */
function useCurrentSection() {
  const [current, setCurrent] = useState("");
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight / 3;
      const passed = SECTIONS.filter(([id]) => {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        return top !== undefined && top < line;
      });
      setCurrent(passed.at(-1)?.[0] ?? "");
    };
    const request = () => {
      frame ||= requestAnimationFrame(update);
    };
    request();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, []);
  return current;
}
