import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    serverActions: {
      // Cover images are accepted up to 5 MB; leave headroom for multipart overhead.
      bodySizeLimit: "10mb",
    },
  },
};

export default nextConfig;
