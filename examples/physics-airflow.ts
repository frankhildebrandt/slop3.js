import { Airflow } from 'slop3.js/physics/airflow'

export function slope(east: number, height: number) {
  const surface = (x: number) => 70 * Math.exp(-x * x / 5000)
  const flow = new Airflow(8, 6, surface)
  const weather = { east, south: 0, wind: Math.abs(east), storms: 0 }
  return Array.from({ length: 41 }, (_, i) => {
    const x = (i - 20) * 7
    return { x, ground: surface(x), up: flow.sample([x, height + surface(x), 0], 0, weather, height).up }
  })
}
