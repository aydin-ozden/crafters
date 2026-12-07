import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // better-sqlite3 is a native addon; letting webpack try to bundle it
  // corrupts the binding at runtime (Prisma then throws cryptic errors
  // like "Cannot read properties of undefined (reading 'indexOf')").
  // Keep it as a real Node `require` instead of a webpack bundle.
  serverExternalPackages: ["better-sqlite3", "@prisma/adapter-better-sqlite3"],
};

export default nextConfig;
