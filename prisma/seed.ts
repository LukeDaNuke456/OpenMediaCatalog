import fs from "node:fs";
import path from "node:path";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../app/generated/prisma/client.ts";
import { toSortTitle } from "../app/lib/sortTitle.ts";

if (fs.existsSync(".env")) process.loadEnvFile(".env");
const dbPath = path.join(path.resolve(process.env.DATA_DIR || "./data"), "library.db");
const prisma = new PrismaClient({ adapter: new PrismaBetterSqlite3({ url: dbPath }) });

const samples = [
  { title: "The Dark Knight", year: 2008, directors: ["Christopher Nolan"], cast: ["Christian Bale", "Heath Ledger", "Aaron Eckhart"], ageRating: "PG-13", genres: ["Action", "Crime", "Drama"], ripped: true, valuationCents: 1299, purchasedMonth: "2019-11",
    summary: "Batman faces the Joker, a criminal mastermind who plunges Gotham into anarchy." },
  { title: "Inception", year: 2010, directors: ["Christopher Nolan"], cast: ["Leonardo DiCaprio", "Joseph Gordon-Levitt", "Elliot Page"], ageRating: "PG-13", genres: ["Action", "Science Fiction"], ripped: true, valuationCents: 999, purchasedMonth: "2020-03",
    summary: "A thief who steals secrets through dream-sharing is tasked with planting an idea instead." },
  { title: "A Quiet Place", year: 2018, directors: ["John Krasinski"], cast: ["Emily Blunt", "John Krasinski"], ageRating: "PG-13", genres: ["Horror", "Science Fiction"], ripped: false, valuationCents: 799,
    summary: "A family lives in silence to hide from creatures that hunt by sound." },
  { title: "Spirited Away", year: 2001, directors: ["Hayao Miyazaki"], cast: ["Rumi Hiiragi", "Miyu Irino"], ageRating: "PG", genres: ["Animation", "Family", "Fantasy"], ripped: true, valuationCents: 2499, format: "4K UHD",
    summary: "A girl wanders into a world of spirits and must work in a bathhouse to free her parents." },
  { title: "The Godfather", year: 1972, directors: ["Francis Ford Coppola"], cast: ["Marlon Brando", "Al Pacino", "James Caan"], ageRating: "R", genres: ["Crime", "Drama"], ripped: false, valuationCents: 1499,
    summary: "The aging patriarch of a crime dynasty transfers control to his reluctant son." },
];

for (const { genres, directors, cast, ...movie } of samples) {
  const existing = await prisma.movie.findFirst({ where: { title: movie.title } });
  if (existing) continue;
  await prisma.movie.create({
    data: {
      ...movie,
      sortTitle: toSortTitle(movie.title),
      genres: { connectOrCreate: genres.map((name) => ({ where: { name }, create: { name } })) },
      directors: { connectOrCreate: directors.map((name) => ({ where: { name }, create: { name } })) },
      cast: {
        create: cast.map((name, billing) => ({
          billing,
          actor: { connectOrCreate: { where: { name }, create: { name } } },
        })),
      },
    },
  });
}

console.log(`Seeded. ${await prisma.movie.count()} movies in library.`);
await prisma.$disconnect();
