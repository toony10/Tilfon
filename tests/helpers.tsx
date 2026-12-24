import { useState, type ComponentProps } from "react";
import { PhoneInput } from "../src/index.js";
import "../src/styles.css";

// Keeps the tests off the network.
export const NO_FLAG = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg'/>";

/** The field with a label, starting on Saudi Arabia. */
export function Field(props: ComponentProps<typeof PhoneInput>) {
  return (
    <>
      <label htmlFor="phone">Mobile</label>
      <PhoneInput id="phone" flagUrl={NO_FLAG} defaultCountry="SA" {...props} />
    </>
  );
}

/** The field with its value kept outside, the way most apps use it. */
export function Controlled({ initial = "", ...props }: ComponentProps<typeof Field> & {
  initial?: string;
}) {
  const [phone, setPhone] = useState(initial);
  return (
    <>
      <Field {...props} value={phone} onChange={setPhone} />
      <output>{phone || "none"}</output>
      <button onClick={() => setPhone("")}>Clear</button>
      <button onClick={() => setPhone("+971501234567")}>Use a Dubai number</button>
    </>
  );
}
