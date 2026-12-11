import type { Prisma } from "~/generated/prisma/client.ts";
import { prisma } from "~/lib/db.server";
import type { LibraryFilters, SortDir, SortField } from "./filters";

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

function whereFor(filters: LibraryFilters): Prisma.MovieWhereInput {
  const conditions: Prisma.MovieWhereInput[] = [];
  if (filters.q) {
    conditions.push({ OR: [{ title: { contains: filters.q } }, { upc: { contains: filters.q } }] });
  }
  if (filters.genres.length) conditions.push({ genres: { some: { name: { in: filters.genres } } } });
  if (filters.formats.length) conditions.push({ format: { in: filters.formats } });
  // Both or neither ripped box checked means no ripped filter.
  if (filters.ripped.length === 1) conditions.push({ ripped: filters.ripped[0] === "yes" });
  return { AND: conditions };
}

export async function listMovies(filters: LibraryFilters) {
  return prisma.movie.findMany({
    where: whereFor(filters),
    orderBy: orderBy(filters.sort, filters.dir),
    include: { genres: { orderBy: { name: "asc" } } },
  });
}

/** Genres used by at least one movie, for the filter dropdown. */
export async function listUsedGenres() {
  const genres = await prisma.genre.findMany({
    where: { movies: { some: {} } },
    orderBy: { name: "asc" },
  });
  return genres.map((g) => g.name);
}

export interface LibraryStats {
  total: number;
  ripped: number;
  valuationCents: number;
}

export async function libraryStats(): Promise<LibraryStats> {
  const [totals, ripped] = await Promise.all([
    prisma.movie.aggregate({ _count: true, _sum: { valuationCents: true } }),
    prisma.movie.count({ where: { ripped: true } }),
  ]);
  return { total: totals._count, ripped, valuationCents: totals._sum.valuationCents ?? 0 };
}
