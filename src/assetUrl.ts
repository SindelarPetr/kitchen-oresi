/**
 * Prefix a public/ path with Vite's base (needed on GitHub Pages project sites).
 * Accepts "/textures/..." or "textures/...".
 */
export const assetUrl = (path: string) => {
  const base = import.meta.env.BASE_URL || "/";
  const clean = path.replace(/^\//, "");
  return `${base}${clean}`;
};
