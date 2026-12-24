"use client";

import { useEffect, useRef } from "react";

// One unit is a sixteenth of the telephone's font size, so the drawing grows
// and shrinks with the rest of it. The telephone itself is 440 units wide.

type Point = [x: number, y: number];

/** The handset from the front, 472 by 112 units. */
export const HANDSET =
  "M-16 104V66C-16 28 14 4 52 4h336c38 0 68 24 68 62v38c0 7-5 12-12 12H336c-7 0-12-5-12-12V92c0-15-11-25-26-25H142c-15 0-26 10-26 25v12c0 7-5 12-12 12H-4c-7 0-12-5-12-12Z";

/** Where the cord leaves the handset, and where it goes into the telephone. */
const HANDSET_END: Point = [2, 78];
const BODY_END: Point = [6, 512];
/** The point the handset turns around: its end with the cord, which stays low. */
const PIVOT: Point = [52, 96];

/** The handset's place: 0 on the hook, 1 picked up. */
function pose(lift: number) {
  return { x: -10 * lift, y: -26 * lift, turn: -9.5 * lift };
}

/** The coiled cord, hanging between its two ends. `sway` swings it sideways. */
function cordPath(lift: number, sway: number): string {
  const { x, y, turn } = pose(lift);
  const angle = (turn * Math.PI) / 180;
  const [dx, dy] = [HANDSET_END[0] - PIVOT[0], HANDSET_END[1] - PIVOT[1]];
  const from: Point = [
    PIVOT[0] + dx * Math.cos(angle) - dy * Math.sin(angle) + x,
    PIVOT[1] + dx * Math.sin(angle) + dy * Math.cos(angle) + y,
  ];
  // The two points that pull the curve out to the side and down.
  const high: Point = [from[0] - 96 + sway * 0.6, from[1] + 96];
  const low: Point = [BODY_END[0] - 172 + sway, BODY_END[1] - 6];

  const loops = 27;
  const steps = loops * 12;
  let path = "";
  for (let step = 0; step <= steps; step++) {
    const t = step / steps;
    const u = 1 - t;
    const on = (axis: 0 | 1) =>
      u ** 3 * from[axis] + 3 * u * u * t * high[axis] + 3 * u * t * t * low[axis] + t ** 3 * BODY_END[axis];
    const along = (axis: 0 | 1) =>
      3 * u * u * (high[axis] - from[axis]) + 6 * u * t * (low[axis] - high[axis]) + 3 * t * t * (BODY_END[axis] - low[axis]);
    const [vx, vy] = [along(0), along(1)];
    const length = Math.hypot(vx, vy) || 1;
    // Straight at both ends, coiled in between.
    const size = Math.min(1, t * 14, u * 14);
    const round = t * loops * 2 * Math.PI;
    const across = Math.sin(round) * 12.5 * size;
    const back = Math.cos(round) * 6.5 * size;
    const px = on(0) + (-vy * across + vx * back) / length;
    const py = on(1) + (vx * across + vy * back) / length;
    path += `${step ? "L" : "M"}${px.toFixed(1)} ${py.toFixed(1)}`;
  }
  return path;
}

function handsetTransform(lift: number): string {
  const { x, y, turn } = pose(lift);
  return `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${turn.toFixed(2)} ${PIVOT.join(" ")})`;
}

/** The handset with its cord. It's off the hook while `isUp`. */
export function Handset({ isUp }: { isUp: boolean }) {
  const handset = useRef<SVGGElement>(null);
  const cord = useRef<SVGPathElement>(null);
  const motion = useRef({ lift: 0, speed: 0, sway: 0, swaySpeed: 0 });

  // A spring rather than a CSS transition: it starts from wherever the handset
  // is, and the cord has to be drawn again for every place on the way.
  useEffect(() => {
    const now = motion.current;
    const target = isUp ? 1 : 0;
    const draw = () => {
      handset.current?.setAttribute("transform", handsetTransform(now.lift));
      cord.current?.setAttribute("d", cordPath(now.lift, now.sway));
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      motion.current = { lift: target, speed: 0, sway: 0, swaySpeed: 0 };
      now.lift = target;
      now.sway = 0;
      draw();
      return;
    }
    if (now.lift === target) return;

    let last = performance.now();
    let frame = requestAnimationFrame(function move(time) {
      const passed = Math.min((time - last) / 1000, 0.05);
      last = time;
      const parts = 4;
      for (let part = 0; part < parts; part++) {
        const dt = passed / parts;
        now.speed += ((target - now.lift) * 210 - now.speed * 17) * dt;
        now.lift += now.speed * dt;
        // The loose cord is dragged along and settles after the handset.
        now.swaySpeed += (-now.sway * 90 - now.swaySpeed * 7 - now.speed * 260) * dt;
        now.sway += now.swaySpeed * dt;
      }
      const isStill =
        Math.abs(target - now.lift) < 0.002 && Math.abs(now.speed) < 0.01 && Math.abs(now.sway) < 0.2 && Math.abs(now.swaySpeed) < 1;
      if (isStill) Object.assign(now, { lift: target, speed: 0, sway: 0, swaySpeed: 0 });
      draw();
      if (!isStill) frame = requestAnimationFrame(move);
    });
    return () => cancelAnimationFrame(frame);
  }, [isUp]);

  return (
    <svg aria-hidden viewBox="0 0 440 720" className="telephone-handset">
      <defs>
        <linearGradient id="handset-top" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffe774" />
          <stop offset="0.45" stopColor="#ffd21e" />
          <stop offset="1" stopColor="#e6ac00" />
        </linearGradient>
        <path id="cable" d="M352 640C352 742 300 742 300 860V1400" />
        {/* A server and a browser can round a curve differently in the last digit. */}
        <path id="cord" ref={cord} d={cordPath(0, 0)} suppressHydrationWarning />
      </defs>
      {/* The straight cable, off to the wall. */}
      <g fill="none" strokeLinecap="round" className="telephone-cable">
        <use href="#cable" stroke="#b98200" strokeWidth="11" />
        <use href="#cable" stroke="#ffd837" strokeWidth="7" />
      </g>
      <g fill="none" strokeLinejoin="round" className="telephone-cord">
        <use href="#cord" stroke="#b98200" strokeWidth="9" />
        <use href="#cord" stroke="#ffd837" strokeWidth="5.6" />
      </g>
      <g ref={handset}>
        {/* The ear and mouth ends, seen once it's picked up. */}
        <path d="M-4 104h112v10q0 8-8 8H4q-8 0-8-8zM332 104h112v10q0 8-8 8h-96q-8 0-8-8z" fill="#a97700" />
        <path d={HANDSET} fill="url(#handset-top)" />
        <path d="M-1 62C1 36 24 17 54 17h332c30 0 53 19 55 45" fill="none" stroke="#fff6cc" strokeWidth="5" strokeLinecap="round" opacity="0.75" />
      </g>
    </svg>
  );
}
