import { CodeChoices } from "../ui/code";
import { Looks } from "./looks";

const EXAMPLES = {
  "Tailwind 4": `/* In your CSS file rather than your code, so that your classes win. */
@import "tailwindcss";
@import "tilfon/styles.css" layer(components);`,
  "shadcn/ui": `:root {
  --tilfon-accent: var(--ring);
  --tilfon-radius: var(--radius);
  --tilfon-border: var(--input);
  --tilfon-muted: var(--muted-foreground);
  --tilfon-hover: var(--accent);
  --tilfon-danger: var(--destructive);
  --tilfon-list-background: var(--popover);
  --tilfon-list-color: var(--popover-foreground);
}`,
};

export function Styling() {
  return (
    <section id="styling" className="section">
      <div className="section-words">
        <h2>Make it look like yours</h2>
        <p>
          It takes its colors from the text around it, so it fits light and dark pages as it is.
          From there, set a few CSS variables or pass your own classes.
        </p>
      </div>
      <Looks />
      <div className="mt-4">
        <CodeChoices label="Your styles" examples={EXAMPLES} />
      </div>
    </section>
  );
}
