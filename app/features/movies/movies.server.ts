import { prisma } from "~/lib/db.server";
import type { MovieInput } from "./types";

/** Data access for movies and their genres. */

export async function getMovie(id: number) {
  if (!Number.isInteger(id)) return null;
  return prisma.movie.findUnique({
    where: { id },
    include: { genres: { orderBy: { name: "asc" } } },
  });
}

/** All genre names, for suggestions in the movie form. */
export async function allGenreNames() {
  const genres = await prisma.genre.findMany({ orderBy: { name: "asc" } });
  return genres.map((g) => g.name);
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

function movieColumns(input: MovieInput) {
  const { genres: _genres, tmdbPosterPath: _poster, ...columns } = input;
  return columns;
}

async function deleteUnusedGenres() {
  await prisma.genre.deleteMany({ where: { movies: { none: {} } } });
}

export async function insertMovie(input: MovieInput, posterFile: string | null) {
  return prisma.movie.create({
    data: {
      ...movieColumns(input),
      posterFile,
      genres: { connectOrCreate: await genreConnections(input.genres) },
    },
  });
}

/** Pass `posterFile: undefined` to keep the current poster. */
export async function updateMovieRow(id: number, input: MovieInput, posterFile: string | null | undefined) {
  const movie = await prisma.movie.update({
    where: { id },
    data: {
      ...movieColumns(input),
      ...(posterFile !== undefined && { posterFile }),
      genres: { set: [], connectOrCreate: await genreConnections(input.genres) },
    },
  });
  await deleteUnusedGenres();
  return movie;
}

export async function deleteMovieRow(id: number) {
  await prisma.movie.delete({ where: { id } });
  await deleteUnusedGenres();
}
