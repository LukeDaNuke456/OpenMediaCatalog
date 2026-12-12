import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/library.tsx"),
  route("movies/new", "routes/movie-new.tsx"),
  route("movies/:id", "routes/movie.tsx"),
  route("movies/:id/edit", "routes/movie-edit.tsx"),
  route("posters/:file", "routes/poster.ts"),
  route("api/tmdb/search", "routes/api.tmdb.search.ts"),
  route("api/tmdb/movie/:id", "routes/api.tmdb.movie.ts"),
  route("api/tmdb/refresh", "routes/api.tmdb.refresh.ts"),
  route(".well-known/*", "routes/well-known.ts"),
] satisfies RouteConfig;
