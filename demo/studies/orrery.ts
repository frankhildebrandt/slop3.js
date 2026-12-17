import { Assembly } from 'slop3.js/three/assembly'
import { BoxGeometry, CylinderGeometry, IcosahedronGeometry, Mesh, SphereGeometry, TorusGeometry } from 'three'
import type { Finishes } from './courtyard-paint.js'

/** Keep the trim parented to the base when the surface-scale example changes its radius. */
export function pedestal({ glaze, brass, bronze, ice }: Finishes) {
  const base = new Mesh(new CylinderGeometry(1.605, 2.08, .64, 32), glaze)
  base.position.y = .3
  const trim = new Assembly()
  for (const [r, y, h] of [[2.076, -.25, .085], [1.894, .007, .063], [1.72, .222, .068], [1.653, .31, .038]]) {
    trim.add(brass, new CylinderGeometry(r, r + .042, h, 48, 1, true).translate(0, y, 0))
  }
  for (let i = 0; i < 48; i++) {
    const major = i % 4 === 0
    trim.add(major ? brass : bronze, new BoxGeometry(major ? .066 : .031, .025, major ? .36 : .187)
      .translate(0, .34, 1.327).rotateY(i * Math.PI / 24))
  }
  for (const r of [.49, .96, 1.548]) {
    trim.add(r === .96 ? brass : ice, new TorusGeometry(r, .022, 6, 80).rotateX(Math.PI / 2).translate(0, .35, 0))
  }
  base.add(trim.build())
  return base
}

/** A nested armillary sphere with radial scale marks, enamel planets and two light sources. */
export function orrery({ brass, bronze, glaze, ice, fire }: Finishes) {
  const globe = new Assembly()
  for (let i = 0; i < 6; i++) {
    globe.add(bronze, new TorusGeometry(.635, .024, 6, 48).rotateY(i * Math.PI / 6))
  }
  for (const y of [-.32, 0, .32]) {
    globe.add(y ? bronze : fire, new TorusGeometry(Math.sqrt(.405 - y * y), .021, 8, 48)
      .rotateX(Math.PI / 2).translate(0, y, 0))
  }
  for (let i = 0; i < 4; i++) {
    const radius = .881 + i * .256
    const u = i * .91 + .14, v = i * .51
    const lamp = i % 2 ? ice : fire
    globe.add(i % 2 ? glaze : brass, new TorusGeometry(radius, .044, 10, 112).rotateX(u).rotateY(v))
    globe.add(lamp, new TorusGeometry(radius + .033, .018, 6, 112).rotateX(u).rotateY(v))
    globe.add(lamp, new SphereGeometry(.106, 16, 12).translate(radius, 0, 0).rotateZ(i * 2.3).rotateX(u).rotateY(v))
    globe.add(brass, new TorusGeometry(.143, .024, 8, 24).translate(radius, 0, 0)
      .rotateZ(i * 2.3).rotateX(u).rotateY(v))
    if (i !== 3) continue
    for (let k = 0; k < 72; k++) {
      globe.add(brass, new BoxGeometry(k % 6 ? .084 : .191, .032, .036)
        .translate(radius - .061, 0, 0).rotateZ(k * Math.PI / 36).rotateX(u).rotateY(v))
    }
  }
  const group = globe.build()
  group.add(new Mesh(new IcosahedronGeometry(.622, 1), brass))
  return group
}
