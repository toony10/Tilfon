import { COUNTRIES } from "tilfon/core";
import { Switchboard } from "./switchboard";

export function Countries() {
  return (
    <section id="countries">
      <Switchboard total={COUNTRIES.length} />
      <div className="section countries-notes">
        <div className="notes">
          <p>
            The field starts on the visitor’s country, worked out from their time zone with no
            request to any service. To choose it yourself, set <code>defaultCountry="SA"</code>.
          </p>
          <p>
            The Gulf countries and Egypt come first in the list. Put your own there with{" "}
            <code>topCountries={'{["EG", "JO"]}'}</code>.
          </p>
        </div>
      </div>
    </section>
  );
}
