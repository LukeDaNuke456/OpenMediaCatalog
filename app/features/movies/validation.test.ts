import { describe, expect, it } from "vitest";
import { parseMovieForm } from "./validation";

function formData(values: Record<string, string>) {
  const form = new FormData();
  const defaults = {
    title: "The Matrix",
    sortTitle: "",
    year: "1999",
    summary: "A hacker learns the truth.",
    genres: "Action, Science Fiction, action",
    directors: "Lana Wachowski,  Lilly Wachowski, lana wachowski",
    cast: "Keanu Reeves, Laurence Fishburne, Carrie-Anne Moss",
    ageRating: "R",
    format: "Blu-ray",
    valuation: "9.99",
    purchasedMonth: "03/21",
    upc: "012345678905",
    tmdbId: "",
    posterPath: "",
  };
  for (const [k, v] of Object.entries({ ...defaults, ...values })) form.set(k, v);
  return form;
}

describe("parseMovieForm", () => {
  it("parses a valid movie", () => {
    const result = parseMovieForm(formData({ ripped: "on" }));
    expect(result).toEqual({
      input: expect.objectContaining({
        title: "The Matrix",
        sortTitle: "Matrix, The",
        year: 1999,
        genres: ["Action", "Science Fiction"],
        directors: ["Lana Wachowski", "Lilly Wachowski"],
        cast: ["Keanu Reeves", "Laurence Fishburne", "Carrie-Anne Moss"],
        ageRating: "R",
        ripped: true,
        valuationCents: 999,
        purchasedMonth: "2021-03",
        upc: "012345678905",
        tmdbId: null,
      }),
    });
  });

  it("keeps a sort title override", () => {
    const result = parseMovieForm(formData({ sortTitle: "Matrix 1" }));
    expect("input" in result && result.input.sortTitle).toBe("Matrix 1");
  });

  it("allows a missing director, cast and age rating", () => {
    const result = parseMovieForm(formData({ directors: "", cast: "", ageRating: "" }));
    expect(result).toEqual({ input: expect.objectContaining({ directors: [], cast: [], ageRating: null }) });
  });

  it("rejects an unknown age rating", () => {
    const result = parseMovieForm(formData({ ageRating: "XXX" }));
    expect("errors" in result && result.errors.ageRating).toBe("Pick an age rating");
  });

  it("reports field errors", () => {
    const result = parseMovieForm(
      formData({ title: "", year: "abc", genres: " , ", valuation: "lots", purchasedMonth: "13/21", upc: "12a" }),
    );
    expect("errors" in result && Object.keys(result.errors).sort()).toEqual(
      ["genres", "purchasedMonth", "title", "upc", "valuation", "year"].sort(),
    );
  });

  it("rejects unsafe poster paths", () => {
    const result = parseMovieForm(formData({ posterPath: "/../../etc/passwd" }));
    expect("errors" in result && result.errors.posterPath).toBeTruthy();
  });
});
