import type { NextConfig } from "next";

// Static export: the whole product ships as files, so it can live on any static
// host (Surge, Pages, S3). The browser talks to Supabase directly and row-level
// security is what protects the data.
// GitHub Pages serves a project site from /<repo>, so the build needs the base
// path. Change these two values (or drop them) when moving to a root domain.
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
  basePath: base || undefined,
  assetPrefix: base || undefined,
};

export default nextConfig;
