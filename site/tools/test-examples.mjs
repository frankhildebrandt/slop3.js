import assert from 'node:assert/strict'
import catalog from '../../agents.json' with { type: 'json' }

async function checkControl(page, id) {
  const image = () => page.locator('#viewport').screenshot()
  const before = await image()
  const slider = page.locator('#controls input[type=range]').first()
  const value = await slider.inputValue()
  await slider.press(Number(value) > 50 ? 'Home' : 'End')
  const after = await image()
  assert.ok(!before.equals(after), id + ' must change the rendered pixels')
  await page.locator('#expand').click()
  await page.waitForSelector('#stage.expanded')
  await page.keyboard.press('Escape')
  await page.waitForSelector('#stage.expanded', { state: 'detached' })
  await page.locator('#reset').click()
  await page.locator('#viewport').scrollIntoViewIfNeeded()
  await page.waitForSelector('#viewport[data-ready]')
  assert.equal(await slider.inputValue(), value)
}

export async function checkExamples(browser, url, observeDevice) {
  const page = await browser.newPage({ reducedMotion: 'reduce' })
  page.setDefaultTimeout(12000)
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('response', r => { if (r.status() >= 400) errors.push(r.url()) })
  await page.addInitScript(observeDevice)
  await page.goto(url)
  const effects = await page.locator('[data-chapter] .modules a').evaluateAll(links =>
    links.map(link => link.pathname.split('/snippets/')[1].slice(0, -1)))
  assert.equal(new Set(effects).size, 120)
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
    if (effects.includes(id) || id === 'voxel/surfaces') await checkControl(page, id)
    await page.setViewportSize({ width: 320, height: 740 })
    await page.waitForFunction(() => document.getElementById('viewport').clientWidth < 320)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320, id + ' overflows a phone')
    assert.deepEqual(await page.evaluate(() => window.gpuErrors), [], id)
    assert.deepEqual(errors, [], id)
  }
  for (const id of ['lens-frost', 'temporal-resolve']) {
    await page.goto(url + 'snippets/webgl/' + id + '/')
    await page.waitForSelector('#viewport[data-ready]')
    await page.evaluate(() => {
      const gl = document.querySelector('#viewport canvas').getContext('webgl2')
      const extension = gl.getExtension('WEBGL_lose_context')
      window.restoreGL = () => extension.restoreContext()
      extension.loseContext()
    })
    await page.waitForSelector('#viewport[data-ready]', { state: 'detached' })
    await page.evaluate(() => window.restoreGL())
    await page.waitForSelector('#viewport[data-ready]')
    await checkControl(page, 'restored ' + id)
  }
  await page.goto(url + 'snippets/webgpu/aurora/')
  await page.waitForSelector('#viewport[data-ready]')
  await page.evaluate(() => window.activeDevice.destroy())
  await page.waitForSelector('#viewport[data-failed]')
  await page.addInitScript(() => Object.defineProperty(navigator, 'gpu', { value: undefined }))
  await page.reload()
  await page.waitForSelector('#viewport[data-failed]')
  await page.waitForFunction(() => document.querySelector('.still').naturalWidth > 0)
  assert.ok(await page.locator('.still').isVisible())
  assert.equal(await page.locator('.settings').isVisible(), false)
  for (const recipe of catalog.modules) {
    const id = recipe.import.slice('slop3.js/'.length)
    if (recipe.requires.includes('WebGPU device') || !effects.includes(id)) continue
    console.log('Testing without WebGPU', id)
    await page.goto(url + 'snippets/' + id + '/')
    await page.waitForSelector('#viewport[data-ready]')
    await checkControl(page, id)
  }
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function (api, ...args) {
      return api === 'webgl2' ? null : get.call(this, api, ...args)
    }
  })
  await page.goto(url + 'snippets/webgl/lens-frost/')
  await page.waitForSelector('#viewport[data-failed]')
  await page.waitForFunction(() => document.querySelector('.still').naturalWidth > 0)
  assert.ok(await page.locator('.still').isVisible())
  assert.equal(await page.locator('.settings').isVisible(), false)
  assert.deepEqual(errors, [])
  await page.close()
  console.log('Verified ' + catalog.modules.length + ' embedded examples, their source, controls and GPU fallback.')
}
