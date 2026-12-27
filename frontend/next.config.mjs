// Where the Spring Boot API runs. The browser only ever calls /api on this site and
// Next.js forwards it, so the login cookie stays first-party and no CORS is needed.
const API_URL = (process.env.API_URL ?? 'http://localhost:8080').replace(/\/+$/, '')

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${API_URL}/api/:path*` }]
  },
}

export default nextConfig
