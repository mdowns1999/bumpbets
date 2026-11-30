import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Local dev talks to the API through this proxy, so no CORS setup is needed.
    // Pair it with VITE_API_URL=/api in .env (see .env.example).
    proxy: { '/api': 'http://localhost:3000' },
  },
  build: {
    rolldownOptions: {
      output: {
        // Vendor code in its own long-cached chunks; app code changes don't bust them.
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/, priority: 2 },
            { name: 'mui', test: /node_modules[\\/](@mui|@emotion|@babel[\\/]runtime|stylis|react-transition-group|clsx)[\\/]/, priority: 1 },
          ],
        },
      },
    },
  },
})
