import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Old routes from the previous site.
  async redirects() {
    return [
      { source: "/products", destination: "/marketplace", permanent: true },
      { source: "/buyers", destination: "/rfq", permanent: true },
      // Market prices page removed: buyers get prices from suppliers' quotations.
      { source: "/prices", destination: "/marketplace", permanent: false },
    ];
  },
};

export default nextConfig;
