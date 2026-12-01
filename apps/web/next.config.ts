import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Workspace packages ship TypeScript source (plan §5), so they need
  // transpiling rather than bundling from node_modules.
  transpilePackages: ["@pf/schema", "@pf/renderer", "@pf/templates", "@pf/export"],
};

export default nextConfig;
