import { useId, type ReactNode } from "react";

/** A few names to pick one from: radio buttons, so the arrow keys work too. */
export function Choices<Name extends string>({
  label,
  names,
  picked,
  onPick,
  show = (name) => name,
}: {
  /** What the choice is about, for screen readers. */
  label: string;
  names: readonly Name[];
  picked: Name;
  onPick: (name: Name) => void;
  show?: (name: Name) => ReactNode;
}) {
  const group = useId();
  return (
    <fieldset className="choices">
      <legend className="sr-only">{label}</legend>
      {names.map((name) => (
        <label key={name}>
          <input type="radio" name={group} checked={name === picked} onChange={() => onPick(name)} />
          {show(name)}
        </label>
      ))}
    </fieldset>
  );
}
