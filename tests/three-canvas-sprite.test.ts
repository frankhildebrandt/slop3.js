import { expect, test } from 'vitest'
import { canvasSprite, disposeLabel, wrapText } from '../src/three/canvas-sprite.js'

test('sprites stand on the lower edge and own their canvas texture and material', () => {
  const sprite = canvasSprite({ width: 240, height: 36 } as HTMLCanvasElement, .01, false)
  expect(sprite.center.toArray()).toEqual([.5, 0])
  expect(sprite.scale.toArray()).toEqual([2.4, .36, 1])
  expect(sprite.material.depthWrite).toBe(false)
  expect(sprite.material.map?.colorSpace).toBe('srgb')
  const gone: string[] = []
  sprite.material.addEventListener('dispose', () => gone.push('material'))
  sprite.material.map?.addEventListener('dispose', () => gone.push('texture'))
  disposeLabel(sprite)
  expect(gone).toEqual(['texture', 'material'])
  const font = { measureText: (word: string) => ({ width: word.length } as TextMetrics) }
  expect(wrapText(font, 'to the stars', 6)).toEqual(['to the', 'stars'])
})
