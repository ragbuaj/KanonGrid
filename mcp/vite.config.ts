import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

// Build server MCP sebagai satu file Node (SSR build). Konten di src/data ikut di-bundle lewat
// import.meta.glob; dependensi (SDK MCP, zod, react) tetap diambil dari node_modules repo ini.
// Terpisah dari vite.config.ts aplikasi web, jadi kode MCP tidak pernah masuk ke bundle web.
export default defineConfig({
  root: fileURLToPath(new URL('..', import.meta.url)),
  publicDir: false,
  logLevel: 'warn',
  build: {
    ssr: 'mcp/src/server.ts',
    outDir: 'mcp/dist',
    emptyOutDir: true,
    target: 'node22',
    minify: false,
    rollupOptions: {
      output: { entryFileNames: 'server.js', format: 'es' },
      // Hook React di src/lib/progress.ts tidak dipakai server: jangan ikut di-import.
      treeshake: { moduleSideEffects: 'no-external' },
    },
  },
});
