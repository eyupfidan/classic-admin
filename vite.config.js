import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Library build: dist/classic-admin.js, .cjs and .css
export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: 'src/index.js',
      formats: ['es', 'cjs'],
      fileName: (format) => (format === 'es' ? 'classic-admin.js' : 'classic-admin.cjs'),
      cssFileName: 'classic-admin',
    },
    rollupOptions: { external: ['react', 'react-dom', 'react/jsx-runtime', 'dompurify'] },
  },
  test: { environment: 'jsdom', setupFiles: 'test/setup.js', include: ['test/**/*.test.jsx'], css: false },
});
