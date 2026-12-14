import type { APIContext } from 'astro'
import { scenes } from '../../../demo/gpu/effects/scenes.js'
import { groups } from '../catalog.js'
import { install, link, repository, version } from '../links.js'

export function GET({ site }: APIContext) {
  const url = (path: string) => new URL(path, site).href
  const lines = [
    `# slop3.js v${version}`,
    '',
    '> Independent TypeScript modules for geometry, procedural materials, voxel lighting, terrain coverage, cameras, character motion, wind and buoyancy. WebGPU modules cover skies, coastal water, particles, surface effects, direct and indirect light, film stocks, lens weather and camera passes. WebGL 2 modules supply GLSL ES 3.00 fragments for terrain, atlas materials, fireflies, atmosphere, waves, lens effects and color grading. Include shared skyNoiseGlsl and lensHashGlsl only once per shader. Only the Three.js adapters need three r183.',
    '',
    `Install with \`${install}\`. Use \`npx --no-install slop3 list\` and \`npx --no-install slop3 show <module>\` offline.`,
    'Use render/backend for full-quality WebGPU with automatic WebGL 2 recovery or forced WebGL 2. Each backend owns a fresh canvas. Compile complete group-zero WGSL passes at build time with slop3 glsl and optional naga-wasm@31.1.0. Use webgl/program for the output, webgl/multisample for a color-only resolve, webgl/batches or voxel/webgl-sections for geometry.',
    `All ${Object.keys(scenes).length} scenes support WebGPU and WebGL 2. GLSL effect previews offer Download WGSL passes on WebGPU. WGSL effect previews offer Download GLSL passes on WebGL 2. The recipe describes the original source.`,
    'Choose the smallest matching import. Read its requirements and contract before copying the example. Use public subpaths only.',
    '',
    '## Reference',
    '',
    `- [Catalog](${url(link.catalog)})`,
    `- [Interactive snippets](${url(link.snippets)})`,
    `- [Interactive WebGL 2 and WebGPU scenes](${url(import.meta.env.BASE_URL)}#scenes)`,
    `- [Integration guide](${url(link.agents)})`,
    `- [Source](${repository})`,
  ]
  for (const { title, items } of groups) {
    lines.push('', '## ' + title, '')
    for (const { id, recipe } of items) {
      lines.push(`- [${recipe.import}](${url(link.recipe(id))}) — ${recipe.task}`)
    }
  }
  return new Response(lines.join('\n') + '\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
