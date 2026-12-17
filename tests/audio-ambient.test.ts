import { expect, test } from 'vitest'
import { AmbientLoop } from '../src/audio/ambient.js'

test('stopping an ambient layer before the buffer arrives prevents late playback', async () => {
  let load!: (buffer: AudioBuffer) => void
  const loaded = new Promise<AudioBuffer>(resolve => { load = resolve })
  let starts = 0
  const context = { state: 'running', createBufferSource() { starts++; throw Error() } }
  const layer = new AmbientLoop(context as unknown as AudioContext, {} as AudioNode, () => loaded)
  layer.mix(.6, 2500)
  layer.stop()
  load({ duration: .5 } as AudioBuffer)
  await loaded
  expect(starts).toBe(0)
})
