import assert from 'node:assert/strict'
import { checkEffects } from '../../tools/check-effects.mjs'
import { checkOptics } from '../../tools/check-optics.mjs'
import { checkSwell } from '../../tools/check-swell.mjs'
import { checkExamples } from './test-examples.mjs'
import { checkLandscapes } from './test-landscapes.mjs'
import { withBrowser } from './browser.mjs'

/** Observe actual WebGPU submissions and simulate a lost device without replacing the renderer. */
function observeDevice() {
  const device = GPUAdapter.prototype.requestDevice
  const texture = GPUCanvasContext.prototype.getCurrentTexture
  window.drawCounts = {}
  window.gpuErrors = []
  GPUAdapter.prototype.requestDevice = async function (...args) {
    const gpu = await device.apply(this, args)
    window.activeDevice = gpu
    window.adapterInfo = [this.info.vendor, this.info.architecture, this.info.isFallbackAdapter]
    gpu.addEventListener('uncapturederror', e => window.gpuErrors.push(e.error.message))
    return gpu
  }
  GPUCanvasContext.prototype.getCurrentTexture = function () {
    const id = this.canvas.dataset.model ?? this.canvas.dataset.landscape
    if (id) window.drawCounts[id] = (window.drawCounts[id] ?? 0) + 1
    return texture.call(this)
  }
}

async function checkPosters(page) {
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
  const still = await counter()
  const solid = await frame()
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
  await page.waitForFunction(n => window.drawCounts.cube > n + 5, start)
  await page.getByRole('button', { name: 'Pause animation' }).click()
  const paused = await frame()
  assert.ok(!paused.equals(blueprint))
  assert.ok(paused.equals(await frame()))
  await checkLandscapes(page)
  await page.evaluate(() => window.activeDevice.destroy())
  await page.waitForSelector('[data-ready]', { state: 'detached' })
  await checkPosters(page)
  assert.equal(await page.locator('[data-chapter] .tune:visible').count(), 0)
  assert.deepEqual(await page.evaluate(() => window.gpuErrors), [])
}

await withBrowser('preview', async (browser, url) => {
  const errors = []
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1360, height: 1200 } })
  page.setDefaultTimeout(10000)
  page.on('pageerror', error => errors.push(error.message))
  page.on('response', response => { if (!response.ok() && response.status() >= 400) errors.push(response.url()) })
  await checkAnimation(page, url)
  await checkSwell(page)
  await checkOptics(page)
  await checkEffects(page)
  await page.setViewportSize({ width: 320, height: 760 })
  await page.addInitScript(() => Object.defineProperty(navigator, 'gpu', { value: undefined }))
  await page.reload()
  await checkPosters(page)
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)
  assert.equal(await page.locator('[data-chapter] .tune:visible').count(), 0)
  await checkExamples(browser, url, observeDevice)
  assert.deepEqual(errors, [])
  console.log('Verified the animated views, keyboard, drag, pause, reduced motion, device loss and mobile posters.')
})
