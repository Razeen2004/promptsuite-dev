/** @type {import('next').NextConfig} */
export default {
  output: 'standalone',
  serverExternalPackages: ['pg', '@electric-sql/pglite'], // minimal self-contained server for Docker
  compress: true,
  poweredByHeader: false,
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 31536000, // optimized images are cached for a year
  },
  async headers() {
    const year = 'public, max-age=31536000, immutable';
    return [
      { source: '/audit/:token', headers: [{ key: 'Referrer-Policy', value: 'no-referrer' }, { key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      // Project screenshots: renamed (never overwritten) when they change, so they can be cached for good.
      { source: '/projects/:path*', headers: [{ key: 'Cache-Control', value: year }] },
      { source: '/logo.svg', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400' }] },
    ];
  },
};
