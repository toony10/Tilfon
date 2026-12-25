import { Finder } from "./finder";

export function Why() {
  return (
    <section id="why" className="scene why">
      <div className="section-words">
        <h2>
          Why Tilfon? <br />
          Its search knows everyday Arabic
        </h2>
        <p>
          People leave out the hamza mark, use the everyday name, or type in the other language.
          They still find their country, on Arabic and English pages alike.
        </p>
      </div>
      <Finder />
      <p className="why-more">
        It also saves you two things you would otherwise add yourself: a service that tells you the{" "}
        <a href="#countries">visitor’s country</a>, and a check that stops a{" "}
        <a href="#forms">wrong number</a> before the form is sent.
      </p>
    </section>
  );
}
