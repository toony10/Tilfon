import { version } from "tilfon/package.json";
import { Closing } from "./sections/closing";
import { Countries } from "./sections/countries";
import { Forms } from "./sections/forms";
import { Install } from "./sections/install";
import { Keyboard } from "./sections/keyboard";
import { Languages } from "./sections/languages";
import { Numbers } from "./sections/numbers";
import { Parts } from "./sections/parts";
import { Reference } from "./sections/reference";
import { Server } from "./sections/server";
import { Size } from "./sections/size";
import { Styling } from "./sections/styling";
import { Why } from "./sections/why";
import { Telephone } from "./telephone/telephone";
import { InstallButton } from "./ui/copy";
import { PageIndex } from "./ui/page-index";

export default function Page() {
  return (
    <div id="top" className="page">
      <a href="#content" className="skip-link">
        Skip to content
      </a>
      <PageIndex version={version} />
      <main id="content" tabIndex={-1}>
        <section className="stage">
          <div className="stage-words">
            <h1>
              <span>The phone input </span>
              <span>that knows </span>
              <b className="keycap">٣</b> is <b className="keycap">3</b>
            </h1>
            <p>
              For React and Next.js. People type their number their own way, in Arabic or English
              digits, and your app always gets one clean value.
            </p>
            <InstallButton />
          </div>
          <Telephone />
        </section>
        <Numbers />
        <Why />
        <Install />
        <Languages />
        <Forms />
        <Styling />
        <Countries />
        <Parts />
        <Server />
        <Keyboard />
        <Reference />
        <Size />
        <Closing />
      </main>
    </div>
  );
}
