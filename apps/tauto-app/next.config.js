const path = require('path')

const isProduction = process.env.NODE_ENV === 'production'

// Content-Security-Policy is set per request by src/proxy.ts (it carries a
// fresh script nonce), so it is not one of these static headers.
const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  // HSTS is production-only: on localhost http it would break local development.
  ...(isProduction
    ? [{ key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' }]
    : []),
]

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Self-contained server for the container image (docker/tauto-app.Dockerfile). Traced
  // from the monorepo root, where the hoisted node_modules and packages/ui live.
  output: 'standalone',
  outputFileTracingRoot: path.join(__dirname, '../..'),
  // The shared design system ships TypeScript source (packages/ui).
  transpilePackages: ['@tauto/ui'],
  experimental: {
    optimizePackageImports: [
      '@mantine/core',
      '@mantine/hooks',
      '@mantine/form',
      '@mantine/charts',
      '@mantine/dates',
      '@mantine/notifications',
      '@mantine/modals',
      'react-icons',
    ],
  },
  serverExternalPackages: ['pino-pretty'],
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
}

module.exports = nextConfig
