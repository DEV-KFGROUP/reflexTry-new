// Rebuild trigger 1769746000

/** @type {import('next').NextConfig} */
const nextConfig: import('next').NextConfig = {
  /* config options here */
  poweredByHeader: false,
  compress: true,

  experimental: {
    // Keep the large shared stylesheet cacheable instead of duplicating it in HTML/RSC.
    inlineCss: false,
    optimizePackageImports: ['lucide-react', 'framer-motion', 'recharts', 'three'],
  },

  // Allow Next.js 16 dev resources (/_next/static/*, HMR) when loaded inside hosted preview iframes
  allowedDevOrigins: [
    '**.run.app',
    '*.run.app',
    '**.usercontent.goog',
    '*.usercontent.goog',
    '**.google.com',
    '127.0.0.1',
  ],

  // Image optimization configuration - Modern formats prioritized
  images: {
    formats: ['image/avif', 'image/webp'], // AVIF first (best compression), then WebP
    deviceSizes: [40, 80, 160, 320, 640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    minimumCacheTTL: 31536000, // 1 year cache for optimized images
    dangerouslyAllowSVG: false,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    // Enable remote patterns if needed for external images
    remotePatterns: [],
    // Optimize static images in public folder
    unoptimized: false, // Keep optimization enabled
  },

  // CDN Configuration - Serve all static assets from CDN
  // Vercel automatically provides CDN, but we can optimize further
  // For production, use CDN URL from environment variable
  assetPrefix: process.env.NEXT_PUBLIC_CDN_URL || '',
  // Base path if needed (usually empty for root domain)
  basePath: '',

  compiler: {
    // Remove legacy JavaScript polyfills for modern browsers
    // Modern browsers support ES2022 features natively
    removeConsole: process.env.NODE_ENV === "production" ? { exclude: ["error"] } : false,
  },

  // Optimize CSS loading - Next.js automatically inlines critical CSS
  // Shared CSS is emitted as a hashed, cacheable asset.
  // The small critical shell remains inlined in layout.tsx.



  // Canonicalization & legacy 404 recovery redirects (single-hop permanent)
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'reflextry.com',
          },
        ],
        destination: 'https://www.reflextry.com/:path*',
        permanent: true,
      },
      // Legacy deleted hubs & sub-routes
      { source: '/games-2d', destination: '/classics', permanent: true },
      { source: '/games-2d/:path*', destination: '/puzzles', permanent: true },
      { source: '/games-3d', destination: '/lab-3d', permanent: true },
      { source: '/games-3d/:path*', destination: '/lab-3d', permanent: true },
      // Recover precise historical typos that were linked by translated guides.
      { source: '/blog/how-why-we-score-reflextry-tests', destination: '/blog/how-we-score-reflextry-tests', permanent: true },
      { source: '/memory/memory/chimp-test', destination: '/memory/chimp-test', permanent: true },
      // Common legacy / shorthand paths that crawlers or bookmarks may hit
      { source: '/home', destination: '/', permanent: true },
      { source: '/tests', destination: '/tools', permanent: true },
      { source: '/games', destination: '/tools', permanent: true },
      { source: '/stats', destination: '/statistics', permanent: true },
      { source: '/daily', destination: '/challenges', permanent: true },
      { source: '/reaction', destination: '/reflex/reaction', permanent: true },
      { source: '/reaction-time', destination: '/reflex/reaction', permanent: true },
      { source: '/cps', destination: '/speed/click', permanent: true },
      { source: '/cps-test', destination: '/speed/click', permanent: true },
      { source: '/typing', destination: '/speed/typing', permanent: true },
      { source: '/typing-test', destination: '/speed/typing', permanent: true },
      { source: '/aim', destination: '/gaming/aim', permanent: true },
      { source: '/aim-trainer', destination: '/gaming/aim', permanent: true },
      { source: '/wordle', destination: '/classics/wordle', permanent: true },
      { source: '/tetris', destination: '/classics/tetris', permanent: true },
      { source: '/chess', destination: '/classics/chess', permanent: true },
      { source: '/queens', destination: '/puzzles/queens', permanent: true },
      { source: '/tango', destination: '/puzzles/tango', permanent: true },
      { source: '/zip', destination: '/puzzles/zip', permanent: true },
      { source: '/sudoku', destination: '/puzzles/mini-sudoku', permanent: true },
      { source: '/privacy-policy', destination: '/privacy', permanent: true },
      { source: '/terms-of-service', destination: '/terms', permanent: true },
      { source: '/cookie-policy', destination: '/cookies', permanent: true },
    ];
  },

  // CDN and Security Headers
  async headers() {
    const isProd = process.env.NODE_ENV === 'production';
    const cspReportOnlyDirectives = [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://adservice.google.com https://fundingchoicesmessages.google.com https://challenges.cloudflare.com",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https://www.googletagmanager.com https://www.google-analytics.com https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://ep1.adtrafficquality.google",
      "font-src 'self' data:",
      "media-src 'self' blob: data:",
      "worker-src 'self' blob:",
      "connect-src 'self' https://www.google-analytics.com https://analytics.google.com https://region1.google-analytics.com https://www.googletagmanager.com https://pagead2.googlesyndication.com https://googleads.g.doubleclick.net https://ep1.adtrafficquality.google https://ep2.adtrafficquality.google https://challenges.cloudflare.com",
      "frame-src 'self' https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://fundingchoicesmessages.google.com https://www.google.com https://challenges.cloudflare.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
      ...(isProd ? ["upgrade-insecure-requests"] : []),
    ].join('; ');

    return [
      {
        // Security headers for all routes
        source: '/:path*',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          ...(isProd
            ? [
              {
                key: 'X-Frame-Options',
                value: 'DENY',
              },
              {
                key: 'Strict-Transport-Security',
                value: 'max-age=63072000; includeSubDomains',
              },
              {
                key: 'Content-Security-Policy-Report-Only',
                value: cspReportOnlyDirectives,
              },
            ]
            : []),
          {
            key: 'X-DNS-Prefetch-Control',
            value: 'on',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'Vary',
            value: 'Accept-Encoding',
          },
        ],
      },
      // Cache rendered HTML at Vercel Edge CDN in production while keeping browser revalidation fresh
      ...(isProd
        ? [
          {
            source: '/((?!api|_next).*)',
            headers: [
              {
                key: 'Cache-Control',
                value: 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
              },
              {
                key: 'CDN-Cache-Control',
                value: 'public, s-maxage=3600, stale-while-revalidate=86400',
              },
              {
                key: 'Vercel-CDN-Cache-Control',
                value: 'public, s-maxage=3600, stale-while-revalidate=86400',
              },
            ],
          },
          {
            source: '/:path*.(ico|png|jpg|jpeg|svg|gif|webp|woff|woff2|ttf|eot|avif)',
            headers: [
              {
                key: 'Cache-Control',
                value: 'public, max-age=31536000, immutable',
              },
            ],
          },
          {
            source: '/:path*(manifest.json|robots.txt|sitemap.xml|ads.txt|llms.txt|llms-full.txt|ai.txt)',
            headers: [
              {
                key: 'Cache-Control',
                value: 'public, max-age=86400, must-revalidate',
              },
            ],
          },
        ]
        : []),
      {
        // Short cache for API routes - 5 minutes
        source: '/api/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'private, no-cache, no-store, must-revalidate',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
