// next.config.ts
import path from 'path';
import dotenv from 'dotenv';
import type { NextConfig } from 'next';
import type { Configuration } from 'webpack';

dotenv.config();

const nextConfig: NextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  env: {
    SSLCOMMERZ_STORE_ID: process.env.SSLCOMMERZ_STORE_ID,
    SSLCOMMERZ_API_KEY: process.env.SSLCOMMERZ_API_KEY,
    SSLCOMMERZ_SECRET: process.env.SSLCOMMERZ_SECRET,
    NEXTAUTH_URL: process.env.NEXTAUTH_URL || 'http://localhost:3000',
  },
  webpack: (config: Configuration, { isServer }: { isServer: boolean }) => {
    // Ensure config.resolve exists with a type-safe initialization
    config.resolve = config.resolve || {};
    (config.resolve as any).modules = (config.resolve.modules || []).concat([
      path.resolve(__dirname, 'src'),
      'node_modules',
    ]);
    config.resolve.alias = {
      ...((config.resolve.alias as any) || {}),
      '@': path.resolve(__dirname, 'src'),
      '../../lib/firestore': path.resolve(__dirname, 'src/app/lib/firestore.ts'),
    };
    if (!isServer) {
      config.resolve.fallback = config.resolve.fallback || {};
      Object.assign(config.resolve.fallback, { fs: false, net: false, tls: false });
    }
    return config;
  },
  typescript: {
    ignoreBuildErrors: false,
  },
};

export default nextConfig;