import { describe, expect, it } from "vitest";
import { activeFilterCount, hasActiveFilters, parseFilters, parseView, withParams } from "./filters";

describe("parseFilters", () => {
  it("uses defaults for missing or unknown values", () => {
    expect(parseFilters(new URLSearchParams("sort=bogus&ripped=maybe&dir=sideways"))).toEqual({
      q: "", genres: [], formats: [], ripped: [], sort: "title", dir: "asc",
    });
  });

  it("reads repeated checkbox values", () => {
    const filters = parseFilters(
      new URLSearchParams("q=+dark+&genre=Crime&genre=Drama&genre=Crime&ripped=no&format=DVD&sort=year&dir=desc"),
    );
    expect(filters).toEqual({
      q: "dark", genres: ["Crime", "Drama"], formats: ["DVD"], ripped: ["no"], sort: "year", dir: "desc",
    });
    expect(activeFilterCount(filters)).toBe(4);
    expect(hasActiveFilters(filters)).toBe(true);
  });

  it("treats a search alone as filtered", () => {
    const filters = parseFilters(new URLSearchParams("q=heat"));
    expect(activeFilterCount(filters)).toBe(0);
    expect(hasActiveFilters(filters)).toBe(true);
  });
});

describe("url helpers", () => {
  it("parses the view", () => {
    expect(parseView(new URLSearchParams("view=list"))).toBe("list");
    expect(parseView(new URLSearchParams("view=x"))).toBe("grid");
  });

  it("replaces params and keeps the rest", () => {
    expect(withParams(new URLSearchParams("q=a&view=grid"), { view: "list" })).toBe("?q=a&view=list");
  });
});
