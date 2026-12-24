import { CodeChoices } from "../ui/code";
import { Desk } from "./desk";

const EXAMPLES = {
  "Next.js": `import { PhoneInput } from "tilfon";
import { toE164 } from "tilfon/core";

async function save(form: FormData) {
  "use server";
  const phone = toE164(form.get("phone"));
  if (!phone) return; // not a valid number
  // Save it: "+966501234567"
}

export default function Page() {
  return (
    <form action={save}>
      <label htmlFor="phone">Mobile number</label>
      <PhoneInput id="phone" name="phone" required />
      <button>Send</button>
    </form>
  );
}`,
  "React Hook Form": `import { Controller, useForm } from "react-hook-form";
import { PhoneInput } from "tilfon";

export function ContactForm() {
  const { control, handleSubmit } = useForm({ defaultValues: { phone: "" } });
  return (
    <form onSubmit={handleSubmit(({ phone }) => console.log(phone))}>
      <label htmlFor="phone">Mobile number</label>
      <Controller
        name="phone"
        control={control}
        rules={{ required: "Enter a valid phone number." }}
        render={({ field, fieldState }) => (
          <PhoneInput id="phone" {...field} error={fieldState.error?.message} />
        )}
      />
      <button>Send</button>
    </form>
  );
}`,
};

export function Forms() {
  return (
    <section id="forms">
      <Desk />
      <div className="section forms-code">
        <CodeChoices label="Form library" examples={EXAMPLES} />
      </div>
    </section>
  );
}
