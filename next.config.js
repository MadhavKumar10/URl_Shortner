/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:3001/api/:path*',
      },
      {
        source: '/:code',
        destination: 'http://localhost:3001/:code',
      }
    ];
  },
}

module.exports = nextConfig;