import { expect, test } from 'vitest'
import { CuePlayer } from '../src/audio/cues.js'

test('a late selection cannot replace a newer track, even while paused', async () => {
  const media = Object.assign(new EventTarget(), {
    src: '', paused: true, hasAttribute() { return !!this.src },
    removeAttribute() { this.src = '' }, play: async () => {}, pause() {}, load() {},
  })
  let finish!: (url: string) => void
  const old = new Promise<string>(resolve => { finish = resolve })
  const player = new CuePlayer(media as unknown as HTMLAudioElement, group => group === 1 ? old : Promise.resolve('b'))
  player.setPaused(true)
  player.select(1, 'a')
  player.select(2, 'b')
  finish('a')
  await old
  expect(media.src).toBe('b')
  player.dispose()
  expect(media.src).toBe('')
})
