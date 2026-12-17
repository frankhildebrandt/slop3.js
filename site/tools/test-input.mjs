import assert from 'node:assert/strict'

/** Count actual starts. Keep Chromium muted and let Web Audio perform decoding and scheduling. */
export function observeAudio() {
  window.voices = 0
  for (const [object, method] of [[AudioBufferSourceNode, 'start'], [OscillatorNode, 'start'], [HTMLMediaElement, 'play']]) {
    const original = object.prototype[method]
    object.prototype[method] = function (...args) {
      window.voices++
      return original.apply(this, args)
    }
  }
}

export async function playClip(page) {
  assert.equal(await page.evaluate(() => window.voices), 0, 'No sound before user activation')
  const listen = page.getByRole('button', { name: 'Listen', exact: true })
  await listen.click()
  await page.waitForFunction(() => window.voices > 0)
  await page.getByRole('button', { name: 'Stop', exact: true }).click()
  await listen.waitFor()
}

/** Wait for the requested frame before comparing the backing store across scroll changes. */
export function canvasPixels(canvas) {
  return canvas.evaluate(async el => {
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
    return el.toDataURL()
  })
}

export async function dragCamera(page, canvas) {
  await canvas.scrollIntoViewIfNeeded()
  const area = await canvas.boundingBox()
  const before = await canvasPixels(canvas)
  await page.mouse.move(area.x + area.width / 2, area.y + area.height / 2)
  await page.mouse.down()
  await page.mouse.move(area.x + area.width / 3, area.y + area.height * .6, { steps: 4 })
  await page.mouse.up()
  assert.ok(before !== await canvasPixels(canvas), 'Camera drag should move the marker')
  await page.keyboard.press('Home')
  assert.ok(before === await canvasPixels(canvas), 'Home restores the camera origin')
}

/** A vertical pan scrolls the page over both native sliders and draggable canvases. */
export async function checkTouchScroll(browser, url) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })
  const client = await page.context().newCDPSession(page)
  async function swipe(input, vertical) {
    const box = await input.boundingBox()
    const before = await page.evaluate(() => scrollY)
    for (let i = 0; i <= 8; i++) {
      const x = box.x + box.width * (.25 + (vertical ? 0 : .065 * i))
      const y = box.y + box.height * .5 - (vertical ? 14 * i : 0)
      await client.send('Input.dispatchTouchEvent', {
        type: i ? 'touchMove' : 'touchStart', touchPoints: [{ x, y }],
      })
    }
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    if (vertical) await page.waitForFunction(top => scrollY > top, before)
  }
  await page.goto(url + '#scene-moonwalk')
  const scene = page.locator('#scene-moonwalk')
  await scene.locator('canvas[data-ready]').waitFor()
  await swipe(scene.getByRole('slider'), true)
  assert.ok(await scene.locator('[data-follow]').isDisabled(), 'A pan should leave scroll control active')

  const canvas = page.locator('#viewport > canvas')
  const align = () => canvas.evaluate(el => scrollBy(0, el.getBoundingClientRect().top - 100))
  for (const id of ['input/canvas', 'input/pointer-lock', 'materials/modifiers', 'voxel/surfaces']) {
    await page.goto(url + 'snippets/' + id + '/')
    await page.waitForSelector('#viewport[data-ready]')
    await align()
    const before = await canvasPixels(canvas)
    await swipe(canvas, true)
    assert.ok(before === await canvasPixels(canvas), id + ' moved during a vertical pan')
    await align()
    await swipe(canvas, false)
    assert.ok(before !== await canvasPixels(canvas), id + ' ignored a horizontal drag')
  }

  const field = page.locator('#controls input[type=range]').first()
  await field.evaluate(el => scrollBy(0, el.getBoundingClientRect().top - 360))
  const initial = await field.inputValue()
  await swipe(field, true)
  assert.equal(await field.inputValue(), initial, 'A vertical pan must leave a slider alone')
  await field.evaluate(el => scrollBy(0, el.getBoundingClientRect().top - 360))
  await swipe(field, false)
  assert.notEqual(await field.inputValue(), initial, 'A horizontal drag must change the value')
  await page.close()
}
