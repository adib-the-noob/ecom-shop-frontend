import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Product images and profile pictures are stored by the backend.
  rewrites: async () => [
    { source: "/uploads/:folder(products|profiles)/:file", destination: `${process.env.API_URL}/uploads/:folder/:file` },
  ],
};

export default nextConfig;
