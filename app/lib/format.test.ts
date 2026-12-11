import { describe, expect, it } from "vitest";
import { formatMoney, formatMonth, parseMoneyToCents, parseMonth } from "./format";

describe("parseMonth", () => {
  it("accepts month input and MM/YY", () => {
    expect(parseMonth("2023-07")).toBe("2023-07");
    expect(parseMonth("07/23")).toBe("2023-07");
    expect(parseMonth("7/2019")).toBe("2019-07");
    expect(parseMonth("")).toBe("");
  });

  it("rejects invalid values", () => {
    expect(parseMonth("13/23")).toBeNull();
    expect(parseMonth("July 2023")).toBeNull();
  });
});

describe("formatMonth", () => {
  it("formats as MM/YY", () => {
    expect(formatMonth("2023-07")).toBe("07/23");
    expect(formatMonth(null)).toBe("");
  });
});

describe("money", () => {
  it("parses dollars into cents", () => {
    expect(parseMoneyToCents("12.99")).toBe(1299);
    expect(parseMoneyToCents("$1,200")).toBe(120000);
    expect(parseMoneyToCents("")).toBe(0);
    expect(parseMoneyToCents("abc")).toBeNull();
  });

  it("formats cents", () => {
    expect(formatMoney(1299)).toBe("$12.99");
  });
});
