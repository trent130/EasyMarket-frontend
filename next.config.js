/** @type {import('next').NextConfig} */

// Remote images (products, categories, avatars) are served by the EasyMarket
// API, whose origin is configured through NEXT_PUBLIC_API_BASE_URL. The image
// optimizer allowlist follows that origin instead of accepting arbitrary hosts.
const DEFAULT_API_ORIGIN = 'http://localhost:8000';

function getApiOrigin() {
  try {
    const { origin, protocol } = new URL(
      process.env.NEXT_PUBLIC_API_BASE_URL || DEFAULT_API_ORIGIN
    );
    return protocol === 'http:' || protocol === 'https:' ? origin : DEFAULT_API_ORIGIN;
  } catch {
    return DEFAULT_API_ORIGIN;
  }
}

function toRemotePattern(origin) {
  const { protocol, hostname, port } = new URL(origin);
  return {
    protocol: protocol.replace(':', ''),
    hostname,
    ...(port ? { port } : {}),
  };
}

// Loopback aliases keep local development working when the API runs on this
// machine (the default) instead of a deployed origin.
const imageOrigins = [...new Set([getApiOrigin(), 'http://127.0.0.1:8000'])];

const nextConfig = {
  eslint: {
    // Only ignore during builds in production environment
    // This allows CI/CD to pass while encouraging local development to fix issues
    // ignoreDuringBuilds: process.env.NODE_ENV === 'production',
    // Specify directories to lint
    dirs: ['app', 'components', 'lib', 'hooks'],
  },
  typescript: {
    // Only ignore type errors in production builds
    // Development should still show type errors for better DX
    // ignoreBuildErrors: process.env.NODE_ENV === 'production',
  },
  images: {
    remotePatterns: imageOrigins.map(toRemotePattern),
    // Add image optimization settings
    formats: ['image/webp', 'image/avif'],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
  },
  experimental: {
    serverActions: {
      allowedOrigins: ['localhost:3000', '127.0.0.1:3000'],
    },
    // Enable optimized package imports
    optimizePackageImports: ['@mui/material', '@mui/icons-material'],
  },
  // Performance optimizations
  compiler: {
    // Remove console.log in production
    removeConsole: process.env.NODE_ENV === 'production',
  },
  // Enable bundle analyzer in development
  ...(process.env.ANALYZE === 'true' && {
    webpack: (config) => {
      config.plugins.push(
        new (require('@next/bundle-analyzer'))({
          enabled: true,
        })
      );
      return config;
    },
  }),
};

module.exports = nextConfig;
