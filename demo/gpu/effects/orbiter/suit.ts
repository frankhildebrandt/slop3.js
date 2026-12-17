/** White ceramic shells, a smoked visor and a rescue-orange pressure suit. The camera faces positive Z. */
export function suit(x: number, y: number, z: number) {
  const a = Math.abs(x), b = Math.abs(z)
  const head = Math.abs(y - 26)
  if (x >= -8 && x <= -6 && z >= -3 && z <= -1 && y >= 31 && y <= 37) return y > 35 ? 6 : 3
  if (a <= 12 && a >= 9 && head <= 3 && b < 4) return a > 11 ? 2 : 3
  if (a <= 10 && head <= 8 && b <= 8 && a + head <= 15 && head + b <= 14 && a + b <= 15) {
    if (z > 4 && head <= 5 && a <= 8 && head + a < 12) {
      if (a === 8 || head === 5 || head + a === 11) return 5
      if (z === 8 && head <= 1 && a >= 3 && a <= 4) return 6
      return 4
    }
    if (head === 8 && x >= -2 && x <= 2) return 2
    return z < -4 || (head > 6 && a > 6) ? 3 : 1
  }
  if (a === 7 && y >= 9 && y <= 18 && z <= -5 && z >= -8) return y === 11 || y === 16 ? 5 : 1
  if (a <= 7 && y >= 9 && y <= 19 && z <= -4 && z >= -8) return a === 6 ? 2 : 3
  if (a <= 6 && y >= 9 && y < 19 && b <= 5 && a + b < 11) {
    if (y === 18 || y <= 10) return 3
    if (z === 5 && a <= 4 && y >= 12 && y <= 16) {
      if (y === 15 && a <= 3) return x < 2 ? 6 : 5
      if (y === 13 && a !== 0 && a < 4) return x > 0 ? 5 : 1
      return 3
    }
    if (y === 11 && a <= 2) return a === 2 ? 3 : 5
    return y === 11 || y === 17 || a === 5 && b >= 4 ? 1 : 2
  }
  if (a >= 1 && a <= 6 && y < 10 && b < 4) {
    if (y <= 3) return a >= 2 && a <= 5 && b < 2 ? 7 : 0
    if (y === 4 || y === 8) return 3
    return y === 7 ? 2 : 1
  }
  if (a >= 7 && a <= 11 && b < 4 && y > 12 && y < 17) return a >= 10 ? 3 : 1
  if (x <= -10 && x >= -14 && z >= 0 && z <= 5 && y < 15 && y >= 8) return y <= 10 ? 1 : y === 11 ? 3 : 2
  if (x >= 11 && x <= 15 && z >= 1 && z <= 6 && y >= 14 && y <= 21) return y > 19 ? 1 : y >= 18 ? 3 : 2
  if (x >= 12 && x <= 16 && z >= 3 && z <= 6 && y > 21 && y < 25) return 1
  if (x === 11 && y > 20 && y < 23 && z >= 4 && z <= 6) return 1
  return 0
}
