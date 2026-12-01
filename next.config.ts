import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  outputFileTracingIncludes: {
    "/api/events": ["./src/data/imports/**/*"],
  },
};

export default nextConfig;
