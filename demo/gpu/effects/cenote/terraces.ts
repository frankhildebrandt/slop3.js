const basins = [
  [25, 37, 17, 8, 4], [16, 28, 13, 8, 9], [28, 18, 15, 9, 14], [22, 9, 10, 6, 19],
]

export const side = 48
export const high = 32

/** Carve four offset basins. A breach on each sunward rim feeds a sheet of falling water. */
export function terraces() {
  const grid = new Uint16Array(side * side * high)
  for (let z = 0; z < side; z++) for (let x = 0; x < side; x++) {
    let rock = -1, pool = -1, sheet = 0
    for (const [cx, cz, width, depth, y] of basins) {
      const u = (x - cx) / width, v = (z - cz) / depth
      const edge = Math.hypot(u,v) + .037 * Math.cos(x * 1.26 + z * .89) + .049 * Math.sin(z * .68 - x * .7)
      if (edge < 1.06) {
        rock = edge > .92 ? y + 1 : y - 2
        pool = y
      }
      if (v > .5 && v < 1.21 && Math.abs(x - cx - Math.round(width * (cx < 24 ? .33 : -.3))) <= 3) {
        if (edge < .99) rock = y - 2
        else {
          rock = Math.min(rock, y - 5)
          sheet = y
        }
        pool = y
      }
    }
    for (let y = 0; y <= Math.max(pool, rock); y++) {
      grid[x + z * side + y * side ** 2] = y <= rock ? 1 : sheet && y > sheet - 5 ? 3 : 2
    }
  }
  blossom(grid, 14, 9)
  return grid
}

/** A wind-shaped cherry tree growing from the upper rim. */
function blossom(grid: Uint16Array, x: number, z: number) {
  const place = (dx: number, y: number, dz: number, id: number) => {
    grid[x + dx + (z + dz) * side + y * side ** 2] = id
  }
  for (let i = 0; i < 8; i++) {
    const dx = -Math.floor(i*.62)
    place(dx, 20+i, 0, 4)
    place(dx-1, 20+i, 0, 4)
    if (i > 2) place(i-5, 20+Math.floor(i*.68), 0, 4)
  }
  for (const [cx, cy, cz, radius] of [[-6,26,-1,4],[-3,28,0,3],[2,25,0,3],[-3,26,2,3]]) {
    for (let y = -2; y <= 2; y++) for (let a = -radius; a <= radius; a++) for (let b = -radius; b <= radius; b++) {
      const wind = Math.sin(a*19.3+b*4.7+cy+y)
      if (Math.hypot(a,b,y*1.96) <= radius+.43*wind) place(cx+a,cy+y,cz+b,5)
    }
  }
}
