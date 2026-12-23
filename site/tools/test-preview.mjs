import assert from 'node:assert/strict'
import { canvasPixels } from './test-input.mjs'

const switches = new Map([
  ['webgpu/samplers', 'Repeat at seams'],
  ['lighting/slots', 'Crossfade'],
  ['three/depth-occlusion', 'Occlusion only'],
  ['three/shader-feature', 'Enamel stripes'],
  ['three/screen-reflections', 'Effect'],
  ['post/temporal-aa', 'Effect'],
  ['post/motion-blur', 'Effect'],
])

const counters = new Map([
  ['three/batches', 'Batch draws'],
  ['three/static-draws', 'Reuse draws'],
  ['three/uniform-uploads', 'Batch uploads'],
  ['three/volume-uploads', 'Batch uploads'],
])

const compactEffects = new Set(['webgl/aurora', 'webgl/lens-ghosts', 'webgpu/fire-particles', 'webgpu/heat-haze'])

const inspect = new Set([
  'audio/beat-grid', 'audio/spectrum-track', 'animation/indexed-spin', 'geometry/page-curl',
  'geometry/iris',
  'animation/step-track', 'animation/chassis',
  'animation/tape-reels',
  'animation/paper-flight', 'camera/shot-track', 'animation/interpolation',
  'animation/venetian-blind',
  'animation/zipper',
  'animation/paper-strip',
  'animation/cue-track', 'animation/speed-track', 'audio/loop-cut', 'audio/level-bars',
  'geometry/belt-span', 'geometry/torn-edge',
  'webgl/crt-raster',
  'webgl/ink-print', 'webgl/signal-tear', 'webgl/soap-film', 'webgl/spectral-tunnel',
  'animation/crt-power', 'animation/split-flap',
  'animation/wingbeat',
  'input/buttons', 'input/canvas', 'audio/ambient', 'simulation/threat', 'lighting/slots', 'animation/spring',
  'animation/wind-frame', 'webgpu/sky-optics', 'three/sky-probe', 'three/shader-feature', 'three/screen-pass',
  'three/temporal-value', 'webgl/strand-sheen', 'terrain/river', 'geometry/intersections',
  'navigation/weighted-path', 'simulation/stack-order',
])

/** Compare the drawing surface in reduced motion, excluding labels and live counters. */
export async function checkPausedControls(page, id) {
  const canvas = page.locator('#viewport canvas')
  const image = () => canvas.screenshot()
  if (id === 'materials/finishes' || id === 'materials/presets') {
    const input = page.locator('#controls input[type=range]').first()
    const before = await input.inputValue()
    const { width, height } = await canvas.boundingBox()
    await canvas.click({ position: { x: .92 * width, y: .205 * height } })
    assert.notEqual(await input.inputValue(), before, 'Clicking a swatch must update ' + id)
    await input.fill(before)
    assert.equal(await page.locator('[data-play-demo]').isVisible(), false, 'Swatches render on demand')
  }
  if (inspect.has(id) || compactEffects.has(id)) {
    const sliders = await page.locator('#controls input[type=range]').all()
    const before = await image()
    for (const [i, slider] of sliders.entries()) {
      const initial = await slider.inputValue()
      const ends = await slider.evaluate(el => [el.min, el.max])
      for (const [j, end] of ends.entries()) {
        if (initial === end) continue
        await slider.press(j ? 'End' : 'Home')
        assert.equal(await slider.inputValue(), end)
        assert.ok(!before.equals(await image()), id + ' slider ' + (i + 1) + ' at ' + end + ' must affect the paused frame')
      }
      await slider.fill(initial)
    }
  }
  const name = switches.get(id) ?? counters.get(id)
  if (!name) return
  const toggle = page.getByRole('switch', { name, exact: true })
  const sample = counters.has(id) ? () => page.locator('#stats').innerText() : image
  const before = await sample()
  await toggle.click()
  await page.evaluate(() => new Promise(requestAnimationFrame))
  assert.notDeepEqual(await sample(), before, id + ' must respond to ' + name)
  await toggle.click()
}

/** Live metrics and tools must stay inside the frame and out of the way of the drawing. */
export async function checkPreviewSize(page, id) {
  const errors = await page.locator('#stage').evaluate(stage => {
    const bounds = stage.getBoundingClientRect()
    const viewport = stage.querySelector('#viewport').getBoundingClientRect()
    const problems = []
    for (const item of stage.querySelectorAll('#stats span, .camera-tools button:not([hidden])')) {
      const box = item.getBoundingClientRect()
      if (box.width && (box.left < bounds.left - 1 || box.right > bounds.right + 1 || box.bottom > bounds.bottom + 1)) {
        problems.push(item.innerText || item.title)
      }
    }
    const stats = stage.querySelector('#stats')
    if (stats.childElementCount && stage.dataset.scene !== 'materials/modifiers'
      && stats.getBoundingClientRect().top + 1 < viewport.bottom) problems.push('Overlapping metrics')
    return problems
  })
  assert.deepEqual(errors, [], id + ' preview on a phone')
  if (compactEffects.has(id)) await checkPausedControls(page, id)
}

/** Wheel input scrolls the page unless the user has expanded the voxel camera. */
export async function checkVoxelScroll(page) {
  const frame = page.locator('#viewport canvas')
  await frame.evaluate(el => window.scrollBy(0, el.getBoundingClientRect().top - 65))
  const before = await canvasPixels(frame)
  const top = await page.evaluate(() => scrollY)
  await frame.hover()
  await page.mouse.wheel(0, 96)
  await page.waitForFunction(y => scrollY > y, top)
  assert.ok(await canvasPixels(frame) === before, 'An inline preview must not zoom while scrolling')
  const position = await page.evaluate(() => scrollY)
  await page.locator('#expand').click()
  await page.waitForSelector('#stage.expanded')
  await frame.hover()
  const expanded = await canvasPixels(frame)
  await page.mouse.wheel(0, -180)
  await page.waitForFunction(previous => document.querySelector('#viewport canvas').toDataURL() !== previous, expanded)
  await page.keyboard.press('Escape')
  await page.waitForSelector('#stage:not(.expanded)')
  assert.equal(await page.evaluate(() => scrollY), position, 'Restore the page position after expanding')
  await page.locator('#home').click()
  assert.equal(await canvasPixels(frame) === before, true, 'Restore the original view after resizing and zooming')
}
