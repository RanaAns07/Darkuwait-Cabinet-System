import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const isProd = mode === 'production';
  
  return {
    plugins: [react()],
    server: {
      host: '0.0.0.0',
      port: 3000,
      strictPort: true,
      hmr: isProd ? false : {
        // Development: Platform-URL für HMR
        host: 'platform.dar-kuwait.com',
        port: 443,  // HTTPS Port
        clientPort: 443
      }
    },
    build: {
      sourcemap: false,
      minify: 'terser',
      terserOptions: {
        compress: {
          drop_console: isProd,
        },
      },
      // Einheitlich Platform-URL verwenden
      base: 'https://platform.dar-kuwait.com'
    }
  }
});