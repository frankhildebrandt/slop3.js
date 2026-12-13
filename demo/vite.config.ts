import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import pkg from '../package.json' with { type: 'json' }

/** Watch the TypeScript behind each public entry without requiring a separate build process. */
const alias = Object.fromEntries(Object.entries(pkg.exports)
  .filter(([, path]) => path.endsWith('.js'))
  .map(([key]) => {
    const name = key.slice(2)
    return [`slop3.js/${name}`, fileURLToPath(new URL(`../src/${name}.ts`, import.meta.url))]
  }))

export default defineConfig({
  base: './',
  resolve: { alias },
  server: { fs: { allow: ['..'] } },
})
