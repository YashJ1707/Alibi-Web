import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const at = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  root: at('.'),
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    // Vite would otherwise serve any file in the repo: the case, the logs, the old game.
    fs: { strict: true, allow: [at('./src'), at('./index.html'), at('../node_modules')] },
    // changeOrigin stays off: the server checks the Host and Origin the browser really sent.
    proxy: { '/api': { target: 'http://127.0.0.1:8787', changeOrigin: false } },
  },
  build: { outDir: 'dist', emptyOutDir: true },
});
