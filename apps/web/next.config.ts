import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Workspace packages ship TypeScript source (plan §5), so they need
  // transpiling rather than bundling from node_modules.
  transpilePackages: ["@pf/schema", "@pf/renderer", "@pf/templates"],
  // @pf/export is NOT listed here: it's loaded at runtime through
  // lib/export-bridge (createRequire) so react-dom/server never enters the
  // Next bundle (plan §13.1 note).
};

export default nextConfig;
