import { sliderCrank } from 'slop3.js/animation/slider-crank'

export function piston(radius: number, rod: number) {
  const drive = sliderCrank(radius, rod)
  return (turns: number) => drive(turns * 2 * Math.PI)
}
