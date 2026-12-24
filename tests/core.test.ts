import { afterEach, describe, expect, test } from "vitest";
import {
  COUNTRIES,
  dialCode,
  formatPhone,
  guessCountry,
  isValidPhone,
  parsePhone,
  toAsciiDigits,
  toE164,
  type CountryCode,
} from "../src/core/index.js";

describe("reading numbers", () => {
  test.each<[string, string, CountryCode | undefined, string]>([
    ["national", "0501234567", "SA", "+966501234567"],
    ["national without the leading zero", "501234567", "SA", "+966501234567"],
    ["spaces and dashes", "050-123 4567", "SA", "+966501234567"],
    ["Arabic digits", "٠٥٠١٢٣٤٥٦٧", "SA", "+966501234567"],
    ["Persian digits", "۰۵۰۱۲۳۴۵۶۷", "SA", "+966501234567"],
    ["Egyptian mobile", "01001234567", "EG", "+201001234567"],
    ["starting with +", "+20 100 123 4567", undefined, "+201001234567"],
    ["starting with 00", "00971501234567", undefined, "+971501234567"],
    ["starting with ٠٠", "٠٠٩٧١٥٠١٢٣٤٥٦٧", undefined, "+971501234567"],
    ["country code without a plus", "966501234567", "SA", "+966501234567"],
    ["zero kept after the country code", "+966 050 123 4567", undefined, "+966501234567"],
    ["another country than the one picked", "+20 100 123 4567", "SA", "+201001234567"],
    ["landline", "0112345678", "SA", "+966112345678"],
    ["direction marks from a copied contact", "\u202a+966 50 123 4567\u202c", undefined, "+966501234567"],
    ["direction isolates and hard spaces", "\u2066050\u00a0123\u00a04567\u2069", "SA", "+966501234567"],
    ["extension dropped", "+966501234567 ext. 5", undefined, "+966501234567"],
  ])("%s", (_, text, country, expected) => {
    expect(toE164(text, country)).toBe(expected);
    expect(isValidPhone(text, country)).toBe(true);
  });

  test.each<[string, string, CountryCode | undefined]>([
    ["empty", "", "SA"],
    ["spaces", "   ", "SA"],
    ["too short", "0501234", "SA"],
    ["too long", "050123456789", "SA"],
    ["letters", "hello", "SA"],
    ["no country to read it with", "0501234567", undefined],
    ["text around the number", "call +966501234567 now", undefined],
    ["markup around the number", "<b>+966501234567</b>", undefined],
    ["two numbers", "0501234567 / 0551234567", "SA"],
    ["the word null, from a missing form field", "null", undefined],
  ])("not a number: %s", (_, text, country) => {
    expect(toE164(text, country)).toBeNull();
    expect(isValidPhone(text, country)).toBe(false);
  });

  test("gives the country and both written forms", () => {
    expect(parsePhone("+966501234567")).toEqual({
      e164: "+966501234567",
      country: "SA",
      national: "050 123 4567",
      international: "+966 50 123 4567",
    });
  });

  test("shows the written forms without an extension", () => {
    expect(parsePhone("+966501234567 ext. 5")?.national).toBe("050 123 4567");
  });

  test("tells apart countries that share a code", () => {
    expect(parsePhone("+14165550123")?.country).toBe("CA");
    expect(parsePhone("+12015550123")?.country).toBe("US");
    expect(parsePhone("+77012345678")?.country).toBe("KZ");
  });

  test("turns down anything that isn't text, as a form can send", () => {
    const form = new FormData();
    form.set("photo", new File(["x"], "+966501234567"));
    for (const sent of [form.get("photo"), form.get("nothing"), undefined, 966501234567, ["+966501234567"]]) {
      expect(isValidPhone(sent)).toBe(false);
      expect(toE164(sent)).toBeNull();
    }
  });

  test("reads numbers that belong to no country", () => {
    expect(parsePhone("+870773111632")).toMatchObject({ e164: "+870773111632", country: undefined });
  });
});

describe("writing numbers", () => {
  test("international by default, national on request", () => {
    expect(formatPhone("+966501234567")).toBe("+966 50 123 4567");
    expect(formatPhone("+966501234567", "national")).toBe("050 123 4567");
    expect(formatPhone("0501234567", "international", "SA")).toBe("+966 50 123 4567");
  });

  test("leaves text that isn't a number alone", () => {
    expect(formatPhone("n/a")).toBe("n/a");
  });

  test("digits", () => {
    expect(toAsciiDigits("٠١٢٣٤٥٦٧٨٩ ۰۱۲۳۴۵۶۷۸۹ abc")).toBe("0123456789 0123456789 abc");
  });
});

describe("countries", () => {
  test("dial codes", () => {
    expect(dialCode("SA")).toBe("+966");
    expect(dialCode("US")).toBe("+1");
    expect(COUNTRIES).toContain("EG");
  });

  const { TZ } = process.env;
  afterEach(() => {
    process.env.TZ = TZ ?? "";
    if (TZ === undefined) delete process.env.TZ;
  });

  test.each<[string, CountryCode | undefined]>([
    ["Asia/Riyadh", "SA"],
    ["Africa/Cairo", "EG"],
    ["Asia/Kuwait", "KW"],
    ["Europe/Paris", "FR"],
    ["America/Los_Angeles", "US"],
    ["Asia/Kolkata", "IN"], // reported as Asia/Calcutta by some browsers
    ["Europe/Kyiv", "UA"],
    ["UTC", undefined],
  ])("guesses the country in %s", (zone, expected) => {
    process.env.TZ = zone;
    expect(guessCountry()).toBe(expected);
  });
});
