import { defineConfig } from 'astro/config'

export default defineConfig({
  site: 'https://frankhildebrandt.github.io',
  base: '/slop3.js',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
})
