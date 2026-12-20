import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    globalNotFound: true,
  },
  // MagicCards was renamed KipQuiz: keep the old project URLs working
  async redirects() {
    return [
      { source: "/work/magiccards", destination: "/work/kipquiz", permanent: true },
      { source: "/:lang(fr|en)/work/magiccards", destination: "/:lang/work/kipquiz", permanent: true },
    ];
  },
  images: {
    formats: ["image/avif", "image/webp"],
  },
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
