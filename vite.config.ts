import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const { PORTAL_API_DEV_TARGET } = loadEnv(mode, process.cwd(), 'PORTAL_API_DEV_TARGET');
  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api/health': 'http://localhost:5000',
        '/api/enquiries': {
          target: PORTAL_API_DEV_TARGET || 'http://127.0.0.1:4000',
          changeOrigin: true,
        },
      },
    },
    build: { outDir: 'dist', emptyOutDir: true },
  };
});
