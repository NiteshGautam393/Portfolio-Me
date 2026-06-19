/** @type {import('next').NextConfig} */
// STATIC_EXPORT=true produces a fully static site (for GitHub Pages). In that
// mode there is no Node server, so the admin (src/app/nitesh/*) must be removed
// before building — the deploy workflow does that. Local `next dev` ignores
// this flag, so the admin works normally while developing.
const isExport = process.env.STATIC_EXPORT === "true";

const nextConfig = {
  reactStrictMode: true,
  ...(isExport ? { output: "export", images: { unoptimized: true } } : {}),
  webpack: (config) => {
    // Import .md files as raw strings (for Finder document previews).
    config.module.rules.push({ test: /\.md$/, type: "asset/source" });
    return config;
  },
};

module.exports = nextConfig;
