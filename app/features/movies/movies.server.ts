import { prisma } from "~/lib/db.server";
import { isDuplicate } from "./duplicates";
import type { MovieInput } from "./types";

export async function getMovie(id: number) {
  if (!Number.isInteger(id)) return null;
  return prisma.movie.findUnique({
    where: { id },
    include: {
      genres: { orderBy: { name: "asc" } },
      directors: { orderBy: { name: "asc" } },
      cast: { orderBy: { billing: "asc" }, include: { actor: true } },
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

async function castInBillingOrder(names: string[]) {
  const actors = connectNames(names, await prisma.actor.findMany());
  return actors.map((actor, billing) => ({ billing, actor: { connectOrCreate: actor } }));
}

function movieColumns(input: MovieInput) {
  const { genres: _genres, directors: _directors, cast: _cast, tmdbPosterPath: _poster, ...columns } = input;
  return columns;
}

async function deleteUnusedGenresAndPeople() {
  await prisma.genre.deleteMany({ where: { movies: { none: {} } } });
  await prisma.director.deleteMany({ where: { movies: { none: {} } } });
  await prisma.actor.deleteMany({ where: { roles: { none: {} } } });
}

/** Movies already in the library that look like the one being added. */
export async function findDuplicates(input: MovieInput) {
  const candidates = await prisma.movie.findMany({
    where: { OR: [{ year: input.year }, ...(input.tmdbId === null ? [] : [{ tmdbId: input.tmdbId }])] },
    select: { id: true, title: true, year: true, format: true, tmdbId: true },
    orderBy: { sortTitle: "asc" },
  });
  return candidates.filter((movie) => isDuplicate(movie, input));
}

export async function insertMovie(input: MovieInput, posterFile: string | null) {
  return prisma.movie.create({
    data: {
      ...movieColumns(input),
      posterFile,
      genres: { connectOrCreate: await genreConnections(input.genres) },
      directors: { connectOrCreate: await directorConnections(input.directors) },
      cast: { create: await castInBillingOrder(input.cast) },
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
      cast: { deleteMany: {}, create: await castInBillingOrder(input.cast) },
    },
  });
  await deleteUnusedGenresAndPeople();
  return movie;
}

/** Movies linked to TMDB that lack a director, cast or age rating. */
export async function listMoviesMissingDetails() {
  const movies = await prisma.movie.findMany({
    where: {
      tmdbId: { not: null },
      OR: [{ ageRating: null }, { directors: { none: {} } }, { cast: { none: {} } }],
    },
    select: {
      id: true,
      tmdbId: true,
      ageRating: true,
      directors: { select: { name: true } },
      cast: { select: { actorId: true } },
    },
  });
  return movies.flatMap((movie) => (movie.tmdbId === null ? [] : [{ ...movie, tmdbId: movie.tmdbId }]));
}

export async function countMoviesWithoutTmdb() {
  return prisma.movie.count({ where: { tmdbId: null } });
}

/** Add details to a movie. Empty values are left as they are. */
export async function fillMovieDetails(id: number, details: Pick<MovieInput, "directors" | "cast" | "ageRating">) {
  await prisma.movie.update({
    where: { id },
    data: {
      ...(details.ageRating && { ageRating: details.ageRating }),
      directors: { connectOrCreate: await directorConnections(details.directors) },
      cast: { create: await castInBillingOrder(details.cast) },
    },
  });
}

export async function deleteMovieRow(id: number) {
  await prisma.movie.delete({ where: { id } });
  await deleteUnusedGenresAndPeople();
}
