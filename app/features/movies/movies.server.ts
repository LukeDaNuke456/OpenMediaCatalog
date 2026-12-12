import { prisma } from "~/lib/db.server";
import type { MovieInput } from "./types";

export async function getMovie(id: number) {
  if (!Number.isInteger(id)) return null;
  return prisma.movie.findUnique({
    where: { id },
    include: {
      genres: { orderBy: { name: "asc" } },
      directors: { orderBy: { name: "asc" } },
    },
  });
}

/** All genre names, for suggestions in the movie form. */
export async function allGenreNames() {
  const genres = await prisma.genre.findMany({ orderBy: { name: "asc" } });
  return genres.map((g) => g.name);
}

/** Map names onto existing rows (case-insensitive) so "drama" reuses "Drama". */
function connectNames(names: string[], existing: { name: string }[]) {
  const byLower = new Map(existing.map((row) => [row.name.toLowerCase(), row.name]));
  return names.map((raw) => {
    const name = byLower.get(raw.toLowerCase()) ?? raw;
    return { where: { name }, create: { name } };
  });
}

async function genreConnections(names: string[]) {
  return connectNames(names, await prisma.genre.findMany());
}

async function directorConnections(names: string[]) {
  return connectNames(names, await prisma.director.findMany());
}

function movieColumns(input: MovieInput) {
  const { genres: _genres, directors: _directors, tmdbPosterPath: _poster, ...columns } = input;
  return columns;
}

async function deleteUnusedGenresAndDirectors() {
  await prisma.genre.deleteMany({ where: { movies: { none: {} } } });
  await prisma.director.deleteMany({ where: { movies: { none: {} } } });
}

export async function insertMovie(input: MovieInput, posterFile: string | null) {
  return prisma.movie.create({
    data: {
      ...movieColumns(input),
      posterFile,
      genres: { connectOrCreate: await genreConnections(input.genres) },
      directors: { connectOrCreate: await directorConnections(input.directors) },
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
      directors: { set: [], connectOrCreate: await directorConnections(input.directors) },
    },
  });
  await deleteUnusedGenresAndDirectors();
  return movie;
}

export async function deleteMovieRow(id: number) {
  await prisma.movie.delete({ where: { id } });
  await deleteUnusedGenresAndDirectors();
}
