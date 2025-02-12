import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    domains: [
      "lh3.googleusercontent.com",
      "pbs.twimg.com",
      "images.unsplash.com",
      "logos-world.net",
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '4mb', // Increase the limit from 1 MB to 4 MB
    },
  },
  serverExternalPackages: ['pdf-parse'],
  // ... other config options here
};

export default nextConfig;
