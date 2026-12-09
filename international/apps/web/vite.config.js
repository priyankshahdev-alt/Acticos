import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  // Served inside the Acticos Group client site at /chemical.
  base: process.env.VITE_BASE_PATH || '/chemical/',
  plugins: [react()],
  resolve: { alias: { '@': path.resolve(__dirname, 'src'), '@data': path.resolve(__dirname, '../../data') } },
  server: { port: 5173, fs: { allow: ['../..'] }, proxy: { '/api': 'http://localhost:8080' } },
  build: {
    sourcemap: false,
    rollupOptions: {
      output: { manualChunks: { react: ['react', 'react-dom', 'react-router-dom'], motion: ['framer-motion'], gsap: ['gsap'] } },
    },
  },
});

