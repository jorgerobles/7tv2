import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: '/',
  resolve: {
    mainFields: ['module', 'main'],
    // One React instance across the pre-bundled deps: Radix components (Slider, Select, …) otherwise
    // get a second `react` copy inside their own optimize chunk and crash with "Invalid hook call".
    dedupe: ['react', 'react-dom', 'react/jsx-runtime'],
    alias: {
      '@': path.resolve(__dirname, 'src'),
      'worker_threads': path.resolve(__dirname, 'src/__stubs__/worker_threads.ts'),
    },
  },
  server: {
    port: 3000,
    open: false,
  },
  css: {
    preprocessorOptions: {
      scss: {
        silenceDeprecations: ['import', 'legacy-js-api'],
      },
    },
  },
  define: {
    'process.env': '{}',
  },
  build: {
    outDir: 'dist',
    rollupOptions: {
      plugins: [{
        name: 'node-builtins-stub',
        resolveId(id) {
          if (['worker_threads', 'util', 'fs', 'vm'].includes(id)) {
            return '\0' + id;
          }
          return null;
        },
        load(id) {
          if (id === '\0worker_threads') {
            return 'export const Worker = null; export default { Worker: null };';
          }
          if (id === '\0util') {
            return 'export default {};';
          }
          if (id === '\0fs') {
            return 'export default {};';
          }
          if (id === '\0vm') {
            return 'export default {};';
          }
          return null;
        },
      }],
    },
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/setupTests.ts',
    include: ['src/**/*.test.{ts,tsx,js,jsx}'],
    server: {
      deps: {
        inline: ['lodash'],
      },
    },
  },
});
