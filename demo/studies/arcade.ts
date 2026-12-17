import { Assembly } from 'slop3.js/three/assembly'
import { BoxGeometry, CylinderGeometry, LatheGeometry, SphereGeometry, TorusGeometry, Vector2 } from 'three'
import type { Finishes } from './courtyard-paint.js'

/** Turn a column profile once and merge its copies, masonry and lamps by finish. */
export function arcade({ stone, glaze, brass, bronze, ice, fire }: Finishes) {
  const work = new Assembly()
  const profile = [[.57, 0], [.57, .28], [.48, .33], [.48, .6], [.37, .82], [.305, 2.64],
    [.38, 2.8], [.45, 2.85], [.45, 2.97], [.56, 3.08], [.56, 3.19]]
  const column = new LatheGeometry(profile.map(([r, y]) => new Vector2(r, y)), 16)
  for (const sign of [-1, 1]) {
    work.add(stone, new BoxGeometry(10, .45, 42).translate(sign * 8.52, -.18, -6))
    work.add(brass, new BoxGeometry(.13, .14, 42).translate(sign * 3.52, .064, -6))
    work.add(glaze, new BoxGeometry(.89, .082, 42).translate(sign * 4.12, .074, -6))
    for (const [w, y, h] of [[.66, .16, .3], [.36, .86, .09], [.57, 1.029, .15]]) {
      work.add(y === .86 ? brass : stone, new BoxGeometry(w, h, 42).translate(sign * 6.38, y, -6))
    }
    for (let i = 0; i < 38; i++) {
      work.add(glaze, new CylinderGeometry(.125, .21, .71, 8).translate(sign * 6.38, .577, 14 - 1.08 * i))
      work.add(bronze, new BoxGeometry(.69, .035, .66).rotateY(.785).translate(sign * 4.12, .12, 14 - 1.08 * i))
      work.add(stone, new BoxGeometry(1.42, .047, 1.044).translate(sign * 5.34, .071, 14 - 1.08 * i))
    }
  }
  for (let i = 0; i < 8; i++) {
    const z = 5 - i * 4.5
    for (const sign of [-1, 1]) {
      const x = sign * 4
      const post = sign * 6.38
      work.add(stone, new BoxGeometry(.69, 1.26, .69).translate(post, .631, z))
      work.add(brass, new CylinderGeometry(.36, .419, .113, 8).translate(post, 1.28, z))
      work.add(fire, new SphereGeometry(.205, 10, 8).translate(post, 1.512, z))
      work.add(stone, column.clone().translate(x, 0, z))
      for (const [r, y, h] of [[.592, .3, .075], [.5, .61, .068], [.399, .8, .048],
        [.346, 2.61, .098], [.477, 2.85, .064], [.595, 3.09, .084]]) {
        work.add(brass, new CylinderGeometry(r, r, h, 16).translate(x, y, z))
      }
      work.add(glaze, new BoxGeometry(1.17, .24, 1.23).translate(x, 3.224, z))
      const mount = 3.02 * sign
      work.add(bronze, new BoxGeometry(.043, 3.5, .043).translate(mount, 3.91, z))
      work.add(i % 3 === 1 ? ice : fire, new SphereGeometry(.178, 10, 8).scale(1, 1.74, 1).translate(mount, 1.95, z))
      for (const end of [-1, 1]) {
        work.add(brass, new CylinderGeometry(.12 - end * .09, .12 + end * .09, .232, 8)
          .translate(mount, 1.95 + end * .304, z))
      }
      for (const edge of [-1, 1]) {
        work.add(bronze, new BoxGeometry(.029, .445, .023).translate(mount + edge * .117, 1.95, z + .119))
      }
    }
    work.add(stone, new TorusGeometry(4, .405, 8, 48, Math.PI).translate(0, 3.27, z))
    for (const radius of [3.665, 4.338]) {
      work.add(brass, new TorusGeometry(radius, .057, 6, 48, Math.PI).translate(0, 3.27, z + .197))
    }
    work.add(glaze, new TorusGeometry(4, .187, 8, 48, Math.PI).translate(0, 3.27, z + .309))
    for (let j = 0; j < 19; j++) {
      const angle = (j + .5) * Math.PI / 19
      const inset = j % 3 === 0
      work.add(inset ? brass : bronze, new BoxGeometry(.27, .27, .136)
        .rotateZ(angle + .785).translate(4 * Math.cos(angle), 3.27 + 4 * Math.sin(angle), z + .457))
    }
  }
  column.dispose()
  return work.build()
}
