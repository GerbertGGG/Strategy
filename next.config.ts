import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Server Actions verarbeiten den CSV-Upload (SAP-Export) direkt als FormData;
  // Standardlimit (1MB) reicht für größere Monatsexporte nicht aus.
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
};

export default nextConfig;

// Stellt sicher, dass `getCloudflareContext()` (u.a. für die D1-Datenbank,
// siehe src/lib/prisma.ts) auch unter `next dev` funktioniert – über eine
// lokale Miniflare-Simulation von Cloudflare-Bindings.
import("@opennextjs/cloudflare").then((m) => m.initOpenNextCloudflareForDev());
