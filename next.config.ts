import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static HTML/CSS/JS for cPanel Apache document root (public_html).
  output: "export",
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
