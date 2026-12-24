import { toE164 } from "tilfon/core";

/** One Saudi number as people write it, and the last one cut short. */
const WAYS = [
  ["050 123 4567", "The local way"],
  ["٠٥٠ ١٢٣ ٤٥٦٧", "Arabic digits"],
  ["۰۵۰۱۲۳۴۵۶۷", "Persian digits"],
  ["050-123-4567", "Dashes"],
  ["00966 50 123 4567", "00 for the plus"],
  ["+966 (0)50 123 4567", "A zero in brackets"],
  ["501234567", "No zero in front"],
  ["050 123 456", "One digit missing"],
] as const;

const WIRES = ["blue", "orange", "green", "brown", "slate", "phone", "ink", "red"] as const;
const LAST = WAYS.length - 1;

export function Numbers() {
  const [value] = WAYS.slice(0, -1).map(([typed]) => toE164(typed, "SA"));
  const unfinished = toE164(WAYS[LAST][0], "SA") ?? "";
  return (
    <section id="numbers" className="section numbers">
      <div className="section-words">
        <h2>Write it any way, get it one way</h2>
        <p>
          Your app gets the international format, ready to save and to send text messages to. An
          unfinished number gives you nothing until it’s complete.
        </p>
      </div>
      <div className="harness">
        <ul className="harness-ways">
          {WAYS.map(([typed, what]) => (
            <li key={typed}>
              <span className="harness-what">{what}</span>
              <bdo dir="ltr">{typed}</bdo>
            </li>
          ))}
        </ul>
        <WiresAcross />
        <WiresDown />
        <div className="harness-result">
          <p>
            Your app gets <code>{JSON.stringify(value)}</code>
          </p>
          <p>
            Until it’s complete <code>{JSON.stringify(unfinished)}</code>
          </p>
        </div>
      </div>
    </section>
  );
}

/** From every line to the result beside them. Rows are 56 units high. */
function WiresAcross() {
  const height = WAYS.length * 56;
  return (
    <svg aria-hidden viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" className="wires wires-across">
      {WIRES.map((color, index) => {
        const from = 28 + index * 56;
        const to = height / 2 + (index - LAST / 2) * 11;
        const curve: Curve = [[0, from], [46, from], [54, to], [100, to]];
        if (index < LAST) return <Wire key={color} color={color} d={draw(curve)} />;
        // The unfinished number: cut in the middle.
        const pieces = (gap: number) => draw(split(curve, 0.5 - gap)[0]) + draw(split(curve, 0.5 + gap)[1]);
        return <Wire key={color} color={color} d={pieces(0.13)} copper={pieces(0.07)} />;
      })}
    </svg>
  );
}

/** On a narrow screen: along the right edge, down to the result below them. */
function WiresDown() {
  const bottom = WAYS.length * 64 + 56;
  return (
    <svg aria-hidden viewBox={`0 0 96 ${bottom}`} className="wires wires-down">
      {WIRES.map((color, index) => {
        const from = 32 + index * 64;
        const lane = 10 + (LAST - index) * 11;
        const turn = `M0 ${from}H${lane - 10}q10 0 10 10V`;
        if (index < LAST) return <Wire key={color} color={color} d={turn + bottom} />;
        const pieces = (gap: number) => `${turn}${from + 36 - gap}M${lane} ${from + 36 + gap}V${bottom}`;
        return <Wire key={color} color={color} d={pieces(16)} copper={pieces(8)} />;
      })}
    </svg>
  );
}

/** Insulation with its shaded edge, and the copper that sticks out where it's cut. */
function Wire({ color, d, copper }: { color: string; d: string; copper?: string }) {
  return (
    <g fill="none" style={{ color: `var(--color-${color})` }}>
      {copper && <path d={copper} className="wire-copper" />}
      <path d={d} className="wire-edge" />
      <path d={d} className="wire-color" />
    </g>
  );
}

type Point = readonly [x: number, y: number];
type Curve = readonly [Point, Point, Point, Point];

function draw([start, ...rest]: Curve): string {
  return `M${start.join(" ")}C${rest.map((point) => point.join(" ")).join(" ")}`;
}

/** A curve in two: up to `at`, from 0 to 1, and from there on. */
function split([a, b, c, d]: Curve, at: number): [Curve, Curve] {
  const between = (from: Point, to: Point): Point => [
    from[0] + (to[0] - from[0]) * at,
    from[1] + (to[1] - from[1]) * at,
  ];
  const [ab, bc, cd] = [between(a, b), between(b, c), between(c, d)];
  const [abc, bcd] = [between(ab, bc), between(bc, cd)];
  const middle = between(abc, bcd);
  return [
    [a, ab, abc, middle],
    [middle, bcd, cd, d],
  ];
}
