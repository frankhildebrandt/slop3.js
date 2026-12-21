import assert from 'node:assert/strict'

/** A deep link must land on the same chapter before and after the first device starts. */
export async function checkSceneLinks(browser, url) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } })
  await page.goto(url + '#scene-moonwalk')
  async function current(id) {
    const track = page.locator('#scene-' + id)
    await track.locator('canvas[data-ready]').waitFor()
    assert.ok(Math.abs((await track.boundingBox()).y) < 1, 'Jump to ' + id)
    return track
  }
  const scene = await current('moonwalk')
  await scene.getByRole('link', { name: 'Next scene' }).click()
  await (await current('headland')).getByRole('link', { name: 'Previous scene' }).click()
  await current('moonwalk')
  const slider = scene.getByRole('slider')
  const original = await slider.boundingBox()
  await slider.press('End')
  assert.deepEqual(await slider.boundingBox(), original, 'Manual input must not move the thumb track')
  await scene.getByRole('button', { name: 'Pause all scenes' }).click()
  await scene.getByRole('button', { name: 'Reset control' }).click()
  assert.equal(await slider.inputValue(), await slider.getAttribute('value'))
  await page.setViewportSize({ width: 820, height: 390 })
  assert.equal(await scene.locator('figure').evaluate(el => getComputedStyle(el).position), 'relative')
  await current('moonwalk')
  await page.setViewportSize({ width: 390, height: 844 })
  const windfish = page.locator('#scene-windfish')
  const fraction = .35
  await windfish.evaluate((track, progress) => scrollBy(0, track.getBoundingClientRect().top
    + progress * (track.offsetHeight - innerHeight)), fraction)
  await windfish.locator('canvas[data-ready]').waitFor()
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await current('windfish')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 1180, height: 720 })
  await page.waitForFunction(progress => {
    const { top, height } = document.getElementById('scene-windfish').getBoundingClientRect()
    return height > innerHeight && Math.abs(top + progress * (height - innerHeight)) < 1
  }, fraction)

  await windfish.getByRole('slider').press('End')
  await windfish.getByRole('button', { name: 'Pause all scenes' }).click()
  const top = (await windfish.boundingBox()).y
  await windfish.locator('.modules a').first().click()
  await page.waitForSelector('#viewport[data-ready]')
  await page.goBack()
  await windfish.locator('canvas[data-ready]').waitFor()
  assert.ok(Math.abs((await windfish.boundingBox()).y - top) <= 1, 'Return to the same part of the chapter')
  assert.equal(await windfish.getByRole('slider').inputValue(), '100')
  assert.ok(await windfish.getByRole('button', { name: 'Play all scenes' }).isVisible())
  await page.close()
}

/** Read each reduced-motion frame before the browser clears its drawing buffer. */
function sampleFrames() {
  const images = window.firstFrames = {}
  const total = document.querySelectorAll('[data-track]').length
  const sample = document.createElement('canvas')
  sample.width = 128
  sample.height = 72
  const ctx = sample.getContext('2d', { willReadFrequently: true })
  const observer = new MutationObserver(changes => {
    for (const { target } of changes) {
      const name = target.dataset.landscape
      if (!name || images[name] || !target.hasAttribute('data-ready')) continue
      ctx.drawImage(target, 0, 0, sample.width, sample.height)
      const pixels = ctx.getImageData(0, 0, sample.width, sample.height).data
      images[name] = Array.from(pixels.filter((_, i) => i % 4 !== 3))
      if (Object.keys(images).length === total) observer.disconnect()
    }
  })
  observer.observe(document, { subtree: true, attributes: true, attributeFilter: ['data-ready'] })
}

/** Capture a moving camera away from its start pose, then compare it after a device loss and retry. */
export async function pauseRace(page) {
  const race = page.locator('[data-chapter="rush"]')
  const canvas = race.locator('canvas[data-ready][data-backend="webgpu"]')
  await race.scrollIntoViewIfNeeded()
  await canvas.waitFor()
  const start = await page.evaluate(() => {
    window.captureScene = 'rush'
    return window.drawCounts.rush
  })
  await race.getByRole('button', { name: 'Play all scenes' }).click()
  await page.waitForFunction(n => window.drawCounts.rush > n + 3, start)
  await race.getByRole('button', { name: 'Pause all scenes' }).click()
  await page.evaluate(() => {
    window.pausedRace = window.frame
    delete window.frame
  })
  return async () => {
    await page.getByRole('button', { name: 'Performance', exact: true }).click()
    await page.waitForSelector('[data-renderer="webgpu"]')
    await race.scrollIntoViewIfNeeded()
    await canvas.waitFor()
    assert.ok(await page.evaluate(() => {
      const same = window.frame?.length > 1000 && window.pausedRace === window.frame
      delete window.captureScene
      delete window.pausedRace
      delete window.frame
      return same
    }), 'Restore the paused race after device loss')
  }
}

