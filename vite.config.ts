import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// GitHub Pages menyajikan project site di https://ragbuaj.github.io/KanonGrid/,
// jadi build production memakai base "/KanonGrid/". Dev server tetap di "/".
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/KanonGrid/' : '/',
  plugins: [react()],
}));
