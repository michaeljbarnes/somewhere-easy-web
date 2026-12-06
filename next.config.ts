import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The full lists (".../things-to-do/all") and the city search live under
  // /guides for people, but are served by src/app/listings: their filters are
  // in the address, so they are made on request, while the guide pages around
  // them are built ahead of time.
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/guides/:path*/all", destination: "/listings/:path*/all" },
        { source: "/guides/:path*/search", destination: "/listings/:path*/search" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  // Nobody should land on the serving address itself.
  async redirects() {
    return [{ source: "/listings/:path*", destination: "/guides/:path*", permanent: false }];
  },
  reactStrictMode: true,
};

export default nextConfig;
