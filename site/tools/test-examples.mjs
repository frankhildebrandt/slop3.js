import assert from 'node:assert/strict'
import catalog from '../../agents.json' with { type: 'json' }

const effects = new Set(['aurora', 'moon', 'caustics', 'flame-smoke', 'parallax', 'starfield',
  'ocean-waves', 'sky-optics', 'sun-shafts', 'volumetric-clouds'])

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
    if (effects.has(id.split('/')[1]) || id === 'voxel/surfaces') await checkControl(page, id)
    await page.setViewportSize({ width: 320, height: 740 })
    await page.waitForFunction(() => document.getElementById('viewport').clientWidth < 320)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320, id + ' overflows a phone')
    assert.deepEqual(await page.evaluate(() => window.gpuErrors), [], id)
    assert.deepEqual(errors, [], id)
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
  assert.deepEqual(errors, [])
  await page.close()
  console.log('Verified ' + catalog.modules.length + ' embedded examples, their source, controls and GPU fallback.')
}
