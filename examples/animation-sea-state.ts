import { seaState } from 'slop3.js/animation/sea-state'

export function waveTrain(wind: number, rain: number) {
  return seaState({ east: 1, south: .2, wind, rain, storms: 0 }, 4, 1.2)
}
