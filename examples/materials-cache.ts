import { TextureCache, TextureStore } from 'slop3.js/materials/cache'
import { bakeMaterial, type MaterialMaps } from 'slop3.js/materials'
import { oak } from 'slop3.js/materials/presets'

/** Retain hot maps in RAM and the latest complete bake across sessions. */
export function floorTextures() {
  type Maps = MaterialMaps<'color' | 'normal'>
  const memory = new TextureCache<Maps>(32 * 1024 ** 2)
  const storage = new TextureStore<Maps>('demo/oak', 16 * 1024 ** 2)
  return async (seed: number, width = 1024) => {
    const key = JSON.stringify(['oak-v1', seed, width, 'color', 'normal'])
    const hit = memory.get(key)
    if (hit) return hit
    const saved = await storage.load(key)
    const bytes = width * width * 4
    if (saved?.color?.length === bytes && saved.normal?.length === bytes) {
      memory.set(key, saved)
      return saved
    }
    const maps = memory.getOrCreate(key, () => bakeMaterial(oak({ seed }), { width, maps: ['color', 'normal'] }))
    void storage.save(key, maps)
    return maps
  }
}
