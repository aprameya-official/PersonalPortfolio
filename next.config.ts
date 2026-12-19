import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // Ship the small stylesheet with the static HTML to avoid a blocking round trip.
  experimental: { inlineCss: true },
  output: "export",
};

export default nextConfig;
