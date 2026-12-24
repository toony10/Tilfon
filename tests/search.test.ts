import { describe, expect, test } from "vitest";
import { countryList, countryName, fold, searchCountries } from "../src/core/search.js";
import { directionOf, labelsFor } from "../src/locales/index.js";

const find = (locale: string, query: string) =>
  searchCountries(countryList(locale), query).map((country) => country.code);

describe("names", () => {
  test("in the field's language", () => {
    expect(countryName("SA", "en")).toBe("Saudi Arabia");
    expect(countryName("SA", "ar")).toBe("المملكة العربية السعودية");
    expect(countryName("DE", "fr")).toBe("Allemagne");
  });

  test("short where the long name reads like an official label", () => {
    expect(countryName("PS", "en")).toBe("Palestine");
    expect(countryName("PS", "ar")).toBe("فلسطين");
    expect(countryName("HK", "en")).toBe("Hong Kong");
  });

  test("sorted by the language's own alphabet", () => {
    const names = countryList("ar").map((country) => country.name);
    expect(names).toEqual([...names].sort(new Intl.Collator("ar").compare));
    expect(names).toHaveLength(245);
  });
});

describe("search", () => {
  test.each([
    ["a name", "en", "egypt", "EG"],
    ["the start of a name", "en", "germ", "DE"],
    ["an accented name without accents", "en", "cote d", "CI"],
    ["an older name", "en", "turkey", "TR"],
    ["a short name", "en", "uae", "AE"],
    ["a country code", "en", "sa", "SA"],
    ["an Arabic name", "ar", "مصر", "EG"],
    ["Arabic without hamza", "ar", "الامارات", "AE"],
    ["Arabic without the article", "ar", "هند", "IN"],
    ["Arabic with ه for ة", "ar", "السعوديه", "SA"],
    ["Arabic with ى for ي", "ar", "ليبى", "LY"],
    ["Arabic with short vowels", "ar", "مِصْر", "EG"],
    ["Arabic with a stretched word", "ar", "الكـــويت", "KW"],
    ["a common Arabic name", "ar", "امريكا", "US"],
    ["English in an Arabic list", "ar", "kuwait", "KW"],
    ["Arabic in an English list", "en", "قطر", "QA"],
    ["a dial code", "en", "966", "SA"],
    ["a dial code with +", "en", "+20", "EG"],
    ["a dial code with 00", "en", "00971", "AE"],
    ["a dial code in Arabic digits", "ar", "٩٦٥", "KW"],
    ["a whole number", "en", "+966 50 123 4567", "SA"],
  ])("finds by %s", (_, locale, query, expected) => {
    expect(find(locale, query)[0]).toBe(expected);
  });

  test("a dial code shows every country that has it", () => {
    expect(find("en", "7")).toEqual(["KZ", "RU"]);
    expect(find("en", "+96")).toEqual(expect.arrayContaining(["SA", "KW", "OM", "YE", "JO"]));
  });

  test("nothing typed yet shows every country", () => {
    for (const query of ["", "  ", "+", "0", "00"]) expect(find("en", query)).toHaveLength(245);
  });

  test("no match", () => {
    expect(find("en", "zzz")).toEqual([]);
    expect(find("en", "999")).toEqual([]);
  });

  test("fold keeps letters of every script", () => {
    expect(fold("  Côte d’Ivoire ")).toBe("cote d ivoire");
    expect(fold("الإِمَارَات")).toBe("الامارات");
  });
});

describe("languages", () => {
  test("texts and direction", () => {
    expect(labelsFor("ar-EG").search).toBe("ابحث عن دولة");
    expect(labelsFor("en-US").search).toBe("Search countries");
    expect(labelsFor("fr").search).toBe("Search countries");
    expect(directionOf("ar-SA")).toBe("rtl");
    expect(directionOf("ur")).toBe("rtl");
    expect(directionOf("en")).toBe("ltr");
  });
});
