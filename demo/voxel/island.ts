/** A one-unit grid keeps the six neighbor checks independent of the camera. */
type Block = { x: number, y: number, z: number, color: number }

export const key = (x: number, y: number, z: number) => x + 64 * (z + 64 * y)

const grass = [0x91cf41, 0x9ed94b, 0x89c740, 0x9bd244, 0xb4df54]
const stone = [0x858ca1, 0x777e92, 0x9da7b5, 0x6f7589, 0x87889a]
const soil = [0xb36b41, 0xc47a49, 0x9d5739, 0xa7603f]
const water = [0x30caff, 0x38ddfe, 0x21aeef, 0x4cd7fe, 0x44c9fa]
const pine = [0x117657, 0x13955b, 0x13ae67, 0x37bf69, 0x6cd45e]
const trees = [
  [-11, -5, 10], [-7, -8, 9], [-12, 3, 7], [10, -7, 9], [12, 2, 6],
  [-9, 7, 5], [4, 8, 4], [0, -9, 7], [-9, -2, 6], [8, 7, 5],
  [-11, 0, 6], [12, -3, 5], [-7, 1, 4], [0, 1, 4],
]

/** Deterministic variations keep every block in place when a control changes. */
function noise(x: number, y: number, z: number) {
  const n = Math.sin(x * 75.11 + y * 36.46 + z * 12.38) * 13218.73
  return n - Math.floor(n)
}

type Place = (x: number, y: number, z: number, material: number | number[]) => void

export function island(treeCount: number, level: number) {
  const blocks = new Map<number, Block>()
  const put: Place = (x, y, z, material) => {
    const color = typeof material === 'number' ? material : material[Math.floor(noise(x, y, z) * material.length)]
    blocks.set(key(x, y, z), { x, y, z, color })
  }

  const ground = landscape(put, level)
  for (const [x, z, height] of trees.slice(0, treeCount)) {
    tree(put, x, ground.get(key(x, 0, z))!, z, height)
  }
  bridge(put)
  cabin(put)
  waterfall(put, level)
  return blocks
}

function landscape(put: Place, level: number) {
  const ground = new Map<number, number>()
  for (let z = -11; z <= 11; z++) {
    for (let x = -14; x <= 14; x++) {
      const radius = (x / 15) ** 4 + (z / 12) ** 4 + noise(x, 0, z) * .17
      if (radius > 1) continue
      const bank = Math.abs(x + 3 + Math.round(1.35 * Math.sin(z * .46)))
      const hill = Math.max(0, Math.floor((-x - z - 6) / 3))
      const top = bank < 3 ? -3 : bank === 3 ? 0 : 1 + hill
      const bottom = Math.floor(-7 + radius * 5 + noise(x, 1, z) * 2)
      ground.set(key(x, 0, z), top)
      for (let y = Math.min(bottom, -3); y <= Math.max(top, level); y++) {
        if (y > top) put(x, y, z, water)
        else if (y === top) put(x, y, z, bank <= 3 ? 0xffda8a : grass)
        else put(x, y, z, y < top - 2 - noise(x, y, z) * 2 ? stone : soil)
      }
      if (bank > 4 && noise(x, 6, z) > .94 && top > level) {
        put(x, top + 1, z, [0x69aa2e, 0x81bb2d, 0xffb122, 0xf6f6dc, 0xff6455])
      }
    }
  }

  return ground
}

function tree(put: Place, x: number, base: number, z: number, height: number) {
  for (let h = 1; h <= height; h++) {
    put(x, base + h, z, 0x754029)
    if (h < 3) continue
    const size = Math.ceil((height - h) / 3)
    for (let a = -size; a <= size; a++) for (let b = -size; b <= size; b++) {
      if (Math.abs(a) + Math.abs(b) > size + (h % 2)) continue
      const shade = Math.floor(4 * h / height) - (h % 2)
      put(x + a, base + h, z + b, pine[shade])
    }
  }
}

function bridge(put: Place) {
  for (let x = -8; x <= 1; x++) {
    for (let z = 3; z <= 5; z++) {
      put(x, 2, z, x % 2 ? 0xdf9850 : 0xf4b564)
      if (z !== 4 && (x === -7 || x === 0)) {
        for (let y = -1; y <= 3; y++) put(x, y, z, 0x854639)
      }
    }
  }
  for (let x = 2; x <= 6; x++) for (let z = 1; z <= 5; z++) {
    if (z >= 3 || x >= 4) put(x, 1, z, [0xffcf79, 0xf8bb64, 0xffde92])
  }
}

function cabin(put: Place) {
  for (let z = -7; z <= 1; z++) {
    for (let x = 1; x <= 9; x++) {
      const roof = 10 - Math.abs(x - 5)
      if (x > 1 && x < 9 && z > -7 && z < 1) {
        for (let y = 2; y < roof; y++) {
          const beam = x === 2 || x === 8 || y === 6
          put(x, y, z, beam ? 0x783e2b : y % 2 ? 0xffcb7f : 0xeda763)
        }
      }
      put(x, roof, z, z === 1 ? 0xe74720 : [0xff6025, 0xff7929, 0xfd4a24])
      put(x, roof - 1, z, 0xba3922)
    }
  }
  for (const x of [3, 5, 7]) {
    for (let y = 3; y <= 4; y++) put(x, y, 0, x === 5 ? 0x683a2a : 0xffef82)
  }
  put(5, 2, 0, 0x683a2a)
  put(5, 7, 0, 0x764638)
  for (let y = 8; y <= 11; y++) put(7, y, -5, 0x6f6170)
  put(7, 13, -5, 0xffffff)
  put(8, 15, -5, 0xf6fbff)
  put(9, 15, -5, 0xffffff)
  for (let z = -5; z <= -2; z++) for (let y = 3; y <= 4; y++) {
    put(8, y, z, z === -4 ? 0x784133 : 0xffed91)
  }
}

function waterfall(put: Place, level: number) {
  for (let x = -4; x <= 0; x++) {
    const end = -4 - Math.floor(noise(x, 1, 0) * 4)
    for (let y = end; y <= level; y++) {
      put(x, y, 12, y === level || x === -4 || x === -1 && y >= -3 ? 0x91efff : water)
    }
  }
  put(-1, -7, 13, 0x6edfff)
  put(-4, -8, 12, 0xa1efff)
  put(-3, -4, 13, 0xdfffff)
}
