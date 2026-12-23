import { describe, expect, it } from "vitest";
import { isDuplicate, type DuplicateCandidate } from "./duplicates";

const existing: DuplicateCandidate = { id: 1, title: "The Way Back", year: 2010, format: "Blu-ray", tmdbId: 49009 };

describe("isDuplicate", () => {
  it("matches the same TMDB movie", () => {
    expect(isDuplicate(existing, { title: "The Way Back", year: 2010, tmdbId: 49009 })).toBe(true);
  });

  it("does not match a different TMDB movie with the same title and year", () => {
    expect(isDuplicate(existing, { title: "The Way Back", year: 2010, tmdbId: 1 })).toBe(false);
  });

  it("matches title and year when either movie was entered by hand", () => {
    expect(isDuplicate(existing, { title: "  the way  BACK ", year: 2010, tmdbId: null })).toBe(true);
    expect(isDuplicate({ ...existing, tmdbId: null }, { title: "The Way Back", year: 2010, tmdbId: 49009 })).toBe(true);
  });

  it("does not match a different year or title", () => {
    expect(isDuplicate(existing, { title: "The Way Back", year: 2020, tmdbId: null })).toBe(false);
    expect(isDuplicate(existing, { title: "The Way Home", year: 2010, tmdbId: null })).toBe(false);
  });
});
