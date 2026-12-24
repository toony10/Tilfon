import { createRef } from "react";
import { describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { PhoneInput } from "../src/index.js";
import { Controlled, Field, NO_FLAG } from "./helpers.js";

const number = () => page.getByLabelText("Mobile");
const country = () => page.getByRole("button", { name: /country code/i });
const leave = () => userEvent.click(document.body);

describe("typing a number", () => {
  test("reports it once it's valid, in the form to store", async () => {
    const onChange = vi.fn();
    await render(<Field onChange={onChange} />);
    await userEvent.type(number(), "050123456");
    expect(onChange).toHaveBeenLastCalledWith("", { country: "SA", isValid: false, text: "050123456" });
    await userEvent.type(number(), "7");
    expect(onChange).toHaveBeenLastCalledWith("+966501234567", {
      country: "SA",
      isValid: true,
      text: "0501234567",
    });
  });

  test("Arabic digits work, and turn into 0-9 when done", async () => {
    const onChange = vi.fn();
    await render(<Field locale="ar" onChange={onChange} />);
    await userEvent.type(number(), "٠٥٠ ١٢٣ ٤٥٦٧");
    await expect.element(number()).toHaveValue("٠٥٠ ١٢٣ ٤٥٦٧");
    // Otherwise the browser shows the groups last to first.
    expect(getComputedStyle(number().element()).unicodeBidi).toBe("bidi-override");
    expect(onChange).toHaveBeenLastCalledWith("+966501234567", expect.anything());
    await leave();
    await expect.element(number()).toHaveValue("050 123 4567");
  });

  test("a pasted international number brings its country", async () => {
    const onChange = vi.fn();
    await render(<Field onChange={onChange} />);
    await userEvent.fill(number(), "\u202a+20 100 123 4567\u202c"); // as copied from a contact
    await expect.element(number()).toHaveValue("010 01234567");
    await expect.element(country()).toHaveAccessibleName("Country code: Egypt, +20");
    expect(onChange).toHaveBeenLastCalledWith("+201001234567", {
      country: "EG",
      isValid: true,
      text: "010 01234567",
    });
  });

  test("so does one typed digit by digit", async () => {
    await render(<Controlled />);
    await userEvent.type(number(), "00971501234567");
    await expect.element(country()).toHaveAccessibleName("Country code: United Arab Emirates, +971");
    await expect.element(page.getByRole("status")).toHaveTextContent("+971501234567");
  });

  test("the way out of the country works too, like 011 from the US", async () => {
    await render(<Controlled defaultCountry="US" />);
    await userEvent.type(number(), "011966501234567");
    await leave();
    await expect.element(country()).toHaveAccessibleName("Country code: Saudi Arabia, +966");
    await expect.element(number()).toHaveValue("050 123 4567");
  });

  test("a number that fits a neighbor with the same code stays with the country shown", async () => {
    const onChange = vi.fn();
    await render(<Field defaultCountry="US" onChange={onChange} />);
    await userEvent.type(number(), "4165550123"); // a Toronto number
    await leave();
    await expect.element(country()).toHaveAccessibleName("Country code: United States, +1");
    expect(onChange).toHaveBeenLastCalledWith("+14165550123", expect.objectContaining({ country: "US" }));
  });

  test("a satellite number, from no country, survives leaving the field", async () => {
    await render(<Controlled />);
    await userEvent.type(number(), "+870773111632");
    await leave();
    await expect.element(page.getByRole("status")).toHaveTextContent("+870773111632");
    await expect.element(number()).toHaveValue("+870 773 111 632");
  });
});

describe("the country it starts on", () => {
  test("the visitor's, from their time zone", async () => {
    await render(<Field defaultCountry={undefined} />); // the test browser is in Cairo
    await expect.element(country()).toHaveAccessibleName("Country code: Egypt, +20");
  });

  test("the one asked for", async () => {
    await render(<Field defaultCountry="KW" />);
    await expect.element(country()).toHaveAccessibleName("Country code: Kuwait, +965");
    await expect.element(number()).toHaveAttribute("placeholder", "500 12345");
  });

  test("the number's own, when it starts with one", async () => {
    await render(<Field defaultValue="+971501234567" />);
    await expect.element(country()).toHaveAccessibleName("Country code: United Arab Emirates, +971");
    await expect.element(number()).toHaveValue("050 123 4567");
  });

  test("one that's on offer", async () => {
    await render(<Field defaultCountry={undefined} countries={["KW", "QA"]} />);
    await expect.element(country()).toHaveAccessibleName("Country code: Kuwait, +965");
  });
});

describe("a value kept outside", () => {
  test("typing goes out, changes come in", async () => {
    await render(<Controlled />);
    await userEvent.type(number(), "0501234567");
    await expect.element(page.getByRole("status")).toHaveTextContent("+966501234567");
    await page.getByText("Use a Dubai number").click();
    await expect.element(country()).toHaveAccessibleName("Country code: United Arab Emirates, +971");
    await page.getByText("Clear").click();
    await expect.element(number()).toHaveValue("");
  });

  test("an empty value while typing doesn't clear the box", async () => {
    await render(<Controlled initial="+966501234567" />);
    await userEvent.type(number(), "{End}{Backspace}");
    await expect.element(page.getByRole("status")).toHaveTextContent("none");
    await expect.element(number()).toHaveValue("050 123 456");
  });

  test("null is no number", async () => {
    await render(<Field value={null} />);
    await expect.element(number()).toHaveValue("");
  });
});

describe("a wrong number", () => {
  const message = "Enter a valid phone number for the country you picked.";

  test("is pointed out on leaving, and forgiven on typing", async () => {
    await render(<Field />);
    await userEvent.type(number(), "0501");
    await expect.element(page.getByRole("alert")).not.toBeInTheDocument();
    await leave();
    await expect.element(page.getByRole("alert")).toHaveTextContent(message);
    await expect.element(number()).toHaveAttribute("aria-invalid", "true");
    await expect.element(number()).toHaveAccessibleDescription(message);
    await userEvent.type(number(), "2");
    await expect.element(page.getByRole("alert")).not.toBeInTheDocument();
  });

  test("isn't pointed out while the visitor checks the country", async () => {
    await render(<Field />);
    await userEvent.type(number(), "0501");
    await country().click();
    await expect.element(page.getByRole("listbox")).toBeVisible();
    await expect.element(page.getByRole("alert")).not.toBeInTheDocument();
    await leave(); // from the open list
    await expect.element(page.getByRole("listbox")).not.toBeInTheDocument();
    await expect.element(page.getByRole("alert")).toHaveTextContent(message);
  });

  test("an empty field isn't wrong", async () => {
    await render(<Field />);
    await number().click();
    await leave();
    await expect.element(page.getByRole("alert")).not.toBeInTheDocument();
  });

  test("your own message replaces the built-in one", async () => {
    await render(<Field error="We already have this number." />);
    await expect.element(page.getByRole("alert")).toHaveTextContent("We already have this number.");
    await expect.element(number()).toHaveAttribute("aria-invalid", "true");
  });

  test("true marks the field without a message, false turns the check off", async () => {
    const screen = await render(<Field error />);
    await expect.element(number()).toHaveAttribute("aria-invalid", "true");
    await expect.element(page.getByRole("alert")).not.toBeInTheDocument();
    await screen.rerender(<Field error={false} />);
    await userEvent.type(number(), "0501");
    await leave();
    await expect.element(number()).not.toHaveAttribute("aria-invalid");
  });
});

describe("in a form", () => {
  const send = (form: HTMLFormElement) => Object.fromEntries(new FormData(form));

  test("sends the number in the form to store, and nothing else", async () => {
    const { container } = await render(
      <form>
        <Field name="phone" />
      </form>,
    );
    await userEvent.type(number(), "٠٥٠ ١٢٣ ٤٥٦٧");
    expect(send(container.querySelector("form")!)).toEqual({ phone: "+966501234567" });
  });

  test("the browser holds back a wrong number, in the field's language", async () => {
    const { container } = await render(
      <form>
        <Field name="phone" locale="ar" required />
      </form>,
    );
    const form = container.querySelector("form")!;
    const input = number().element() as HTMLInputElement;
    expect(form.checkValidity()).toBe(false);
    expect(input.validationMessage).toBe("أدخل رقم الهاتف.");
    await userEvent.type(number(), "0501");
    expect(input.validationMessage).toBe("أدخل رقم هاتف صحيحًا للدولة المختارة.");
    await userEvent.type(number(), "234567");
    expect(form.checkValidity()).toBe(true);
  });

  test("an optional field can stay empty", async () => {
    const { container } = await render(
      <form>
        <Field name="phone" />
      </form>,
    );
    expect(container.querySelector("form")!.checkValidity()).toBe(true);
    expect(send(container.querySelector("form")!)).toEqual({ phone: "" });
  });

  test("resetting the form resets the field", async () => {
    const { container } = await render(
      <form>
        <Field name="phone" defaultValue="+966501234567" />
        <button type="reset">Reset</button>
      </form>,
    );
    await userEvent.fill(number(), "+20 100 123 4567");
    await page.getByText("Reset").click();
    await expect.element(number()).toHaveValue("050 123 4567");
    await expect.element(country()).toHaveAccessibleName("Country code: Saudi Arabia, +966");
    expect(send(container.querySelector("form")!)).toEqual({ phone: "+966501234567" });
  });

  test("works from outside its form, by id", async () => {
    const { container } = await render(
      <>
        <form id="signup" />
        <Field name="phone" form="signup" />
      </>,
    );
    await userEvent.type(number(), "0501234567");
    expect(send(container.querySelector("form")!)).toEqual({ phone: "+966501234567" });
  });

  test("a disabled field sends nothing", async () => {
    const { container } = await render(
      <form>
        <Field name="phone" defaultValue="+966501234567" disabled />
      </form>,
    );
    expect(send(container.querySelector("form")!)).toEqual({});
    await expect.element(number()).toBeDisabled();
    await expect.element(country()).toBeDisabled();
  });
});

describe("making it yours", () => {
  test("input props and the ref go to the number box", async () => {
    const ref = createRef<HTMLInputElement>();
    const onBlur = vi.fn();
    await render(
      <Field ref={ref} placeholder="05x xxx xxxx" title="Your mobile" onBlur={onBlur} />,
    );
    expect(ref.current).toBe(number().element());
    await expect.element(number()).toHaveAttribute("placeholder", "05x xxx xxxx");
    await expect.element(number()).toHaveAttribute("title", "Your mobile");
    await number().click();
    await leave();
    expect(onBlur).toHaveBeenCalledOnce();
  });

  test("classes, styles and texts", async () => {
    const { container } = await render(
      <Field
        className="mine"
        style={{ marginTop: 10 }}
        classNames={{ field: "my-field", countryButton: "my-button", number: "my-number" }}
        labels={{ countryButton: "Code {code} of {country}" }}
      />,
    );
    const root = container.querySelector<HTMLElement>(".tilfon.mine")!;
    expect(root.style.marginTop).toBe("10px");
    expect(root.querySelector(".tilfon-field.my-field")).not.toBeNull();
    expect(root.querySelector(".tilfon-button.my-button")).toHaveAttribute(
      "aria-label",
      "Code +966 of Saudi Arabia",
    );
    expect(root.querySelector("input.my-number")).not.toBeNull();
  });

  test("your own flags", async () => {
    const { container } = await render(<Field flagUrl="/flags/{code}.svg" />);
    expect(container.querySelector("img")).toHaveAttribute("src", "/flags/SA.svg");
  });

  test("without a label of its own, the box still has a name", async () => {
    await render(<PhoneInput locale="ar" flagUrl={NO_FLAG} />);
    await expect.element(page.getByRole("textbox")).toHaveAccessibleName("رقم الهاتف");
  });

  test("a third language: translated countries, your texts", async () => {
    await render(<Field locale="fr" labels={{ countryButton: "Indicatif : {country}, {code}" }} />);
    await expect
      .element(page.getByRole("button"))
      .toHaveAccessibleName("Indicatif : Arabie saoudite, +966");
  });
});
