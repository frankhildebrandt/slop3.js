import { Travel } from 'slop3.js/animation/travel'

export function courier(speed = 80, acceleration = 36) {
  const run = new Travel(360, { speed, acceleration })
  const stops = Array.from({ length: 61 }, (_, i) => run.at(run.duration * i / 60))
  return { run, stops }
}
