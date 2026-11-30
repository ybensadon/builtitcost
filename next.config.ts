import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The dev server binds all interfaces, so browsers that open 127.0.0.1
  // are not the same host as 0.0.0.0. Without this, Next blocks the dev
  // websocket and the page stays as static HTML: tabs and other controls
  // never receive clicks.
  allowedDevOrigins: ["127.0.0.1"],
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "www.builditcost.com" }],
        destination: "https://builditcost.com/:path*",
        permanent: true,
      },
      { source: "/resources", destination: "/guides", statusCode: 301 },
      { source: "/resources/glossary", destination: "/guides/glossary", statusCode: 301 },
      { source: "/resources/checklists", destination: "/guides/checklists", statusCode: 301 },
    ]
  },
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
