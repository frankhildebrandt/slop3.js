import { TileUpdates } from 'slop3.js/terrain/tiles'

export function rebuild(width: number, rows: number, size: number) {
  const work = new TileUpdates<number>(width, rows, size)
  work.queue(0, 0, Math.max(width, rows))
  const shown = new Set<number>()
  return (budget: number) => {
    work.flush((x, z) => x + z * width, tile => {
      work.forTile(tile, (i, _slot, patch) => {
        if (patch !== undefined) shown.add(i)
      })
    }, () => budget-- > 0)
    return shown
  }
}
