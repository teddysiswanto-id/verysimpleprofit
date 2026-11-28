import type { NextConfig } from "next";

const publicMedia = process.env.R2_PUBLIC_URL ? new URL(process.env.R2_PUBLIC_URL) : null;

const nextConfig: NextConfig = {
  poweredByHeader: false,
  serverExternalPackages: ["firebase-admin", "@prisma/client", "nodemailer"],
  images: {
    remotePatterns: [
      ...(publicMedia ? [{ protocol: publicMedia.protocol.replace(":", "") as "https" | "http", hostname: publicMedia.hostname }] : []),
      { protocol: "https", hostname: "lh3.googleusercontent.com" }, // foto profil Google
    ],
  },
  experimental: {
    serverActions: {
      bodySizeLimit: "12mb", // upload file EA (maks. 10 MB) & bukti transfer
    },
    // proxy.ts membuffer body request; tanpa ini upload > 10 MB terpotong diam-diam.
    proxyClientMaxBodySize: "12mb",
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
        ],
      },
    ];
  },
};

export default nextConfig;
