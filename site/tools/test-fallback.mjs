import assert from 'node:assert/strict'

/** A WebGL-only browser should still draw the hero using the same controls. */
export async function checkFallback(browser, url, observeDevice, checkLandscapes) {
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1360, height: 920 } })
  page.setDefaultTimeout(7000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.addInitScript(observeDevice)
  await page.addInitScript(() => Object.defineProperty(navigator, 'gpu', { value: undefined }))
  await page.goto(url)
  for (const target of ['[data-backdrop]', '[data-model="cube"]']) {
    const canvas = page.locator(target + '[data-ready]')
    await canvas.waitFor()
    assert.ok(await canvas.evaluate(el => !!el.getContext('webgl2')), target)
  }
  assert.equal(await page.locator('[data-renderer] [role=status]').innerText(), 'WebGL 2 · Auto')
  await checkLandscapes(page, 'webgl2')
  const ocean = page.locator('[data-track="ocean"]')
  await ocean.scrollIntoViewIfNeeded()
  const canvas = ocean.locator('canvas[data-ready]')
  await canvas.waitFor()
  assert.ok(await canvas.evaluate(el => !!el.getContext('webgl2')))
  await ocean.getByRole('slider').press('End')
  assert.equal(await ocean.getByRole('slider').inputValue(), '100')
  assert.deepEqual(errors, [])
  await page.close()
}

export async function checkRetry(browser, url) {
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1220, height: 900 } })
  page.setDefaultTimeout(9000)
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('No persistence') } })
    const gpu = navigator.gpu
    const adapter = gpu.requestAdapter.bind(gpu)
    let retry = 0
    gpu.requestAdapter = options => {
      if (retry++ === 0) return Promise.reject(new Error('No adapter'))
      return adapter(options)
    }
  })
  await page.goto(url)
  const ready = api => page.locator('[data-model="cube"][data-ready][data-backend="' + api + '"]').waitFor()
  const select = name => page.getByRole('button', { name, exact: true }).click()
  await ready('webgl2')
  assert.equal(await page.locator('[data-renderer] [role=status]').innerText(), 'WebGL 2 · Auto')
  await select('Performance')
  await ready('webgpu')
  await select('Fallback')
  await ready('webgl2')
  assert.equal(await page.locator('[data-renderer] [role=status]').innerText(), 'WebGL 2')
  await page.close()
}

export async function checkMode(browser, url) {
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1360, height: 920 } })
  page.setDefaultTimeout(9000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.addInitScript(() => {
    window.attempts = 0
    const request = navigator.gpu.requestAdapter.bind(navigator.gpu)
    navigator.gpu.requestAdapter = (...args) => { window.attempts++; return request(...args) }
  })
  const ready = backend => page.locator('[data-model="cube"][data-ready][data-backend="' + backend + '"]').waitFor()
  const choose = name => page.getByRole('button', { name, exact: true }).click()
  await page.goto(url)
  await ready('webgpu')
  const cube = page.locator('[data-model="cube"]')
  await cube.press('ArrowLeft')
  await choose('Fallback')
  await ready('webgl2')
  const { x, y, width, height } = await cube.boundingBox()
  const center = () => page.screenshot({ clip: { x: x + 100, y: y + 100, width: width - 200, height: height - 200 } })
  const rotated = await center()
  await page.getByRole('button', { name: 'Reset view' }).click()
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  assert.ok(!rotated.equals(await center()), 'Preserve the cube rotation when switching APIs')
  assert.equal(await page.locator('[data-renderer] [role=status]').innerText(), 'WebGL 2')
  await page.reload()
  await ready('webgl2')
  assert.equal(await page.evaluate(() => window.attempts), 0)
  await page.goto(url + 'snippets/webgpu/aurora/')
  const demo = page.locator('#viewport[data-ready] canvas')
  await demo.waitFor()
  assert.equal(await demo.getAttribute('data-backend'), 'webgl2')
  assert.equal(await page.evaluate(() => window.attempts), 0)
  const source = page.getByRole('link', { name: 'Download GLSL passes' })
  const pairs = await source.evaluate(async link => (await fetch(link.href)).json())
  assert.ok(pairs.length && pairs.every(p => p.vertex.startsWith('#version 300 es') &&
    p.fragment.startsWith('#version 300 es') && p.blocks && p.textures))
  await page.getByRole('slider').first().press('End')
  await choose('Performance')
  await page.locator('#viewport[data-ready] canvas[data-backend="webgpu"]').waitFor()
  assert.equal(await page.getByRole('slider').first().inputValue(), '100')
  assert.ok(await page.getByRole('button', { name: 'Play preview' }).isVisible())
  assert.equal(await source.count(), 0)
  await page.goto(url)
  await ready('webgpu')
  await page.goto(url + 'demos/#webgpu/aurora')
  await page.locator('#viewport[data-ready] canvas[data-backend="webgpu"]').waitFor()
  await choose('Fallback')
  await page.locator('#viewport[data-ready] canvas[data-backend="webgl2"]').waitFor()
  await page.reload()
  await page.locator('#viewport[data-ready] canvas[data-backend="webgl2"]').waitFor()
  assert.equal(await page.evaluate(() => window.attempts), 0)
  assert.deepEqual(errors, [])
  await page.close()
}
