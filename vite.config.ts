import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { portfolioAssetsPlugin } from './scripts/vite-plugin-portfolio-assets.js';

export default defineConfig({
  plugins: [react(), portfolioAssetsPlugin()],
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'three-vendor': ['three', '@react-three/fiber', '@react-three/drei'],
          'motion-vendor': ['framer-motion', 'gsap', 'lenis'],
        },
      },
    },
  },
});
