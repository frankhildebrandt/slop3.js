import { bakeMaterial } from 'slop3.js/materials'
import { materialChain } from 'slop3.js/materials/modifiers'
import type { Recipe } from './recipes.js'

function bake({ source, modifiers, width }: Recipe & { width: number }) {
  const sample = materialChain(source, modifiers, { resolution: width })
  return bakeMaterial(sample, {
    width, maps: ['color', 'height', 'normal', 'orm', 'roughness', 'metalness', 'occlusion', 'alpha', 'emissive'],
  })
}

export type BakedMaps = ReturnType<typeof bake>

/** Transfer the finished buffers to the preview without retaining a copy in the worker. */
self.onmessage = ({ data }: MessageEvent<Recipe & { width: number }>) => {
  try {
    const maps = bake(data)
    self.postMessage(maps, { transfer: Object.values(maps).map(bytes => bytes.buffer) })
  } catch (error) {
    self.postMessage(error instanceof Error ? error.message : String(error))
  }
}
