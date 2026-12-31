/** The page's colors. Stylesheets read each as `--fd-<name>`, which `vite.config.ts` writes into the page's
 *  head, so they are there before the first paint. */
export const PAGE = {
  ground: '#12161c',
  pane: '#181d24',
  line: '#2c3440',
  ink: '#cfd6e0',
  muted: '#8a96a8',
  accent: '#e0b050',
  hover: '#7fd0ff',
  band: '#3d5878',
  error: '#ff7a6b',
} as const;

// What the canvases draw with: the page's own where they match it, then the tree's.
export const { ground: GROUND, ink: INK, accent: ACCENT, hover: HOVER } = PAGE;
export const DIM = '#5d6878';
export const BARK = '#8a6b4e';
export const LEAF = '#6f9e4c';
/** The 3D view's ground disc, a step lighter than the page. */
export const SOIL = '#1c222b';
