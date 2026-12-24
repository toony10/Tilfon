import { InstallButton } from "../ui/copy";
import { GITHUB, NPM } from "../ui/links";

/** From the telephone at the top of the page, or along the floor where the words are in the way. */
const CABLES = {
  above: "M96-900V96C96 214 150 232 232 232H262",
  side: "M-900 352H10C130 352 120 232 232 232H262",
};

/** The telephone's cable, at last at the wall. */
export function Closing() {
  return (
    <section className="scene closing">
      <div className="closing-words">
        <h2>Plug it into your next form</h2>
        <InstallButton />
        <ul>
          <li>
            <a href={GITHUB}>Code on GitHub</a>
          </li>
          <li>
            <a href={NPM}>Package on npm</a>
          </li>
          <li>
            <a href={`${GITHUB}/blob/main/README.ar.md`}>Guide in Arabic</a>
          </li>
          <li>
            <a href={`${GITHUB}/blob/main/LICENSE`}>MIT license</a>
          </li>
        </ul>
      </div>
      <svg aria-hidden viewBox="0 0 560 420" className="closing-wall">
        <defs>
          <linearGradient id="box-front" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ffffff" />
            <stop offset="1" stopColor="#ecebe6" />
          </linearGradient>
        </defs>
        <g className="closing-plug">
          {Object.entries(CABLES).map(([from, d]) => (
            <g key={from} fill="none" className={`closing-cable-${from}`}>
              <path d={d} stroke="#b98200" strokeWidth="17" />
              <path d={d} stroke="#ffd837" strokeWidth="12" />
            </g>
          ))}
          {/* The clear plastic of the plug, its spring on top and the four contacts. */}
          <path d="M254 206h22v52h-22a8 8 0 0 1-8-8v-36a8 8 0 0 1 8-8Z" fill="#fff" fillOpacity="0.72" stroke="#8a6500" strokeWidth="2" />
          <path d="M276 200h86v64h-86z" fill="#fff" fillOpacity="0.72" stroke="#8a6500" strokeWidth="2" />
          <path d="M262 206c10-16 30-22 52-19l36 9v8" fill="#fff" fillOpacity="0.72" stroke="#8a6500" strokeWidth="2" strokeLinejoin="round" />
          <path d="M282 214h52M282 226h52M282 238h52M282 250h52" stroke="#cf3529" strokeWidth="5" />
          <path d="M334 214h24M334 226h24M334 238h24M334 250h24" stroke="#c98046" strokeWidth="6" />
        </g>
        {/* The socket on the wall, with the plug going in from its side. */}
        <path d="M356 116h172a24 24 0 0 1 24 24v184a24 24 0 0 1-24 24H356a24 24 0 0 1-24-24V140a24 24 0 0 1 24-24Z" fill="#a97700" opacity="0.35" transform="translate(0 16)" />
        <path d="M356 104h172a24 24 0 0 1 24 24v192a24 24 0 0 1-24 24H356a24 24 0 0 1-24-24v-46h12V194h-12v-66a24 24 0 0 1 24-24Z" fill="url(#box-front)" />
        <path d="M332 194h12v80h-12z" fill="#2b2b31" />
        <circle cx="442" cy="224" r="21" fill="#d9d7cf" />
        <path d="m430 235 24-22" stroke="#8d8a80" strokeWidth="6" strokeLinecap="round" />
      </svg>
    </section>
  );
}
