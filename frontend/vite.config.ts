import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

// 1. Standalone Vite configuration for the LoanLens frontend (stripped of Figma Make plugins)
// Proxies /api, /healthz, and /ready straight to the ASP.NET Core backend so dev works with zero CORS hassle.
export default defineConfig(({ mode }) => {
  // 2. Load optional .env overrides (falls back to the local backend port 5257)
  const env = loadEnv(mode, process.cwd(), '')
  const backendTarget = (env.VITE_BACKEND_PROXY_TARGET || 'http://localhost:5257').replace(/\/+$/, '')

  return {
    plugins: [
      // Enable React Fast Refresh and modern JSX transform
      react(),
      // Enable Tailwind CSS v4 native Vite integration
      tailwindcss(),
    ],
    resolve: {
      // Allow clean @/ imports mapped to src/
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
    server: {
      // Standard Vite dev port
      port: 5173,
      strictPort: false,
      proxy: {
        // 3. Forward all REST API requests to LoanLens.Api
        '/api': {
          target: backendTarget,
          changeOrigin: true,
          secure: false,
        },
        // 4. Forward health & readiness endpoints for live sidebar status indicator
        '/healthz': {
          target: backendTarget,
          changeOrigin: true,
          secure: false,
        },
        '/ready': {
          target: backendTarget,
          changeOrigin: true,
          secure: false,
        },
      },
    },
    preview: {
      port: 4173,
    },
  }
})
