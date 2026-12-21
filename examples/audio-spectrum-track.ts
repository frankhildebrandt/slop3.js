import { SpectrumCurve } from 'slop3.js/audio/spectrum-curve'
import { SpectrumTrack } from 'slop3.js/audio/spectrum-track'

/** Analyze mono PCM once. Index the returned arrays by video frame, including after a seek. */
export function motion(samples: Float32Array, sampleRate: number, fps = 60, release = .105) {
  const curve = new SpectrumCurve(sampleRate, { points: 48, lowestHz: 50, highestHz: 3200 })
  const track = new SpectrumTrack(fps, { release })
  const frames = Math.ceil(samples.length / sampleRate * fps)
  for (let i = 0; i < frames; i++) track.push(curve.read(samples, i / fps))
  return { bass: track.band(0, 16), treble: track.band(32, 48), hits: track.flux() }
}
