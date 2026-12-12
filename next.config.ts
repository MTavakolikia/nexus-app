import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Never advertise the framework version.
  poweredByHeader: false,
  reactStrictMode: true,
  experimental: {
    // Bound the body that the proxy buffers for every request.
    proxyClientMaxBodySize: "1mb",
    serverActions: {
      bodySizeLimit: "1mb",
    },
  },
};

export default nextConfig;
