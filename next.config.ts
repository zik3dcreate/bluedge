import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // CVs (max 5 MB) are sent through the application action when storage is
    // local. With S3 they upload straight to the bucket, so this limit is unused.
    serverActions: { bodySizeLimit: "6mb" },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      // Placeholder photos (see src/config/images.ts). Remove once all real photos are local.
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
      // Images uploaded in Sanity (resized by Sanity's CDN or next/image).
      { protocol: "https", hostname: "cdn.sanity.io", pathname: "/images/**" },
    ],
  },
};

export default nextConfig;
