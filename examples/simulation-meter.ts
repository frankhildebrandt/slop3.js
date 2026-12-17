import { DepletingMeter } from 'slop3.js/simulation/meter'

export function oxygen(seconds: number, effort: number) {
  const air = new DepletingMeter(100, 60, 4)
  air.drain(seconds, effort)
  const ticks = air.emptyTicks(Math.max(0, seconds - air.lifetime / effort))
  return { level: air.value, ticks }
}
