import { describe, expect, it } from "vitest";
import { scrollKey } from "./scrollKey";

const location = { pathname: "/", search: "", hash: "", key: "abc", state: null, mask: undefined };

describe("scrollKey", () => {
  it("uses the history entry's own key by default", () => {
    expect(scrollKey(location)).toBe("abc");
    expect(scrollKey({ ...location, state: { scrollKey: 5 } })).toBe("abc");
  });

  it("reuses the key passed by a link", () => {
    expect(scrollKey({ ...location, state: { scrollKey: "earlier" } })).toBe("earlier");
  });
});
