import { ChartViewport } from 'slop3.js/navigation/viewport'

export function chart(zoom: number, x: number) {
  const view = new ChartViewport()
  view.width = 420
  view.height = 240
  const islands: [number, number][] = [[-100, 0], [0, -40], [65, 30], [120, -15]]
  view.fit(islands, 60, 32, 2)
  view.zoomAt([x, 120], zoom, .3, 5)
  return islands.map(p => view.project(p))
}
