import { describe, expect, it } from "vitest";
import { toSortTitle } from "./sortTitle";

describe("toSortTitle", () => {
  it("moves leading articles to the end", () => {
    expect(toSortTitle("The Movie Name")).toBe("Movie Name, The");
    expect(toSortTitle("A Quiet Place")).toBe("Quiet Place, A");
    expect(toSortTitle("An American Tail")).toBe("American Tail, An");
  });

  it("leaves other titles alone", () => {
    expect(toSortTitle("Inception")).toBe("Inception");
    expect(toSortTitle("Theodore Rex")).toBe("Theodore Rex");
    expect(toSortTitle("The")).toBe("The");
  });

  it("normalizes whitespace", () => {
    expect(toSortTitle("  The   Dark Knight ")).toBe("Dark Knight, The");
  });
});
