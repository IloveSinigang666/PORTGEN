import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Workspace packages ship TypeScript source (plan §5), so they need
  // transpiling rather than bundling from node_modules.
  transpilePackages: ["@pf/schema", "@pf/renderer", "@pf/templates"],
  // @pf/export is NOT listed here: it's loaded at runtime through
  // lib/export-bridge (createRequire) so react-dom/server never enters the
  // Next bundle (plan §13.1 note).
  // Because that require is invisible to output-file tracing, the built CJS
  // bundle must be included in the export API's serverless functions
  // explicitly (its deps — react-dom/server, esbuild, jszip — are traced
  // from it).
  outputFileTracingIncludes: {
    "/api/export/**": ["../../packages/export/dist/**"],
  },
};

export default nextConfig;
