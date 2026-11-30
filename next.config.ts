import type { NextConfig } from "next";

/* The whole site is static: the blog is pulled from Sanity at build time
   (scripts/pull-cms.mjs), so `next build` writes plain files into out/,
   which wrangler.jsonc serves from Cloudflare. Redirects for the old
   Squarespace URLs live in public/_redirects, because next.config
   redirects don't apply to an export. */
const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  devIndicators: false,
};

export default nextConfig;
