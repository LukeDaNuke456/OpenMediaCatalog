import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "openmediacatalog-test-"));
let tmdb: typeof import("./tmdb.server");
let posters: typeof import("~/features/posters/storage.server");

beforeAll(async () => {
  process.env.DATA_DIR = dataDir;
  process.env.TMDB_API_KEY = "test-key";
  tmdb = await import("./tmdb.server");
  posters = await import("~/features/posters/storage.server");
});

afterEach(() => vi.unstubAllGlobals());

function mockFetch(body: unknown, ok = true) {
  const fetchMock = vi.fn(async (_input: URL | string, _init?: RequestInit) =>
    body instanceof Uint8Array
      ? new Response(new Blob([new Uint8Array(body)]), { status: ok ? 200 : 404 })
      : Response.json(body, { status: ok ? 200 : 401 }),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("tmdb", () => {
  it("maps search results and sends the api key", async () => {
    const fetchMock = mockFetch({
      results: [
        { id: 603, title: "The Matrix", release_date: "1999-03-31", overview: "Neo.", poster_path: "/abc.jpg" },
        { id: 1, title: "Unknown", release_date: "", poster_path: null },
      ],
    });
    const results = await tmdb.searchMovies("matrix");
    expect(results).toEqual([
      { id: 603, title: "The Matrix", year: 1999, overview: "Neo.", posterPath: "/abc.jpg" },
      { id: 1, title: "Unknown", year: null, overview: "", posterPath: null },
    ]);
    const url = new URL(String(fetchMock.mock.calls[0][0]));
    expect(url.pathname).toBe("/3/search/movie");
    expect(url.searchParams.get("query")).toBe("matrix");
    expect(url.searchParams.get("api_key")).toBe("test-key");
  });

  it("includes genre names in movie details", async () => {
    mockFetch({ id: 603, title: "The Matrix", release_date: "1999-03-31", genres: [{ id: 1, name: "Action" }, { id: 2, name: "Science Fiction" }] });
    const movie = await tmdb.getMovie(603);
    expect(movie.genres).toEqual(["Action", "Science Fiction"]);
  });

  it("picks directors and the US theatrical rating", async () => {
    const fetchMock = mockFetch({
      id: 603,
      title: "The Matrix",
      credits: {
        crew: [
          { name: "Lana Wachowski", job: "Director" },
          { name: "Joel Silver", job: "Producer" },
          { name: "Lilly Wachowski", job: "Director" },
        ],
      },
      release_dates: {
        results: [
          { iso_3166_1: "GB", release_dates: [{ certification: "15", type: 3 }] },
          {
            iso_3166_1: "US",
            release_dates: [
              { certification: "", type: 1 },
              { certification: "NR", type: 5 },
              { certification: "R", type: 3 },
            ],
          },
        ],
      },
    });
    const movie = await tmdb.getMovie(603);
    expect(movie.directors).toEqual(["Lana Wachowski", "Lilly Wachowski"]);
    expect(movie.ageRating).toBe("R");
    const url = new URL(String(fetchMock.mock.calls[0][0]));
    expect(url.searchParams.get("append_to_response")).toBe("credits,release_dates");
  });

  it("keeps the top 8 actors in billing order", async () => {
    const cast = Array.from({ length: 12 }, (_, order) => ({ name: `Actor ${order}`, order })).reverse();
    mockFetch({ id: 1, title: "Ensemble", credits: { cast } });
    const movie = await tmdb.getMovie(1);
    expect(movie.cast).toEqual(["Actor 0", "Actor 1", "Actor 2", "Actor 3", "Actor 4", "Actor 5", "Actor 6", "Actor 7"]);
  });

  it("leaves people and rating empty when TMDB has none", async () => {
    mockFetch({ id: 1, title: "Unknown" });
    const movie = await tmdb.getMovie(1);
    expect(movie.directors).toEqual([]);
    expect(movie.cast).toEqual([]);
    expect(movie.ageRating).toBeNull();
  });

  it("throws on TMDB errors", async () => {
    mockFetch({ status_message: "Invalid API key" }, false);
    await expect(tmdb.searchMovies("x")).rejects.toThrow("TMDB request failed (401)");
  });
});

describe("posters", () => {
  it("downloads a poster into DATA_DIR/posters", async () => {
    mockFetch(new Uint8Array([1, 2, 3]));
    const file = await posters.downloadTmdbPoster("/abc123.jpg");
    expect(file).toBe("tmdb-abc123.jpg");
    expect(fs.readFileSync(path.join(dataDir, "posters", file!))).toEqual(Buffer.from([1, 2, 3]));
    await posters.deletePosterFile(file);
    expect(fs.existsSync(path.join(dataDir, "posters", file!))).toBe(false);
  });

  it("rejects unsafe paths and survives failed downloads", async () => {
    mockFetch(new Uint8Array(), false);
    expect(await posters.downloadTmdbPoster("/../../etc/passwd")).toBeNull();
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await posters.downloadTmdbPoster("/missing.jpg")).toBeNull();
  });
});
