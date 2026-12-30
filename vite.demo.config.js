import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// The showcase must open with a double click (file://), like the original template,
// so it is built as one classic script instead of an ES module.
const openFromDisk = {
  name: 'open-from-disk',
  enforce: 'post',
  transformIndexHtml: {
    order: 'post',
    handler: (html, ctx) =>
      ctx.bundle ? html.replace(/<script type="module" crossorigin/g, '<script defer').replace(/ crossorigin/g, '') : html,
  },
};

export default defineConfig({
  root: 'demo',
  base: './',
  plugins: [react(), openFromDisk],
  build: {
    outDir: '../showcase',
    emptyOutDir: true,
    assetsInlineLimit: 40000,
    modulePreload: false,
    chunkSizeWarningLimit: 1500,
    rollupOptions: { output: { format: 'iife' } },
  },
});
