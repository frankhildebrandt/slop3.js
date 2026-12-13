import { defineConfig } from 'astro/config'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  site: 'https://frankhildebrandt.github.io',
  base: '/slop3.js',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  vite: {
    resolve: { alias: { 'slop3.js': fileURLToPath(new URL('../src', import.meta.url)) } },
  },
})