export async function checkLandscapes(page, api = 'webgpu', reference) {
  await page.evaluate(sampleFrames)
  const count = name => page.evaluate(id => window.drawCounts[id] ?? 0, name)
  const chapter = id => page.locator('[data-chapter="' + id + '"]')
  const frames = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  const move = (id, fraction) => page.evaluate(({ id, fraction }) => {
    const track = document.querySelector('[data-track="' + id + '"]')
    const { top, height } = track.getBoundingClientRect()
    const span = height - track.querySelector('figure').offsetHeight
    scrollBy(0, top + (span > 1 ? fraction * span : (height - innerHeight) * .5))
  }, { id, fraction })
  assert.equal(await count('forge'), 0, 'Offscreen scenes must start lazily')
  const names = await page.locator('[data-track]').evaluateAll(items => items.map(item => item.dataset.track))
  assert.equal(names.length, 81)
  assert.equal(await page.locator('[data-chapter]').evaluateAll(items => items.every(
    item => getComputedStyle(item).position !== 'sticky')), true, 'Reduced motion must skip sticky scrolling')
  const style = await page.addStyleTag({ content: '[data-chapter] figcaption { opacity: 0 }' })
  for (const name of names) {
    await move(name, .5)
    const area = chapter(name)
    await area.locator('canvas[data-ready]').waitFor()
    await frames()
    const number = await count(name)
    const canvas = area.locator('canvas')
    assert.ok(await canvas.evaluate((el, api) => !!el.getContext(api), api), name + ' must use ' + api)
    assert.equal(await canvas.getAttribute('data-backend'), api, name)
    assert.equal(await area.locator('[data-scene-api]').textContent(), api === 'webgl2' ? 'WebGL 2' : 'WebGPU')
    const first = await canvas.screenshot()
    await frames()
    assert.equal(await count(name), number, 'Unexpected motion for ' + name)
    const dial = area.getByRole('slider')
    await dial.press(Number(await dial.inputValue()) > 50 ? 'Home' : 'End')
    await frames()
    assert.ok(!first.equals(await canvas.screenshot()), 'No response to input in ' + name)
    assert.deepEqual(await page.evaluate(() => window.gpuErrors), [])
  }
  const images = await page.evaluate(() => window.firstFrames)
  for (const name of names) {
    const pixels = images[name]
    assert.ok(pixels?.length && pixels.some(channel => channel > 16), 'Empty frame for ' + name)
    if (!reference) continue
    const expected = reference[name]
    const error = pixels.reduce((sum, channel, i) => sum + Math.abs(channel - expected[i]), 0) / pixels.length
    assert.ok(error < 1, name + ' mean RGB error between rendering modes: ' + error)
  }
  await style.evaluate(element => element.remove())
  assert.equal(await chapter(names[0]).locator('canvas[data-ready]').count(), 0, 'Offscreen target should be released')
  assert.equal(await chapter(names[0]).locator('[data-scene-api]').textContent(), 'Still', 'Release distant scenes')
  await move(names[0], .5)
  await chapter(names[0]).locator('canvas[data-ready]').waitFor()
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 1120, height: 760 })
  const spans = await page.locator('[data-track]').evaluateAll(items => items.map(item =>
    item.offsetHeight - item.querySelector('figure').offsetHeight))
  assert.ok(spans[0] > 0 && spans.every(span => span === spans[0]), 'Every scene gets the same scroll distance')
  for (const name of names) {
    const scene = chapter(name)
    const slider = scene.getByRole('slider')
    const resume = scene.getByRole('button', { name: 'Follow scrolling again' })
    const turn = value => page.waitForFunction(([id, v]) => Number(document.getElementById('control-' + id).value) === v, [name, value])
    await move(name, 0)
    await slider.press('Home')
    await resume.click()
    await turn(0)
    await move(name, .5)
    await turn(50)
    await move(name, 1)
    await turn(100)
    await slider.press('ArrowLeft')
    await move(name, .02)
    await frames()
    assert.equal(await slider.inputValue(), '99', 'Manual changes take priority over scrolling')
    await resume.click()
    await turn(2)
  }
  await move('ocean', .5)
  await chapter('ocean').locator('canvas[data-ready]').waitFor()
  const frozen = await count('meadow')
  const active = await count('ocean')
  await page.waitForFunction(n => window.drawCounts.ocean > n + 4, active)
  assert.equal(await count('meadow'), frozen)
  await page.setViewportSize({ width: 320, height: 700 })
  await page.locator('nav a[href="#scene-caldera"]').click()
  await chapter('caldera').locator('canvas[data-ready]').waitFor()
  assert.ok(Math.abs((await chapter('caldera').boundingBox()).y) < 1)
  const controls = await chapter('caldera').locator('.tune').boundingBox()
  assert.ok(controls.y + controls.height <= 700)
  await chapter('caldera').getByRole('link', { name: 'Back to all scenes' }).click()
  await page.locator('nav a[href="#scene-velocity"]').click()
  await chapter('velocity').locator('canvas[data-ready]').waitFor()
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)
  await page.setViewportSize({ width: 375, height: 800 })
  await move('ruins', .4)
  await frames()
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 375)
  await chapter('ruins').getByRole('button', { name: 'Pause all scenes' }).click()
  await frames()
  const paused = await count('ruins')
  await move('ruins', .85)
  await frames()
  assert.equal(await count('ruins'), paused)
  console.log('Verified', names.length, 'scenes with', api, 'including reduced motion, scroll, controls and offscreen suspension.')
  return images
}
