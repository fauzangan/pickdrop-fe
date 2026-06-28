import type { NextConfig } from "next";

// Backend origin that serves uploaded vehicle photos at /uploads/**. Derived from
// the API URL so it follows whatever host/port the backend runs on (localhost:3000
// in dev). Update NEXT_PUBLIC_API_URL for production and this follows automatically.
const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api/v1";
const apiOrigin = new URL(apiUrl);

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: apiOrigin.protocol.replace(":", "") as "http" | "https",
        hostname: apiOrigin.hostname,
        port: apiOrigin.port || undefined,
        pathname: "/uploads/**",
      },
    ],
  },
};

export default nextConfig;
