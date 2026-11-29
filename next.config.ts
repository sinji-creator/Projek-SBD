import type { NextConfig } from 'next';

const appUrlHostname = (() => {
  try {
    const raw = process.env.APP_URL;
    if (raw && raw !== 'MY_APP_URL') {
      return new URL(raw).hostname;
    }
  } catch {
    // ignore invalid APP_URL
  }
  return null;
})();

const allowedDevOrigins = [
  '**.run.app',
  '*.run.app',
  '**.asia-southeast1.run.app',
  '**.proxy.googlers.com',
  '**.google.com',
  'localhost',
  '127.0.0.1',
  ...(appUrlHostname ? [appUrlHostname] : []),
];

const nextConfig: NextConfig = {
  allowedDevOrigins,
  images: {
    unoptimized: true,
  },
  env: {
    NEXT_PUBLIC_GOOGLE_MAPS_API_KEY:
      process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ||
      process.env.VITE_GOOGLE_MAPS_API_KEY ||
      process.env.GOOGLE_MAPS_API_KEY ||
      '',
  },
};

export default nextConfig;
