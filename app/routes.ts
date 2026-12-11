import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/library.tsx"),
  route("movies/new", "routes/movie-new.tsx"),
  route("movies/:id", "routes/movie.tsx"),
  route("movies/:id/edit", "routes/movie-edit.tsx"),
  route("posters/:file", "routes/poster.ts"),
] satisfies RouteConfig;
