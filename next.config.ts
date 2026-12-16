import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    'localhost:3000',
    '192.168.1.110:3000',
    '192.168.1.110',
    '192.168.1.120:3000',
    '192.168.1.120',
    '192.168.1.125:3000',
    '192.168.1.125',
    '10.114.156.59',
    '10.1.1.238',
    '10.1.1.238:3000',
    '172.18.144.1:3000',
    '172.18.144.1'
  ],
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'via.placeholder.com',
      },
      {
        protocol: 'https',
        hostname: '*.supabase.co', // รองรับโดเมน Supabase ทั้งหมด
      }
    ],
  },
};

export default nextConfig;
