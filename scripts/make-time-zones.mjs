// Writes src/core/time-zones.ts: every country's time zones, so the phone
// field can start on the visitor's own country.
//
// Names come from two places, because browsers disagree on them: the time zone
// database (Asia/Kolkata) and the browser's own data (Asia/Calcutta).
//
// Run after a time zone database update, on Linux or macOS: npm run time-zones

import { readFileSync, writeFileSync } from "node:fs";
import { getCountries } from "libphonenumber-js/min";

const table = readFileSync("/usr/share/zoneinfo/zone.tab", "utf8");
const byCountry = new Map(getCountries().map((code) => [code, new Set()]));

for (const line of table.split("\n")) {
  if (!line || line.startsWith("#")) continue;
  const [code, , zone] = line.split("\t");
  byCountry.get(code)?.add(zone);
}

for (const [code, zones] of byCountry) {
  // Only countries the database lists: the browser's data also files shared
  // zones under places that have none of their own.
  if (zones.size === 0) continue;
  for (const zone of new Intl.Locale(`und-${code}`).getTimeZones() ?? []) zones.add(zone);
}

const owner = new Map();
for (const [code, zones] of byCountry) {
  for (const zone of zones) {
    if (owner.has(zone)) throw new Error(`${zone} is listed for both ${owner.get(zone)} and ${code}`);
    owner.set(zone, code);
  }
}

const lines = [...byCountry]
  .filter(([, zones]) => zones.size > 0)
  .map(([code, zones]) => `  "${[code, ...[...zones].sort()].join(" ")}",`);

writeFileSync(
  new URL("../src/core/time-zones.ts", import.meta.url),
  `// Made by scripts/make-time-zones.mjs. Don't edit by hand.

/** Each entry: a country code, then its time zones. */
export const TIME_ZONES: readonly string[] = [
${lines.join("\n")}
];
`,
);
console.log(`Wrote ${owner.size} time zones for ${lines.length} countries.`);
