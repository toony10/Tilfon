import type { CSSProperties } from "react";
import { describe, expect, test, vi } from "vitest";
import { render } from "vitest-browser-react";
import { page, userEvent } from "vitest/browser";
import { Controlled, Field } from "./helpers.js";

const number = () => page.getByLabelText("Mobile");
const country = () => page.getByRole("button", { name: /country code|رمز الدولة/i });
const search = () => page.getByRole("combobox");
const list = () => page.getByRole("listbox");
const popup = () => page.getByRole("dialog", { name: "Countries" }).element() as HTMLElement;
const names = () =>
  [...list().element().querySelectorAll(".tilfon-name")].map((name) => name.textContent);
const highlighted = () => list().element().querySelector("[data-active]")?.textContent;

describe("the list of countries", () => {
  test("opens with a click, on the search, top countries first", async () => {
    await render(<Field />);
    await expect.element(country()).toHaveAttribute("aria-expanded", "false");
    await country().click();
    await expect.element(country()).toHaveAttribute("aria-expanded", "true");
    await expect.element(search()).toHaveFocus();
    expect(names()).toHaveLength(245);
    expect(names().slice(0, 9)).toEqual([
      "Saudi Arabia",
      "United Arab Emirates",
      "Kuwait",
      "Qatar",
      "Bahrain",
      "Oman",
      "Egypt",
      "Afghanistan",
      "Åland Islands",
    ]);
  });

  test("picking one changes the number's country and moves on to the number", async () => {
    await render(<Controlled />);
    await userEvent.type(number(), "0501234567");
    await country().click();
    await page.getByRole("option", { name: /United Arab Emirates/ }).click();
    await expect.element(list()).not.toBeInTheDocument();
    await expect.element(number()).toHaveFocus();
    await expect.element(country()).toHaveAccessibleName("Country code: United Arab Emirates, +971");
    await expect.element(page.getByText("+971501234567")).toBeInTheDocument();
  });

  test("works by keyboard alone, and Enter doesn't send the form", async () => {
    const onSubmit = vi.fn((event) => event.preventDefault());
    await render(
      <form onSubmit={onSubmit}>
        <Field />
        <button>Send</button>
      </form>,
    );
    await userEvent.tab();
    await expect.element(country()).toHaveFocus();
    await userEvent.keyboard("{ArrowDown}");
    await expect.element(search()).toHaveFocus();
    await userEvent.keyboard("fra{Enter}");
    await expect.element(country()).toHaveAccessibleName("Country code: France, +33");
    await expect.element(number()).toHaveFocus();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test("arrows move through it and around its ends", async () => {
    await render(<Field />);
    await country().click();
    expect(highlighted()).toBe("Saudi Arabia+966");
    await userEvent.keyboard("{ArrowDown}");
    expect(highlighted()).toBe("United Arab Emirates+971");
    await userEvent.keyboard("{ArrowUp}{ArrowUp}");
    expect(highlighted()).toBe("Zimbabwe+263");
    const box = list().element().getBoundingClientRect();
    const option = list().element().querySelector("[data-active]")!.getBoundingClientRect();
    expect(option.bottom).toBeLessThanOrEqual(box.bottom);
    expect(option.top).toBeGreaterThanOrEqual(box.top);
    await expect
      .element(search())
      .toHaveAttribute("aria-activedescendant", list().element().querySelector("[data-active]")!.id);
  });

  test.each(["0.875rem", "2rem"])("opens on a selected country further down, at %s", async (size) => {
    await render(
      <Field defaultCountry="JP" style={{ "--tilfon-font-size": size } as CSSProperties} />,
    );
    await country().click();
    expect(highlighted()).toBe("Japan+81");
    const box = list().element().getBoundingClientRect();
    const option = page.getByRole("option", { selected: true }).element().getBoundingClientRect();
    expect(Math.abs((option.top + option.bottom) / 2 - (box.top + box.bottom) / 2)).toBeLessThan(2);
  });

  test("Escape goes back to the button, Tab on to the number", async () => {
    await render(<Field />);
    await country().click();
    await userEvent.keyboard("{Escape}");
    await expect.element(list()).not.toBeInTheDocument();
    await expect.element(country()).toHaveFocus();
    await userEvent.keyboard("{Enter}");
    await expect.element(search()).toHaveFocus();
    await userEvent.tab();
    await expect.element(list()).not.toBeInTheDocument();
    await expect.element(number()).toHaveFocus();
  });

  test("a second click on the button closes it", async () => {
    await render(<Field />);
    await country().click();
    await country().click();
    await expect.element(list()).not.toBeInTheDocument();
  });

  test("clicking into the number closes it", async () => {
    await render(<Field />);
    await country().click();
    await number().click();
    await expect.element(list()).not.toBeInTheDocument();
    await expect.element(number()).toHaveFocus();
  });

  test("says so when a search finds nothing", async () => {
    await render(<Field />);
    await country().click();
    await userEvent.fill(search(), "zzz");
    await expect.element(page.getByRole("status")).toHaveTextContent("No country found.");
    await userEvent.fill(search(), "");
    await expect.element(page.getByRole("option", { selected: true })).toBeVisible();
    expect(highlighted()).toBe("Saudi Arabia+966");
  });

  test("your own top countries, and only the ones you offer", async () => {
    const screen = await render(<Field topCountries={["EG", "SA"]} />);
    await country().click();
    expect(names().slice(0, 3)).toEqual(["Egypt", "Saudi Arabia", "Afghanistan"]);
    await userEvent.keyboard("{Escape}");
    await screen.rerender(<Field countries={["SA", "FR", "EG", "DE"]} />);
    await country().click();
    expect(names()).toEqual(["Saudi Arabia", "Egypt", "France", "Germany"]);
  });

  test("with a single country there's nothing to pick", async () => {
    await render(<Controlled countries={["SA"]} />);
    await expect.element(country()).toBeDisabled();
    await userEvent.type(number(), "+20 100 123 4567"); // valid, but not on offer
    await expect.element(page.getByText("none")).toBeInTheDocument();
    await userEvent.fill(number(), "0501234567");
    await expect.element(page.getByText("+966501234567")).toBeInTheDocument();
  });
});

describe("Arabic", () => {
  test("the page's right to left, except the number", async () => {
    const { container } = await render(<Field locale="ar" />);
    await country().click();
    expect(getComputedStyle(container.querySelector(".tilfon")!).direction).toBe("rtl");
    expect(getComputedStyle(list().element()).direction).toBe("rtl");
    expect(getComputedStyle(container.querySelector(".tilfon-field")!).direction).toBe("ltr");
    expect(names().slice(0, 3)).toEqual([
      "المملكة العربية السعودية",
      "الإمارات العربية المتحدة",
      "الكويت",
    ]);
    await userEvent.fill(page.getByPlaceholder("ابحث عن دولة"), "امارات");
    await userEvent.keyboard("{Enter}");
    await expect.element(country()).toHaveAccessibleName("رمز الدولة: الإمارات العربية المتحدة، +971");
  });
});

describe("where the list opens", () => {
  const visible = (element: Element) => {
    const { left, right, top, bottom } = element.getBoundingClientRect();
    return left >= 0 && top >= 0 && right <= innerWidth && bottom <= innerHeight;
  };

  test("under the field, along its left edge", async () => {
    const { container } = await render(<Field />);
    await country().click();
    const field = container.querySelector(".tilfon-field")!.getBoundingClientRect();
    const box = popup().getBoundingClientRect();
    expect(box.top - field.bottom).toBe(6);
    expect(box.left).toBe(field.left);
  });

  test.each([
    [340, 340], // a phone: as wide as the field
    [200, 288], // too narrow for the names
    [600, 320],
  ])("under a field of %ipx, %ipx wide", async (fieldWidth, listWidth) => {
    await page.viewport(800, 600);
    await render(
      <div style={{ width: fieldWidth }}>
        <Field />
      </div>,
    );
    await country().click();
    expect(popup().getBoundingClientRect().width).toBe(listWidth);
  });

  test("above it at the bottom of the screen", async () => {
    const { container } = await render(
      <div style={{ position: "fixed", bottom: 10, left: 20, right: 20 }}>
        <Field />
      </div>,
    );
    await country().click();
    const field = container.querySelector(".tilfon-field")!.getBoundingClientRect();
    expect(field.top - popup().getBoundingClientRect().bottom).toBeCloseTo(6, 0);
    expect(visible(popup())).toBe(true);
    // Still attached to the field when a search makes it shorter.
    await userEvent.fill(search(), "japan");
    await expect.poll(() => popup().getBoundingClientRect().height).toBeLessThan(150);
    expect(field.top - popup().getBoundingClientRect().bottom).toBeCloseTo(6, 0);
  });

  test("on screen when the field is near the right edge", async () => {
    await render(
      <div style={{ position: "absolute", right: 0, width: 200 }}>
        <Field />
      </div>,
    );
    await country().click();
    expect(visible(popup())).toBe(true);
  });

  test("whole, even in a box that cuts off its contents", async () => {
    await render(
      <div style={{ overflow: "hidden", height: 90, transform: "translateX(5px)" }}>
        <Field />
      </div>,
    );
    await country().click();
    const { left, top, height } = popup().getBoundingClientRect();
    expect(popup().contains(document.elementFromPoint(left + 30, top + height - 20))).toBe(true);
  });

  test("next to the field in older browsers, which have no top layer", async () => {
    const { showPopover } = HTMLElement.prototype;
    HTMLElement.prototype.showPopover = undefined as never;
    try {
      const { container } = await render(
        <div style={{ position: "relative", margin: "30px 0 1500px 40px", width: 300 }}>
          <Field />
        </div>,
      );
      window.scrollTo(0, 15);
      await country().click();
      const field = container.querySelector(".tilfon-field")!.getBoundingClientRect();
      const box = popup().getBoundingClientRect();
      expect(box.top - field.bottom).toBeCloseTo(6, 0);
      expect(box.left).toBe(field.left);
      await page.getByRole("option", { name: /Kuwait/ }).click();
      await expect.element(country()).toHaveAccessibleName("Country code: Kuwait, +965");
    } finally {
      HTMLElement.prototype.showPopover = showPopover;
    }
  });

  test("next to the field while a panel scrolls", async () => {
    const { container } = await render(
      <div data-panel style={{ overflow: "auto", height: 200 }}>
        <Field />
        <div style={{ height: 900 }} />
      </div>,
    );
    await country().click();
    const before = popup().getBoundingClientRect().top;
    container.querySelector("[data-panel]")!.scrollTop = 20;
    await expect.poll(() => popup().getBoundingClientRect().top).toBe(before - 20);
    const field = container.querySelector(".tilfon-field")!.getBoundingClientRect();
    expect(popup().getBoundingClientRect().top - field.bottom).toBeCloseTo(6, 0);
  });

  test("on top of a dialog the field is in, and Escape leaves the dialog open", async () => {
    const { container } = await render(
      <dialog>
        <Field />
      </dialog>,
    );
    const dialog = container.querySelector("dialog")!;
    dialog.showModal();
    await country().click();
    await expect.element(search()).toHaveFocus();
    const { left, top, height } = popup().getBoundingClientRect();
    expect(popup().contains(document.elementFromPoint(left + 30, top + height - 20))).toBe(true);
    await userEvent.keyboard("{Escape}");
    await expect.element(list()).not.toBeInTheDocument();
    expect(dialog.open).toBe(true);
  });
});
