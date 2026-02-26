/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
  env: {
    NEXT_PUBLIC_GO_API_URL: process.env.NEXT_PUBLIC_GO_API_URL || 'http://localhost:8080',
    NEXT_PUBLIC_NODE_API_URL: process.env.NEXT_PUBLIC_NODE_API_URL || 'http://localhost:3001',
  },
}

module.exports = nextConfig
