import { prisma } from "~/db.server";
import type { Prisma } from "~/generated/prisma/client.ts";
import type { MovieInput } from "~/lib/movieForm";

export const SORT_FIELDS = ["title", "year", "value", "purchased", "added"] as const;
export type SortField = (typeof SORT_FIELDS)[number];
export type SortDir = "asc" | "desc";

export interface LibraryFilters {
  q: string;
  genre: string;
  ripped: "" | "yes" | "no";
  format: string;
  sort: SortField;
  dir: SortDir;
}

/** Read filters from the URL, falling back to safe defaults for anything unknown. */
export function parseFilters(params: URLSearchParams): LibraryFilters {
  const sort = params.get("sort") as SortField;
  const ripped = params.get("ripped");
  return {
    q: params.get("q")?.trim() ?? "",
    genre: params.get("genre") ?? "",
    ripped: ripped === "yes" || ripped === "no" ? ripped : "",
    format: params.get("format") ?? "",
    sort: SORT_FIELDS.includes(sort) ? sort : "title",
    dir: params.get("dir") === "desc" ? "desc" : "asc",
  };
}

function orderBy(sort: SortField, dir: SortDir): Prisma.MovieOrderByWithRelationInput[] {
  const byTitle = { sortTitle: "asc" } as const;
  switch (sort) {
    case "year":
      return [{ year: dir }, byTitle];
    case "value":
      return [{ valuationCents: dir }, byTitle];
    case "purchased":
      return [{ purchasedMonth: { sort: dir, nulls: "last" } }, byTitle];
    case "added":
      return [{ createdAt: dir }, byTitle];
    default:
      return [{ sortTitle: dir }];
  }
}

export async function listMovies(filters: LibraryFilters) {
  const where: Prisma.MovieWhereInput[] = [];
  if (filters.q) {
    where.push({
      OR: [{ title: { contains: filters.q } }, { upc: { contains: filters.q } }],
    });
  }
  if (filters.genre) where.push({ genres: { some: { name: filters.genre } } });
  if (filters.ripped) where.push({ ripped: filters.ripped === "yes" });
  if (filters.format) where.push({ format: filters.format });

  return prisma.movie.findMany({
    where: { AND: where },
    orderBy: orderBy(filters.sort, filters.dir),
    include: { genres: { orderBy: { name: "asc" } } },
  });
}

export type MovieWithGenres = Awaited<ReturnType<typeof listMovies>>[number];

export async function getMovie(id: number) {
  return prisma.movie.findUnique({
    where: { id },
    include: { genres: { orderBy: { name: "asc" } } },
  });
}

/** Genres that are used by at least one movie, for the filter dropdown. */
export async function listGenres() {
  const genres = await prisma.genre.findMany({
    where: { movies: { some: {} } },
    orderBy: { name: "asc" },
  });
  return genres.map((g) => g.name);
}

export async function libraryStats() {
  const [totals, ripped] = await Promise.all([
    prisma.movie.aggregate({ _count: true, _sum: { valuationCents: true } }),
    prisma.movie.count({ where: { ripped: true } }),
  ]);
  return {
    total: totals._count,
    valuationCents: totals._sum.valuationCents ?? 0,
    ripped,
  };
}

/** Map genre names onto existing genres (case-insensitive) so "drama" reuses "Drama". */
async function genreConnections(names: string[]) {
  const existing = await prisma.genre.findMany();
  const byLower = new Map(existing.map((g) => [g.name.toLowerCase(), g.name]));
  return names.map((raw) => {
    const name = byLower.get(raw.toLowerCase()) ?? raw;
    return { where: { name }, create: { name } };
  });
}

type MovieFields = Omit<MovieInput, "genres" | "tmdbPosterPath">;

function movieFields(input: MovieInput): MovieFields {
  const { genres: _genres, tmdbPosterPath: _poster, ...fields } = input;
  return fields;
}

export async function createMovie(input: MovieInput, posterFile: string | null) {
  return prisma.movie.create({
    data: {
      ...movieFields(input),
      posterFile,
      genres: { connectOrCreate: await genreConnections(input.genres) },
    },
  });
}

/** Update a movie. Pass `posterFile: undefined` to keep the current poster. */
export async function updateMovie(id: number, input: MovieInput, posterFile: string | null | undefined) {
  const movie = await prisma.movie.update({
    where: { id },
    data: {
      ...movieFields(input),
      ...(posterFile !== undefined && { posterFile }),
      genres: { set: [], connectOrCreate: await genreConnections(input.genres) },
    },
  });
  await deleteUnusedGenres();
  return movie;
}

export async function deleteMovie(id: number) {
  const movie = await prisma.movie.delete({ where: { id } });
  await deleteUnusedGenres();
  return movie;
}

async function deleteUnusedGenres() {
  await prisma.genre.deleteMany({ where: { movies: { none: {} } } });
}

/** All genre names, for suggestions in the movie form. */
export async function allGenreNames() {
  const genres = await prisma.genre.findMany({ orderBy: { name: "asc" } });
  return genres.map((g) => g.name);
}
