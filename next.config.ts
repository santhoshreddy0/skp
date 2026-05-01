import type { NextConfig } from "next";
//frontend app configuration
const apiBackend = process.env.INTERNAL_API_URL || "https://dev-api.pivotor.ai";
const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    remotePatterns: [
      // existing
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "picsum.photos",
        port: "",
        pathname: "/**",
      },
      // add Figma assets (the URL in your error)
      {
        protocol: "https",
        hostname: "www.figma.com",
        port: "",
        pathname: "/api/mcp/asset/**",
      },
      // optional: if you also ever load static CDN assets from Figma
      // {
      //   protocol: "https",
      //   hostname: "static.figma.com",
      //   port: "",
      //   pathname: "/**",
      // },
      // Google profile pictures (Google Auth)
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        port: "",
        pathname: "/**",
      },
      // CloudFront CDN for user profile pictures
      {
        protocol: "https",
        hostname: "dvgeiz7gr7ybq.cloudfront.net",
        port: "",
        pathname: "/**",
      },
    ],
  },
  async rewrites() {
    // Using fallback rewrites so that Next.js API route handlers
    // (e.g. /api/careerpathing/paths) are resolved FIRST from the
    // filesystem.  Fallback rewrites only fire when no page/route matched.
    return {
      beforeFiles: [],
      afterFiles: [],
      fallback: [
        {
          source: "/api/health",
          destination: `${apiBackend}/health`,
          // destination: "http://127.0.0.1:8000/health",
        },
        // 🔥 Catch-all for /api routes (auth, onboarding, etc.)
        // Skipped when an App Router route handler exists for the path
        {
          source: "/api/:path*",
          destination: `${apiBackend}/:path*`,
          // destination: "http://127.0.0.1:8000/:path*",
        },
      ],
    };
  },

  // Enable React strict mode for better development
  reactStrictMode: true,

  // Configure Turbopack
  // Turbopack handles Node.js core modules (fs, net, tls) automatically
  // No resolveAlias needed since there are no direct imports of Node.js core modules
  turbopack: {},
};

export default nextConfig;
