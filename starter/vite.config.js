import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  // Uncomment to send /api to your backend while developing:
  // server: { proxy: { '/api': 'http://localhost:3000' } },
});
