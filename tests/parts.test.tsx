import axe from "axe-core";
import { StrictMode, type ReactNode } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import {
  CountryButton,
  CountryFlag,
  CountryList,
  NumberField,
  PhoneError,
  PhoneRoot,
  usePhone,
} from "../src/index.js";
import { Field, NO_FLAG } from "./helpers.js";

afterEach(() => vi.restoreAllMocks());

describe("the parts on their own", () => {
  function Summary() {
    const { countryName, dialCode, value, isValid } = usePhone();
    return <output>{isValid ? value : `${countryName} (${dialCode})`}</output>;
  }

  test("make a layout of your own", async () => {
    await render(
      <PhoneRoot defaultCountry="SA" flagUrl={NO_FLAG}>
        <NumberField aria-label="Mobile" />
        <CountryButton aria-label="Change country">
          Change <CountryFlag />
        </CountryButton>
        <Summary />
        <CountryList />
        <PhoneError />
      </PhoneRoot>,
    );
    await expect.element(page.getByText("Saudi Arabia (+966)")).toBeVisible();
    await page.getByRole("button", { name: "Change country" }).click();
    await page.getByRole("option", { name: /Kuwait/ }).click();
    await expect.element(page.getByText("Kuwait (+965)")).toBeVisible();
    await userEvent.type(page.getByLabelText("Mobile"), "50012345");
    await expect.element(page.getByText("+96550012345")).toBeVisible();
  });

  test("can set the country and the number in one go", async () => {
    const onChange = vi.fn();
    function Example() {
      const { setCountry, setText } = usePhone();
      return (
        <button
          onClick={() => {
            setCountry("AE");
            setText("050 123 4567");
          }}
        >
          Try a Dubai number
        </button>
      );
    }
    await render(
      <PhoneRoot defaultCountry="SA" onChange={onChange}>
        <NumberField aria-label="Mobile" />
        <Example />
      </PhoneRoot>,
    );
    await page.getByText("Try a Dubai number").click();
    await expect.element(page.getByLabelText("Mobile")).toHaveValue("050 123 4567");
    expect(onChange).toHaveBeenLastCalledWith("+971501234567", {
      country: "AE",
      isValid: true,
      text: "050 123 4567",
    });
  });

  test("say what's wrong outside of PhoneRoot", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(render(<NumberField />)).rejects.toThrow("inside <PhoneRoot>");
  });
});

describe("rendered on a server", () => {
  async function hydrate(node: ReactNode) {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    const recoverable = vi.fn();
    const container = document.body.appendChild(document.createElement("div"));
    container.innerHTML = renderToString(node);
    const html = container.innerHTML;
    const root = hydrateRoot(container, node, { onRecoverableError: recoverable });
    await expect.element(page.getByRole("textbox")).toBeVisible();
    await expect.poll(() => container.querySelector("img")!.src).toContain("EG");
    root.unmount();
    container.remove();
    return { html, errors: errors.mock.calls, recoverable: recoverable.mock.calls };
  }

  test("the browser takes over without a mismatch, then finds the visitor's country", async () => {
    const flagUrl = `${NO_FLAG}#{code}`;
    const { html, errors, recoverable } = await hydrate(
      <StrictMode>
        <Field locale="ar" defaultCountry={undefined} flagUrl={flagUrl} name="phone" />
      </StrictMode>,
    );
    expect(html).toContain("#SA"); // the server can't know: the first top country
    expect(errors).toEqual([]);
    expect(recoverable).toEqual([]);
  });
});

describe("accessibility", () => {
  async function problems() {
    const { violations } = await axe.run(document.body, {
      rules: { region: { enabled: false }, "page-has-heading-one": { enabled: false } },
    });
    return violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.html).join(", ")}`);
  }

  test.each(["en", "ar"])("no known problems in %s", async (locale) => {
    await render(<Field locale={locale} />);
    expect(await problems()).toEqual([]);
    await userEvent.type(page.getByLabelText("Mobile"), "0501");
    await userEvent.click(document.body);
    await expect.element(page.getByRole("alert")).toBeVisible();
    expect(await problems()).toEqual([]);
    await page.getByRole("button").click();
    await expect.element(page.getByRole("listbox")).toBeVisible();
    await Promise.all(document.getAnimations().map((animation) => animation.finished));
    expect(await problems()).toEqual([]);
    await userEvent.fill(page.getByRole("combobox"), "zzz");
    await expect.element(page.getByRole("status")).not.toBeEmptyDOMElement();
    expect(await problems()).toEqual([]);
  });
});
