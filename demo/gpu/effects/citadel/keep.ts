type Paint = (x: number, y: number, z: number, tile: number) => void

/** Each vertical run ends at the same lawn, leaving a broken silhouette beneath the island. */
function crag(paint: Paint) {
  for (let z = -21; z <= 21; z++) for (let x = -28; x <= 28; x++) {
    const d = Math.hypot(x / 26, z / 20)
    const edge = 1 - d + .052 * Math.sin(z * .7 + x * .36) + .024 * Math.cos(x * 1.61)
    if (edge <= 0) continue
    const low = -Math.round(3 + 17 * edge + 4 * Math.sin(x * .8) * Math.cos(z * .6))
    for (let y = low; y < 0; y++) paint(x, y, z, y > -2 ? 10 : y < -6 - 8 * edge ? 2 : 1)
    paint(x, 0, z, d < .63 ? 4 : 10)
    if (d > .72 && (x * 31 + z * 17) % 37 === 0) {
      const height = 4 + Math.abs((x + z) % 5)
      for (let y = 1; y <= height; y++) {
        const w = Math.floor((height - y) / 2.4)
        for (let i = -w; i <= w; i++) for (let j = -w; j <= w; j++) {
          if (Math.abs(i) + Math.abs(j) <= w) paint(x + i, y, z + j, y < height - 1 ? 11 : 13)
        }
      }
    }
  }
}

/** Octagonal towers with projecting eaves, staggered windows and pennants. */
function spire(paint: Paint, cx: number, cz: number, r: number, floors: number, roof: number) {
  const top = floors * 4 + 1, peak = top + r * 2 + 2
  for (let y = 1; y <= peak; y++) {
    const hat = y > top
    const trim = y === top || y === top - 1 || y === 1
    const width = hat ? Math.floor((peak - y) / 2) : r + Number(trim)
    for (let z = -width; z <= width; z++) for (let x = -width; x <= width; x++) {
      if (Math.abs(x) + Math.abs(z) > Math.round(width * 1.47)) continue
      const lit = (x === 0 || z === 0) && y % 4 < 2 && y > 3
      const cap = y === top + 1 ? 5 : y === peak ? 8 : roof
      paint(cx + x, y, cz + z, hat ? cap : trim ? 4 : lit ? 9 : 3)
    }
  }
  for (let y = 1; y <= 4; y++) paint(cx, peak + y, cz, 8)
  for (let x = 1; x <= r + 1; x++) {
    paint(cx + x, peak + 4, cz, 14)
    if (x < r) paint(cx + x, peak + 3, cz, 14)
  }
}

function ramparts(paint: Paint) {
  for (let z = -10; z <= 10; z++) for (let x = -15; x <= 15; x++) {
    if (Math.abs(x) !== 15 && Math.abs(z) !== 10) continue
    for (let y = 1; y <= 7; y++) {
      if (z === 10 && Math.abs(x) <= 2 && y < 6 - Math.floor(Math.abs(x) / 2)) continue
      if (y === 7 && (x + z) % 2) continue
      paint(x, y, z, y > 5 ? 4 : (x + z) % 4 === 0 && y === 4 ? 9 : 3)
    }
  }
  for (let z = -6; z <= 6; z++) for (let x = -9; x <= 9; x++) {
    for (let y = 1; y <= 20 - Math.abs(z); y++) {
      const window = y > 2 && y % 5 < 3 && x % 3 === 0
      paint(x, y, z, y > 13 ? 6 : y === 13 ? 4 : window ? 9 : 3)
    }
  }
}

export function keep(paint: Paint) {
  crag(paint)
  ramparts(paint)
  for (const x of [-15, 15]) for (const z of [-10, 10]) spire(paint, x, z, 3, z < 0 ? 4 : 2, z < 0 ? 6 : 7)
  spire(paint, 0, -3, 5, 7, 6)
  spire(paint, -8, 3, 3, 4, 7)
  spire(paint, 8, 4, 3, 5, 6)
  for (const x of [-7, 10]) for (let i = 0; i < 3; i++) {
    for (let z = 11; z <= 21; z++) paint(x + i, 0, z, 12)
    for (let y = -28; y < 0; y++) paint(x + i, y, 21, 12)
  }
}
