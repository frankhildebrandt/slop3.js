export const span = 8, cols = 22, rows = 12

type Glaze = [number, number, number, number]

/** Bend the spine along a circular arc. The opposing fish wears gold instead of vermilion. */
function carp(x: number, y: number, gold: boolean): Glaze | undefined {
  const angle = Math.atan2(y, x)
  const t = (angle + .37) / 2.43
  if (t < -.08 || t > 1.19) return
  const across = Math.hypot(x, y) - .242 - .032 * Math.sin(6.4 * t) - .018 * Math.cos(t * 11.)
  const tail = Math.max(0, t - .88)
  const width = .017 + .066 * Math.sqrt(Math.max(0, 1 - ((t - .34) / .69) ** 2)) - .029 * t
  const flank = Math.abs(across)
  const fin = t > .236 && t < .464 && flank < .076 + .066 * Math.sin(14 * (t - .236)) && flank > width - .012
  const fan = tail > 0 && flank < .019 + tail * .263 && flank > .49 * (tail - .16)
  if (fin || fan) {
    const rib = Math.cos(77 * t + 132 * flank)
    return gold ? [1.19, .69 + .19 * rib, .135, .66] : [1.21, .52 + .26 * rib, .24 + .29 * rib, .66]
  }
  if (t > 1 || (t < .08 ? Math.hypot(t - .08, across * 1.84) > .13 : flank > width)) return
  const eye = Math.hypot((t - .11) * .63, flank - .048)
  if (eye < .019) return eye < .013 ? [.045,.023,.066,1] : [1.19,.96,.43,1]
  const ink = Math.sin(21 * t + 18 * across) + Math.cos(58 * across - 6 * t) + .39 * Math.sin(50 * t)
  if (ink < (gold ? -.92 : -.22)) return [1.07,.965,.858,1]
  if (ink > 1.34 && t > .2) return [.094,.126,.17,1]
  const s = Math.cos(156 * (t + .42 * Math.abs(across)))
  return gold ? [1.19,.514 + .136 * s,.052,1] : [1.09,.142 + .06 * s,.074,1]
}

function glaze(x: number, y: number): Glaze {
  const fish = carp(x,y,false) ?? carp(-x,-y,true)
  if (fish) return fish
  const swirl = Math.sin(66 * Math.hypot(x,y) + 3 * Math.atan2(y,x))
  const wave = Math.cos(x * 11 + 3 * Math.sin(4 * y))
  return [.041, .225 + .061 * swirl + .051 * wave, .368 + .069 * swirl + .048 * wave, 0]
}

export function panel(key: number) {
  const values = new Float32Array(span ** 2 * 4)
  for (let z = 0; z < span; z++) for (let x = 0; x < span; x++) {
    const u = ((key % cols) * span + x + .5 - span * cols / 2) / (rows * span)
    const v = (Math.floor(key / cols) * span + z + .5) / (rows * span) - .5
    values.set(glaze(u,v), (x + z * span) * 4)
  }
  return values
}
