import { prisma } from "~/db.server";
import type { Route } from "./+types/library";

export async function loader() {
  return { count: await prisma.movie.count() };
}

export default function Library({ loaderData }: Route.ComponentProps) {
  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold">Movie Library</h1>
      <p>{loaderData.count} movies</p>
    </main>
  );
}
