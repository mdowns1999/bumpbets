import { copyFileSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// GitHub Pages has no rewrite rules, so refreshing /bumpbets/results would show
// GitHub's 404 page. Pages serves 404.html for any unknown path, so make it a
// copy of index.html: the app boots and the router shows the right screen.
const spaFallback = () => {
  let outDir
  return {
    name: 'gh-pages-spa-fallback',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      copyFileSync(resolve(outDir, 'index.html'), resolve(outDir, '404.html'))
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  // Served from https://mdowns1999.github.io/bumpbets/ (see package.json "homepage").
  base: '/bumpbets/',
  plugins: [react(), spaFallback()],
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
