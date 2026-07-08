/** @type {import('next').NextConfig} */

// For GitHub Pages project sites, the app is served from https://<user>.github.io/<repo>.
// Set NEXT_PUBLIC_BASE_PATH="/hey-its-me" in the deploy workflow so assets resolve correctly.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';

const nextConfig = {
  output: 'export',
  basePath: basePath,
  assetPrefix: basePath ? `${basePath}/` : undefined,
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
};

module.exports = nextConfig;
