import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Allow loading uploaded images directly from the standalone Node.js backend
    unoptimized: true,
    remotePatterns: [
      { protocol: "http", hostname: "localhost" },
      { protocol: "http", hostname: "127.0.0.1" },
      { protocol: "https", hostname: "**" },
    ],
  },
};

export default nextConfig;
