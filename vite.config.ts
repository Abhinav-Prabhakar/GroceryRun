import { defineConfig } from 'vite';

const pages = process.env.GITHUB_PAGES === '1';

export default defineConfig({
  base: pages ? '/GroceryRun/' : '/',
  server: { port: 5173, strictPort: false },
  preview: { port: 4173 },
  build: {
    target: 'es2022',
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 2000,
    outDir: pages ? 'docs' : 'dist',
  },
});
