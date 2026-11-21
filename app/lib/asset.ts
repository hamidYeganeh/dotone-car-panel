/**
 * The site's folder in the address. Empty by default (local and normal builds serve the panel at `/`).
 * The GitHub Pages build sets NEXT_PUBLIC_BASE_PATH=/dotone-car-panel-demo, because Pages serves the
 * panel under that folder. Next adds it to links by itself, but not to files from `public/`.
 */
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** A file from `public/` (e.g. `/trip/car.png`) with the site's folder in front. */
export function asset(path: string) {
  return path.startsWith("/") ? `${basePath}${path}` : path;
}
