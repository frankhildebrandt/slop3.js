import assert from 'node:assert/strict'
import { checkDetail } from '../../tools/check-detail.mjs'
import { checkEffects } from '../../tools/check-effects.mjs'
import { checkGlsl } from '../../tools/check-glsl.mjs'
import { checkOptics } from '../../tools/check-optics.mjs'
import { checkSwell } from '../../tools/check-swell.mjs'
import { checkFallback, checkMode, checkRetry } from './test-fallback.mjs'
import { checkTouchScroll } from './test-input.mjs'
import { checkExamples } from './test-examples.mjs'
import { checkLandscapes, checkSceneLinks, pauseRace } from './test-landscapes.mjs'
import { withBrowser } from './browser.mjs'

/** Count submissions from each backend and keep the real devices available for loss tests. */
function observeDevice() {
  window.drawCounts = {}
  window.devices = 0
  window.gpuErrors = []
  window.glScenes = []
  const seen = new WeakSet()
  const get = HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext = function (api, ...args) {
    if (api === 'webgl2' && this.dataset.landscape && !seen.has(this)) {
      seen.add(this)
      window.glScenes.push(this.dataset.landscape)
    }
    return get.call(this, api, ...args)
  }
  for (const method of ['drawArrays', 'drawArraysInstanced', 'drawElements']) {
    const draw = WebGL2RenderingContext.prototype[method]
    WebGL2RenderingContext.prototype[method] = function (...args) {
      const { landscape, model, backdrop } = this.canvas.dataset ?? {}
      const id = landscape ?? model ?? backdrop
      if (id) window.drawCounts[id] = (window.drawCounts[id] ?? 0) + 1
      return draw.apply(this, args)
    }
  }
  if (!navigator.gpu) return
  const device = GPUAdapter.prototype.requestDevice
  const texture = GPUCanvasContext.prototype.getCurrentTexture
  GPUAdapter.prototype.requestDevice = async function (...args) {
    const gpu = await device.apply(this, args)
    window.devices++
    window.activeDevice = gpu
    window.adapterInfo = [this.info.vendor, this.info.architecture, this.info.isFallbackAdapter]
    gpu.addEventListener('uncapturederror', e => window.gpuErrors.push(e.error.message))
    return gpu
  }
  GPUCanvasContext.prototype.getCurrentTexture = function () {
    const id = this.canvas.dataset.model ?? this.canvas.dataset.landscape ?? this.canvas.dataset.backdrop
    if (id) window.drawCounts[id] = (window.drawCounts[id] ?? 0) + 1
    if (id && id === window.captureScene) queueMicrotask(() => { window.frame = this.canvas.toDataURL() })
    return texture.call(this)
  }
}

async function checkPosters(page) {
  await page.locator('[data-backdrop][data-ready]').waitFor({ state: 'detached' })
  const poster = page.locator('.hero img[alt=""][src$="backdrop.webp"]')
  await poster.waitFor()
  assert.ok(await poster.evaluate(async image => {
    await image.decode()
    return image.naturalWidth > 1000
  }))
  assert.equal(await page.locator('.scene [data-motion]').isVisible(), false)
  for (const view of ['assembly', 'exploded', 'blueprint']) {
    await page.locator('label:has(input[value="' + view + '"])').click()
    await page.waitForFunction(name => {
      const image = document.querySelector('.scene .' + name)
      const style = getComputedStyle(image)
      return image.naturalWidth === 1440 && style.opacity === '1' && style.visibility === 'visible'
    }, view)
  }
}

/** Chapters stay interactive after device loss and a WebGL context restore. */
async function checkWebGL(page, name = 'observatory') {
  const track = page.locator('[data-track="' + name + '"]')
  await track.scrollIntoViewIfNeeded()
  const canvas = track.locator('canvas')
  await track.locator('canvas[data-ready]').waitFor()
  const lost = await canvas.evaluate(element => {
    const extension = element.getContext('webgl2').getExtension('WEBGL_lose_context')
    if (!extension) return false
    window.restoreGL = () => extension.restoreContext()
    extension.loseContext()
    return true
  })
  assert.ok(lost)
  await track.locator('canvas[aria-busy="true"]').waitFor({ state: 'attached' })
  await track.locator('canvas[data-ready]').waitFor({ state: 'detached' })
  await page.evaluate(() => window.restoreGL())
  await track.locator('canvas[data-ready]').waitFor()
  assert.ok(await track.getByRole('slider').isVisible())
}

