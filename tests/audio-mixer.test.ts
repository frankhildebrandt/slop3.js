import { expect, test } from 'vitest'
import { AudioMixer } from '../src/audio/mixer.js'

test('channels can feed both the world and the menu without sharing the world fade', () => {
  const param = () => ({ value: 0, setTargetAtTime(v: number) { this.value = v } })
  const connect = (to: AudioNode) => to, disconnect = () => {}
  const context = {
    createGain: () => ({ gain: param(), connect, disconnect }),
    createDynamicsCompressor: () => ({ threshold: param(), ratio: param(), attack: param(), release: param(), connect, disconnect }),
  } as unknown as AudioContext
  const settings = { volume: 1, muted: false, audioLevels: { click: .6, rain: .8 } }
  const mixer = new AudioMixer(context, settings, { world: ['rain', 'click'], menu: ['click'] })
  expect(mixer.output('rain', false)).toBeUndefined()
  mixer.playWorld(false)
  expect(mixer.output('click', false)?.gain.value).toBe(.6)
  expect(mixer.output('click', true)).not.toBe(mixer.output('click', false))
  mixer.dispose()
  expect(mixer.output('click', false)).toBeUndefined()
})
