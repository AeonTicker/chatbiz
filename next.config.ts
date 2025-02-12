import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: '4mb', // Increase the limit from 1 MB to 4 MB
    },
  },
  serverExternalPackages: ['pdf-parse'],
  // ... other config options here
};

export default nextConfig;
