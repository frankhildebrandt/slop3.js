import assert from 'node:assert/strict'
import { checkPausedControls, checkPreviewSize, checkVoxelScroll } from './test-preview.mjs'
import { dragCamera, observeAudio, playClip } from './test-input.mjs'
import catalog from '../../agents.json' with { type: 'json' }

const threeGl = ['three/shader-feature', 'three/screen-pass', 'three/temporal-value']
const studies = ['geometry/drape', 'three/canvas-sprite', 'three/sculpt-batch', 'three/surface-paint',
  'post/webgpu-atmosphere', 'post/hdr-repair', 'voxel/surfaces', 'three/detail-textures', 'three/morph-targets']

async function checkControl(page, id) {
  const image = () => page.locator('#viewport').screenshot()
  const before = await image()
  const slider = page.locator('#controls input[type=range]').first()
  const value = await slider.inputValue()
  const middle = await slider.evaluate(el => (Number(el.min) + Number(el.max)) / 2)
  await slider.press(Number(value) > middle ? 'Home' : 'End')
  const after = await image()
  assert.ok(!before.equals(after), id + ' must change the rendered pixels')
  if (id === 'webgl/cavity-paint' || id === 'webgl/color-remap') {
    await page.getByRole('slider', { name: 'Camera' }).press('End')
    assert.ok(!after.equals(await image()), id + ' must respond to camera travel')
  }
  await page.locator('#expand').click()
  await page.waitForSelector('#stage.expanded')
  await page.keyboard.press('Escape')
  await page.waitForSelector('#stage.expanded', { state: 'detached' })
  await page.locator('#reset').click()
  await page.locator('#viewport').scrollIntoViewIfNeeded()
  await page.waitForSelector('#viewport[data-ready]')
  assert.equal(await slider.inputValue(), value)
}

/** Change a field and lose the context in the same tick, before the requested frame runs. */
async function restore(page) {
  const before = await page.evaluate(() => {
    const field = document.querySelector('#controls input')
    if (field.type === 'checkbox') field.click()
    else {
      field.value = field.max
      field.dispatchEvent(new Event('input', { bubbles: true }))
    }
    const gl = document.querySelector('#viewport canvas').getContext('webgl2')
    const extension = gl.getExtension('WEBGL_lose_context')
    window.restoreGL = () => extension.restoreContext()
    extension.loseContext()
    return [field.value, field.checked]
  })
  await page.locator('#viewport canvas[aria-busy="true"]').waitFor({ state: 'attached' })
  await page.evaluate(() => window.restoreGL())
  await page.waitForSelector('#viewport[data-ready] canvas[data-backend="webgl2"]')
  assert.deepEqual(await page.locator('#controls input').first().evaluate(el => [el.value, el.checked]), before)
}

/** Exercise both the scene and Three.js render targets without optional WebGL extensions. */
async function checkLimitedWebGL(page, url) {
  await page.addInitScript(() => {
    const gl = WebGL2RenderingContext.prototype
    const get = gl.getExtension
    gl.getExtension = function (name) {
      return /^(EXT_color_buffer|WEBGL_multi_draw)/i.test(name) ? null : get.call(this, name)
    }
  })
  for (const id of ['three/batches', 'three/sky-probe', 'three/fullscreen-passes', 'three/directional-shadows',
    'voxel/sections', 'webgpu/screen-light', 'webgpu/auto-exposure', 'webgpu/heat-haze']) {
    await page.goto(url + 'snippets/' + id + '/')
    const canvas = page.locator('#viewport[data-ready] canvas[data-backend="webgl2"]')
    await canvas.waitFor()
    const before = await canvas.screenshot()
    const input = page.locator('#controls input').first()
    if (await input.getAttribute('type') === 'range') await input.press(Number(await input.inputValue()) > 30 ? 'Home' : 'End')
    else await input.click()
    assert.ok(!before.equals(await canvas.screenshot()), id + ' should respond without float targets or multi-draw')
    assert.equal(await canvas.evaluate(el => el.getContext('webgl2').getError()), 0, id)
  }
}

