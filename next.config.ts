import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  /* config options here */
  productionBrowserSourceMaps: false, // Disable source maps for production
  // ESLint is not configured in this project yet; TypeScript errors now fail the build.
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'media.gettyimages.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'imgs.search.brave.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'images.17vin.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'cdn3.focus.bg',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'encrypted-tbn0.gstatic.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'vehicle-images.dealerinspire.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'atcimages.kbb.com',
        port: '',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'wwyxhsjsyxhizrjscuci.supabase.co',
        port: '',
        pathname: '/storage/v1/object/public/car-images/**',
      },
      {
        protocol: 'https',
        hostname: 'klkrsuocbmrrirjclfym.supabase.co',
        port: '',
        pathname: '/storage/v1/object/public/car-images/**',
      },
    ],
  },
  experimental: {
    cpus: 2, // Attempt to reduce build parallelism and memory usage
  },
};

export default nextConfig;
