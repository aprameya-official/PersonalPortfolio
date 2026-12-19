import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: { inlineCss: true },
  devIndicators: false,
  output: "export",
};

export default nextConfig;
