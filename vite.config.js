import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // Relative asset paths so the build works from any GitHub Pages repo path
  // (e.g. https://bhagyesh-jain.github.io/Process-State-Transition-Simulator/).
  base: './',
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'node',
    include: ['tests/**/*.test.js'],
  },
});
