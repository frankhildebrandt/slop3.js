import { expect, test } from 'vitest'
import { insertion } from '../demo/materials/modifiers/ramp.js'
import { recipes } from '../demo/materials/modifiers/recipes.js'
import { blueAgate } from '../examples/materials-modifiers.js'
import { bakeMaterial, materialStrips, type RGB } from 'slop3.js/materials'
import { materialChain } from 'slop3.js/materials/modifiers'

test('adding a stop after moving its neighbor keeps positions unique on the percent grid', () => {
  const stops = [0, .01, .5, 1].map(at => ({ at, color: [0, 0, 0] as RGB }))
  expect(insertion(stops)).toMatchObject({ index: 3, stop: { at: .75 } })
  for (let length = stops.length; length < 101; length++) {
    const { index, stop } = insertion(stops)!
    stops.splice(index, 0, stop)
  }
  expect(stops.map(stop => stop.at)).toEqual(Array.from({ length: 101 }, (_, i) => i / 100))
  expect(insertion(stops)).toBeUndefined()
})

test('the example and the initial recipe produce identical maps', () => {
  const { source, modifiers } = recipes['Blue agate']
  const sample = materialChain(source, modifiers)
  expect(bakeMaterial(sample, {
    width: 24, maps: ['color', 'height', 'normal', 'orm', 'roughness', 'metalness', 'occlusion', 'alpha', 'emissive'],
  })).toEqual(blueAgate(24))
})

test.each(Object.entries(recipes))('%s can be baked in strips with the same wrapped normals', (_, recipe) => {
  const sample = materialChain(recipe.source, recipe.modifiers)
  const options = { width: 23, height: 17, maps: ['normal'] as const }
  const full = bakeMaterial(sample, options)
  const strips = [...materialStrips(sample, options, 5)]
  expect(strips.flatMap(strip => [...strip.maps.normal])).toEqual([...full.normal])
})
