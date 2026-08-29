import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/preview.tsx"),
  route("watchlist", "routes/watchlist.tsx"),
] satisfies RouteConfig;
