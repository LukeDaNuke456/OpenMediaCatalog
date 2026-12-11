import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/library.tsx"),
  route("movies/:id", "routes/movie.tsx"),
  route("posters/:file", "routes/poster.ts"),
] satisfies RouteConfig;
