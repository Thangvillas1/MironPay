import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // adapter-circle-wallets internally imports developer-controlled-wallets
  // with a named ESM import. developer-controlled-wallets is transpiled (see
  // below), but that only rewrites *our* imports of it — adapter-circle-wallets
  // itself still has to go through transpilePackages too, or its own internal
  // import of that CJS-only package fails as an untranspiled external at
  // runtime on Vercel ("Named export ... not found"). swap-kit imports
  // adapter-circle-wallets the same way, so it needs the same treatment.
  transpilePackages: [
    '@circle-fin/developer-controlled-wallets',
    '@circle-fin/adapter-circle-wallets',
    '@circle-fin/swap-kit',
  ],
  // The PWA (public/app, an Expo web export) is a single-page app: every
  // /app/<route> that isn't a real file falls back to its index.html.
  // (Plain-array rewrites run after static files, so assets still win.)
  async rewrites() {
    return {
      // Public site (static pages in public/site, built from the MironPay
      // Website design): the homepage and docs.
      beforeFiles: [
        { source: '/', destination: '/site/index.html' },
        { source: '/docs', destination: '/site/docs.html' },
      ],
      afterFiles: [
        { source: '/app', destination: '/app/index.html' },
        { source: '/app/:path*', destination: '/app/index.html' },
      ],
      fallback: [],
    };
  },
  async redirects() {
    return [
      // The site is only the homepage, /docs and the PWA at /app. Removed
      // pages send their bookmarked URLs somewhere useful.
      { source: '/security', destination: '/docs', permanent: false },
      { source: '/contracts', destination: '/docs', permanent: false },
      ...[
        '/login', '/signin', '/auth', '/dashboard', '/wallet', '/token', '/settings', '/agent',
        '/payroll', '/launchpad', '/admin', '/store', '/onboarding', '/m', '/mobile-app',
        '/app-beta', '/leaderboard', '/invoice', '/pay',
      ].flatMap((p) => [
        { source: p, destination: '/app', permanent: false },
        { source: `${p}/:path*`, destination: '/app', permanent: false },
      ]),
    ];
  },
};

export default nextConfig;
