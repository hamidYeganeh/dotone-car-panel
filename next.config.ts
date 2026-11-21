import type { NextConfig } from "next";

// GitHub Pages serves plain files only. `STATIC_EXPORT=1` builds the panel as static files in `out/`;
// without it (local dev, normal builds) nothing changes. See README "Publish on GitHub Pages".
const staticExport = process.env.STATIC_EXPORT === "1";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;

const nextConfig: NextConfig = {
  ...(basePath ? { basePath } : {}),
  ...(staticExport ? { output: "export", trailingSlash: true, images: { unoptimized: true } } : {}),
};

export default nextConfig;
