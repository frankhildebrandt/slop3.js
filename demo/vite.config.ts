import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import pkg from '../package.json' with { type: 'json' }

/** Watch source files directly. Match nested entries before their parent aliases. */
const alias = Object.fromEntries(Object.entries(pkg.exports)
  .filter(([, path]) => (typeof path === 'string' ? path : path.default).endsWith('.js'))
  .sort(([a], [b]) => b.length - a.length)
  .map(([key]) => {
    const name = key.slice(2)
    return [`slop3.js/${name}`, fileURLToPath(new URL(`../src/${name}.ts`, import.meta.url))]
  }))

export default defineConfig({
  base: './',
  resolve: { alias },
  server: { fs: { allow: ['..'] } },
})
