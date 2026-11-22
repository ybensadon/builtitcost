import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The dev server binds all interfaces, so browsers that open 127.0.0.1
  // are not the same host as 0.0.0.0. Without this, Next blocks the dev
  // websocket and the page stays as static HTML: tabs and other controls
  // never receive clicks.
  allowedDevOrigins: ["127.0.0.1"],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