async function checkAnimation(page, url) {
  await page.addInitScript(observeDevice)
  await page.goto(url)
  const cube = page.locator('.scene canvas')
  const counter = () => page.evaluate(() => window.drawCounts.cube)
  await page.waitForFunction(() => [...document.querySelectorAll('[data-model]')].every(el => window.drawCounts[el.dataset.model]))
  const { x, y, width, height } = await cube.boundingBox()
  const frame = async () => {
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
    return page.screenshot({ clip: { x: x + 50, y: y + 60, width: width - 100, height: height - 80 } })
  }
  const [vendor, architecture, fallback] = await page.evaluate(() => window.adapterInfo)
  console.log('WebGPU', vendor, architecture, 'fallback adapter', fallback)
  const backdrop = page.locator('.hero [data-backdrop][data-ready]')
  await backdrop.waitFor()
  assert.equal(await page.evaluate(() => window.devices), 1, 'The backdrop shares the studio device')
  const waves = () => page.evaluate(() => window.drawCounts.backdrop)
  const quiet = await waves()
  assert.ok(quiet > 0)
  const still = await counter()
  const solid = await frame()
  assert.equal(await waves(), quiet, 'Reduced motion stops the waves')
  assert.ok(await backdrop.evaluate(c => c.width <= 1600 && c.height <= 1600 &&
    getComputedStyle(c).pointerEvents === 'none' && c.closest('[aria-hidden="true"]') !== null))
  assert.equal(await counter(), still, 'Reduced motion disables autoplay')
  await page.getByText('Exploded', { exact: true }).click()
  const exploded = await frame()
  assert.ok(!exploded.equals(solid))
  await page.getByText('Blueprint', { exact: true }).click()
  const blueprint = await frame()
  assert.ok(!blueprint.equals(solid) && !blueprint.equals(exploded))
  await cube.press('ArrowLeft')
  assert.ok(!blueprint.equals(await frame()))
  await cube.press('Home')
  await page.mouse.move(x + width / 2, y + height / 2)
  await page.mouse.down()
  await page.mouse.move(x + width / 3, y + height / 3, { steps: 4 })
  await page.mouse.up()
  assert.ok(!blueprint.equals(await frame()))
  await page.getByRole('button', { name: 'Reset view' }).click()
  assert.ok(blueprint.equals(await frame()))

  await page.getByRole('button', { name: 'Play animation' }).click()
  const start = await counter()
  await page.waitForFunction(n => window.drawCounts.backdrop > n + 2, quiet)
  await page.waitForFunction(n => window.drawCounts.cube > n + 5, start)
  await page.getByRole('button', { name: 'Pause animation' }).click()
  const stopped = await waves()
  const paused = await frame()
  assert.ok(!paused.equals(blueprint))
  assert.ok(paused.equals(await frame()))
  assert.equal(await waves(), stopped, 'Pause stops the background')
  const images = await checkLandscapes(page)
  assert.equal(await page.evaluate(() => window.devices), 1, 'Share one device across all chapters')
  assert.deepEqual(await page.evaluate(() => window.glScenes), [], 'No WebGL canvases on the WebGPU path')
  assert.equal(await waves(), stopped, 'The offscreen hero stays idle')
  const verifyRace = await pauseRace(page)
  await page.evaluate(() => window.activeDevice.destroy())
  await page.waitForSelector('[data-renderer="webgl2"]')
  assert.equal(await page.locator('[data-renderer] [role=status]').innerText(), 'WebGL 2 · Auto')
  await checkWebGL(page, 'ruins')
  await cube.scrollIntoViewIfNeeded()
  await page.locator('[data-model="cube"][data-backend="webgl2"][data-ready]').waitFor()
  await page.locator('[data-backdrop][data-backend="webgl2"][data-ready]').waitFor()
  assert.equal(await page.locator('input[value="blueprint"]').isChecked(), true)
  assert.equal(await page.locator('.scene [data-motion]').getAttribute('data-motion'), 'paused')
  await checkWebGL(page)
  await verifyRace()
  assert.deepEqual(await page.evaluate(() => window.gpuErrors), [])
  return images
}

await withBrowser('preview', async (browser, url) => {
  const errors = []
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1360, height: 1200 } })
  page.setDefaultTimeout(10000)
  page.on('pageerror', error => errors.push(error.message))
  page.on('response', response => { if (!response.ok() && response.status() >= 400) errors.push(response.url()) })
  const images = await checkAnimation(page, url)
  for (const width of [320, 375, 761, 768, 1184, 1260, 1351, 1440, 1512]) {
    await page.setViewportSize({ width, height: 800 })
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
    assert.ok(await page.locator('.family').evaluateAll(items => items.length === 10 &&
      items.every(item => item.scrollWidth <= item.clientWidth)), 'Family title overflow at ' + width)
  }
  await checkSwell(page)
  await checkOptics(page)
  await checkDetail(page)
  await checkGlsl(page)
  await checkEffects(page)
  await page.setViewportSize({ width: 320, height: 760 })
  await checkFallback(browser, url, observeDevice, images)
  await checkMode(browser, url)
  await checkRetry(browser, url)
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'gpu', { value: undefined })
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (api, ...args) {
      return api === 'webgl2' ? null : get.call(this, api, ...args)
    }
  })
  await page.goto(url)
  await page.locator('[data-renderer=static]').waitFor()
  await checkPosters(page)
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)
  assert.equal(await page.locator('[data-track] .tune:visible').count(), 0)
  assert.deepEqual(new Set(await page.locator('[data-scene-api]').allTextContents()), new Set(['Still']))
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto(url + '?still#scene-tumbler')
  await page.locator('[data-renderer=static]').waitFor()
  const poster = page.locator('#scene-tumbler img')
  await poster.evaluate(image => image.decode())
  assert.equal(await poster.evaluate(image => image.naturalWidth), 640, 'Use the portrait camera on phones')
  assert.ok(Math.abs((await page.locator('#scene-tumbler').boundingBox()).y) < 1, 'Keep a deep link after fallback')
  await checkSceneLinks(browser, url)
  await checkTouchScroll(browser, url)
  await checkExamples(browser, url, observeDevice)
  assert.deepEqual(errors, [])
  console.log('Verified the animated views, keyboard, drag, pause, reduced motion, device loss and mobile posters.')
})
