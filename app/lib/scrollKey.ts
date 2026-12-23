import type { Location } from "react-router";

/** Scroll positions are saved per history entry. A link can pass `scrollKey` to reuse an earlier entry's position. */
export function scrollKey(location: Location): string {
  const key = (location.state as { scrollKey?: unknown } | null)?.scrollKey;
  return typeof key === "string" ? key : location.key;
}
