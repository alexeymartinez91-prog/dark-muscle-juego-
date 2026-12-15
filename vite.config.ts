import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' permite servir el juego desde cualquier subruta de GitHub Pages.
// El build se genera en docs/ para publicarlo con GitHub Pages (rama main, carpeta /docs).
export default defineConfig({
  plugins: [react()],
  base: './',
  build: {
    outDir: 'docs',
    emptyOutDir: true,
    chunkSizeWarningLimit: 1600,
    rollupOptions: {
      output: {
        manualChunks: { three: ['three', '@react-three/fiber'] },
      },
    },
  },
});
