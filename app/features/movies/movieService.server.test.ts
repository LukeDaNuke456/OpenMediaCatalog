import { beforeEach, describe, expect, it, vi } from "vitest";
import { getMovie as getTmdbMovie } from "~/features/tmdb/tmdb.server";
import { fillMissingFromTmdb } from "./movieService.server";
import { countMoviesWithoutTmdb, fillMovieDetails, listMoviesMissingDetails } from "./movies.server";

vi.mock("~/features/tmdb/tmdb.server");
vi.mock("~/features/posters/storage.server");
vi.mock("./movies.server");

const tmdbMovie = {
  id: 603,
  title: "The Matrix",
  year: 1999,
  overview: "Neo.",
  posterPath: null,
  genres: ["Action"],
  directors: ["Lana Wachowski"],
  cast: ["Keanu Reeves"],
  ageRating: "R",
};

const missingAll = { id: 1, tmdbId: 603, ageRating: null, directors: [], cast: [] };

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(countMoviesWithoutTmdb).mockResolvedValue(0);
  vi.mocked(getTmdbMovie).mockResolvedValue(tmdbMovie);
});

describe("fillMissingFromTmdb", () => {
  it("fills every missing detail", async () => {
    vi.mocked(listMoviesMissingDetails).mockResolvedValue([missingAll]);
    vi.mocked(countMoviesWithoutTmdb).mockResolvedValue(2);

    expect(await fillMissingFromTmdb()).toEqual({ updated: 1, nothingNew: 0, failed: 0, notLinked: 2 });
    expect(fillMovieDetails).toHaveBeenCalledWith(1, {
      directors: ["Lana Wachowski"],
      cast: ["Keanu Reeves"],
      ageRating: "R",
    });
  });

  it("never replaces details that are already set", async () => {
    vi.mocked(listMoviesMissingDetails).mockResolvedValue([
      { ...missingAll, ageRating: "PG", directors: [{ name: "My Director" }] },
    ]);

    await fillMissingFromTmdb();
    expect(fillMovieDetails).toHaveBeenCalledWith(1, { directors: [], cast: ["Keanu Reeves"], ageRating: null });
  });

  it("does not save when TMDB has nothing to add", async () => {
    vi.mocked(listMoviesMissingDetails).mockResolvedValue([missingAll]);
    vi.mocked(getTmdbMovie).mockResolvedValue({ ...tmdbMovie, directors: [], cast: [], ageRating: null });

    expect(await fillMissingFromTmdb()).toMatchObject({ updated: 0, nothingNew: 1 });
    expect(fillMovieDetails).not.toHaveBeenCalled();
  });

  it("keeps going when one movie fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const movies = Array.from({ length: 12 }, (_, i) => ({ ...missingAll, id: i + 1, tmdbId: i + 1 }));
    vi.mocked(listMoviesMissingDetails).mockResolvedValue(movies);
    vi.mocked(getTmdbMovie).mockImplementation(async (id) => {
      if (id === 3) throw new Error("TMDB request failed (404)");
      return tmdbMovie;
    });

    expect(await fillMissingFromTmdb()).toMatchObject({ updated: 11, failed: 1 });
  });
});
