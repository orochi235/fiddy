import { alpo } from '@msb235/alpo/vite';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin, searchForWorkspaceRoot } from 'vite';
import { PAGE } from './src/colors.ts';

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/** Gives stylesheets the colors in `src/colors.ts`, as custom properties. */
const pageColors: Plugin = {
  name: 'fiddy:page-colors',
  transformIndexHtml: () => {
    const properties = Object.entries(PAGE).map(([name, color]) => `--fd-${name}:${color}`);
    return [{ tag: 'style', children: `:root{${properties.join(';')}}`, injectTo: 'head' }];
  },
};

export default defineConfig({
  base: './',
  plugins: [alpo(), react(), pageColors],
  resolve: {
    alias: {
      fiddy: at('../../packages/fiddy/src/index.ts'),
      '@lab': at('./src'),
    },
    // Linked from a weasel checkout, its own React would otherwise load twice.
    dedupe: ['react', 'react-dom'],
  },
  server: {
    host: '::',
    port: 5199,
    strictPort: true,
    fs: { allow: [searchForWorkspaceRoot(process.cwd())] },
  },
  preview: { host: '::', port: 5199 },
});