export async function checkExamples(browser, url, observeDevice) {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  page.setDefaultTimeout(12000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
  await page.addInitScript(observeDevice)
  await page.addInitScript(observeAudio)
  const canvas = page.locator('#viewport canvas')
  await page.goto(url)
  const effects = await page.locator('[data-chapter] .modules a').evaluateAll(links =>
    links.map(link => link.pathname.split('/snippets/')[1].slice(0, -1)))
  assert.equal(new Set(effects).size, 272)
  for (const recipe of catalog.modules) {
    const id = recipe.import.slice('slop3.js/'.length)
    console.log('Testing', id)
    await page.setViewportSize({ width: 1360, height: 990 })
    await page.goto(url + 'snippets/' + id + '/')
    await page.waitForSelector('#viewport[data-ready],#viewport[data-failed]')
    assert.equal(await page.locator('#message').textContent(), '', id)
    assert.equal(await page.locator('#stage').getAttribute('data-scene'), id)
    assert.ok((await page.locator('[data-source] code').textContent()).includes("from '" + recipe.import + "'"))
    assert.equal(await page.getByText('Open live demo', { exact: true }).count(), 0)
    if (recipe.requires.includes('WebGPU device') || effects.includes(id) && recipe.requires.includes('WebGL 2 context')) {
      assert.equal(await canvas.getAttribute('data-backend'), 'webgpu', id)
      assert.ok(await canvas.evaluate(el => !!el.getContext('webgpu')), id)
    }
    if (id === 'input/canvas') await dragCamera(page, canvas)
    if (id.startsWith('audio/')) await playClip(page)
    if (recipe.requires.includes('WebGL 2 context') && !effects.includes(id)) {
      assert.equal(await canvas.getAttribute('data-backend'), 'webgl2', id)
      assert.equal(await canvas.evaluate(el => el.getContext('webgl2').getError()), 0, id)
    }
    await checkPausedControls(page, id)
    if (effects.includes(id) || threeGl.includes(id) || studies.includes(id)) await checkControl(page, id)
    await page.setViewportSize({ width: 320, height: 740 })
    await page.waitForFunction(() => document.getElementById('viewport').clientWidth < 320)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320, id + ' overflows a phone')
    await checkPreviewSize(page, id)
    assert.deepEqual(await page.evaluate(() => window.gpuErrors), [], id)
    assert.deepEqual(errors, [], id)
  }
  await page.setViewportSize({ width: 320, height: 640 })
  for (const path of ['snippets/voxel/surfaces/', 'demos/#voxel/surfaces']) {
    await page.goto(url + path)
    await page.waitForSelector('#viewport[data-ready]')
    await checkVoxelScroll(page)
  }
  await page.setViewportSize({ width: 1360, height: 990 })
  for (const id of ['webgl/program', 'webgl/multisample', 'webgl/batches', 'voxel/webgl-sections', ...threeGl]) {
    await page.goto(url + 'snippets/' + id + '/')
    await page.waitForSelector('#viewport[data-ready]')
    await restore(page)
    await page.locator('#reset').click()
    await page.waitForSelector('#viewport[data-ready]')
  }
  for (const id of ['webgpu/aurora', 'webgl/temporal-resolve', 'webgl/volumetric-clouds', 'webgl/light-volume']) {
    await page.goto(url + 'snippets/' + id + '/')
    await page.waitForSelector('#viewport[data-ready]')
    const dial = page.getByRole('slider').first()
    await dial.press('End')
    await page.evaluate(() => window.activeDevice.destroy())
    await page.waitForSelector('#viewport[data-ready] canvas[data-backend="webgl2"]')
    assert.equal(await dial.inputValue(), '100')
    assert.equal(await page.locator('[data-renderer] [role=status]').innerText(), 'WebGL 2 · Auto')
    await restore(page)
    assert.equal(await dial.inputValue(), '100')
  }
  await page.addInitScript(() => Object.defineProperty(navigator, 'gpu', { value: undefined }))
  for (const recipe of catalog.modules) {
    const id = recipe.import.slice('slop3.js/'.length)
    if (!recipe.requires.includes('WebGPU device') && !effects.includes(id)) continue
    console.log('Testing without WebGPU', id)
    await page.goto(url + 'snippets/' + id + '/')
    await page.waitForSelector('#viewport[data-ready], #viewport[data-failed]')
    assert.equal(await page.locator('#message').textContent(), '', id)
    if (recipe.requires.includes('WebGPU device') || recipe.requires.includes('WebGL 2 context')) {
      assert.ok(await page.locator('#viewport canvas').evaluate(canvas => !!canvas.getContext('webgl2')), id)
    }
    if (['three/native-pass', 'webgl/lens-frost', 'webgl/temporal-resolve'].includes(id)) {
      await restore(page)
      await page.locator('#reset').click()
      await page.waitForSelector('#viewport[data-ready]')
    }
    if (effects.includes(id)) await checkControl(page, id)
  }
  await checkLimitedWebGL(page, url)
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (api, ...args) {
      return api === 'webgl2' ? null : get.call(this, api, ...args)
    }
  })
  for (const id of ['webgpu/aurora', 'webgl/lens-frost']) {
    await page.goto(url + 'snippets/' + id + '/')
    await page.waitForSelector('#viewport[data-failed]')
    await page.waitForFunction(() => document.querySelector('.still').naturalWidth > 0)
    assert.ok(await page.locator('.still').isVisible())
    assert.equal(await page.locator('.settings').isVisible(), false)
  }
  assert.deepEqual(errors, [])
  await page.close()
  console.log('Verified ' + catalog.modules.length + ' embedded examples, their source, controls and GPU fallback.')
}
