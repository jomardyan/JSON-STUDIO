import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { offlineAssets } from './scripts/offlineAssets.mjs';
import { defineConfig, type Plugin } from 'vite';

const analytics: Plugin = {
  name: 'consented-page-views',
  apply: (_, { command, mode }) => command === 'build' && mode === 'production',
  transformIndexHtml() {
    return [
      {
        tag: 'script',
        attrs: { defer: true, src: '/ga4/analytics.js' },
        injectTo: 'head-prepend',
      },
    ];
  },
};

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), offlineAssets(), analytics],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
    build: {
      chunkSizeWarningLimit: 1000,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('recharts')) {
                return 'vendor-recharts';
              }
              if (id.includes('lucide-react')) {
                return 'vendor-icons';
              }
            }
          },
        },
      },
    },
  };
});
