// Measured with Vite: everything in PhoneInput, minified and gzipped, without
// React. Together 40.0 KB.
const WIRES = [
  { size: 19.4, color: "blue", what: "The number rules of 245 countries and territories", x: 0, y: 0 },
  { size: 9.7, color: "orange", what: "The code that reads them, from libphonenumber-js", x: 136.6, y: -62 },
  { size: 9.5, color: "green", what: "Tilfon: the field, the list and its search", x: 136.6, y: 62 },
  { size: 1.4, color: "red", what: "An example number for every country", x: 196.2, y: 0 },
];

/** The cable, cut through: the area of each wire is its share. */
export function Size() {
  return (
    <section id="size" className="section size">
      <svg aria-hidden viewBox="-118 -186 372 372" className="size-cable">
        <circle cx="67" r="184" fill="#e6ac00" />
        <circle cx="67" r="180" fill="var(--color-phone)" />
        <circle cx="67" r="159" fill="#2b2b31" />
        {WIRES.map(({ size, color, x, y }) => {
          const radius = Math.sqrt(size) * 19.6;
          return (
            <g key={color} transform={`translate(${x} ${y})`}>
              <circle r={radius.toFixed(1)} fill={`var(--color-${color})`} />
              <circle r={(radius * 0.52).toFixed(1)} fill="#d99257" />
              <circle r={(radius * 0.52).toFixed(1)} fill="none" stroke="rgb(0 0 0 / 0.22)" strokeWidth="2.5" />
            </g>
          );
        })}
      </svg>
      <div>
        <div className="section-words">
          <h2>About 40 KB, half of it number rules</h2>
          <p>
            That’s everything it adds to your page, gzipped, together with the one package it
            brings along. The styles are another 2.4 KB.
          </p>
        </div>
        <dl className="size-parts">
          {WIRES.map(({ size, color, what }) => (
            <div key={color}>
              <dt>
                <span style={{ background: `var(--color-${color})` }} />
                {size} KB
              </dt>
              <dd>{what}</dd>
            </div>
          ))}
        </dl>
        <p className="size-browsers">
          It needs React 18, and runs in Chrome and Edge 111, Firefox 113, Safari 16.4 and anything
          later. That’s every version of them since May 2023.
        </p>
      </div>
    </section>
  );
}
