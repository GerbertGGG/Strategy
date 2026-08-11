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
