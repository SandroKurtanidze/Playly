import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Playly renders entirely in the browser (data lives in localStorage), so it
  // builds to plain static files in `out/`. Host them anywhere: Vercel,
  // Cloudflare Pages, Netlify, GitHub Pages. Remove this line once you add
  // server features (API routes, server actions, SSR).
  output: "export",
};

export default nextConfig;
