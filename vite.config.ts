import { defineConfig, type ConfigEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }: ConfigEnv) => {
  const isProd = mode === 'production';
  
  return {
    plugins: [react()],
    server: {
      host: '0.0.0.0',
      port: 4000,
      strictPort: true,
    },
    build: {
      sourcemap: false,
      minify: 'terser',
      terserOptions: {
        compress: {
          drop_console: isProd,
        },
      },
      // Für Capacitor: Relative Pfade ODER Platform-URL
      base: isProd ? 'https://platform.dar-kuwait.com' : './'
    }
  }
});