import type { GlShaders } from 'slop3.js/webgl/program'
import type { ScreenProgram } from './gpu/effects/scenes.js'

/** Offer only the current scene's translated passes for the lifetime of its rendering session. */
export function download(id: string, passes: GlShaders[] | ScreenProgram, signal: AbortSignal) {
  const note = document.querySelector<HTMLElement>('[data-renderer] small')
  if (!note || signal.aborted) return
  const gl = Array.isArray(passes)
  const link = document.createElement('a')
  note.dataset.backend = gl ? 'webgl2' : 'webgpu'
  link.textContent = gl ? 'Download GLSL passes' : 'Download WGSL passes'
  link.download = id + '.' + note.dataset.backend + '.json'
  link.href = URL.createObjectURL(new Blob([JSON.stringify(passes, null, 2)], { type: 'application/json' }))
  note.replaceChildren(gl ? 'Compiled from WGSL. ' : 'Compiled from GLSL. ', link)
  signal.addEventListener('abort', () => {
    URL.revokeObjectURL(link.href)
    note.replaceChildren()
    delete note.dataset.backend
  })
}
