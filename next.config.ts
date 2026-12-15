import type { NextConfig } from 'next';

const securityHeaders = [
  // Stop the app from being embedded in iframes (clickjacking)
  { key: 'X-Frame-Options', value: 'DENY' },
  // Stop browsers from guessing file types
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // Send only the origin to other sites, never full URLs
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // Force HTTPS for a year once the site has been visited
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=31536000; includeSubDomains',
  },
];

const nextConfig: NextConfig = {
  // Hide the "X-Powered-By: Next.js" header
  poweredByHeader: false,

  // Open the login page by default
  async redirects() {
    return [{ source: '/', destination: '/login', permanent: false }];
  },

  // Attach the security headers to all routes
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default nextConfig;
