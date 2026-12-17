import { AudioMixer } from 'slop3.js/audio/mixer'

export function soundBus(context: AudioContext, level: number) {
  const mixer = new AudioMixer(context, {
    volume: .8, muted: false, audioLevels: { wind: level, click: 1 },
  }, { world: ['wind'], menu: ['click'] })
  mixer.playWorld(true)
  return mixer
}
