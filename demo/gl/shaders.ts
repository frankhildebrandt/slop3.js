import type { GlShaders } from 'slop3.js/webgl/program'

const pairs = import.meta.glob<GlShaders[]>('../.glsl/*.json', { import: 'default' })

/** Load the precompiled stages only on the WebGL path, one composition at a time. */
export async function shaders(id: string) {
  const load = pairs['../.glsl/' + id + '.json']
  if (!load) throw new Error('Missing WebGL shaders for ' + id + '. Run npm run shaders.')
  return load()
}

/** Export only this composition's compiled stages and binding maps while the fallback is active. */
export function download(id: string, pairs: GlShaders[], signal: AbortSignal) {
  const note = document.querySelector<HTMLElement>('[data-renderer] small')
  if (!note || signal.aborted) return
  const link = document.createElement('a')
  link.textContent = 'Download GLSL passes'
  link.download = id + '.webgl2.json'
  link.href = URL.createObjectURL(new Blob([JSON.stringify(pairs, null, 2)], { type: 'application/json' }))
  note.replaceChildren('Compiled from WGSL. ', link)
  signal.addEventListener('abort', () => {
    URL.revokeObjectURL(link.href)
    note.replaceChildren()
  })
}
