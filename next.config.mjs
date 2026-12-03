/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [{ protocol: 'https', hostname: 'cdn.sanity.io' }],
  },
  async redirects() {
    return [
      { source: '/services/brand', destination: '/services/partnerships', permanent: true },
      { source: '/services/strategy', destination: '/services/social-media', permanent: true },
      { source: '/services/campaign', destination: '/services/creative-direction', permanent: true },
    ];
  },
};

export default nextConfig;