import { StepTrack } from 'slop3.js/animation/step-track'

/** Side step, close, then return. Either foot can be sampled at any playback time. */
export function shuffle(lift = 32) {
  const left = new StepTrack([-152, 24, -.18], [
    { start: 1.1, end: 1.8, to: [40, -24, .12], lift },
    { start: 2.1, end: 2.8, to: [-152, 24, -.18], lift },
  ])
  const right = new StepTrack([-40, 24, .12], [
    { start: .1, end: .8, to: [152, -24, .42], lift },
    { start: 3.1, end: 3.8, to: [-40, 24, .12], lift },
  ])
  return { left, right }
}
