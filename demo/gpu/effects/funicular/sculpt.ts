import { Forms } from '../forms.js'

const red = 0xe9292b, white = 0xfff3d9, blue = 0x10243f, glass = 0x295a7e, light = 0xffbd66

export function sculpt() {
  const m = new Forms()
  m.box([0, -.994, 0], [1.046, .593, .717], glass)
  m.box([0, -1.392, 0], [1.086, .338, .742], red)
  m.box([0, -1.57, 0], [1.025, .042, .674], blue)
  m.box([0, -.68, 0], [1.1, .12, .784], red)
  m.box([0, -.596, 0], [1.083, .064, .75], white)
  m.box([0, -1.282, 0], [1.092, .045, .75], white)
  for (const x of [-.51, -.18, .18, .51]) {
    m.box([x, -.99, 0], [.052, .552, .749], blue)
    m.box([x, -.99, .378], [.024, .517, .018], white)
    if (Math.abs(x) < .4) m.box([x, -1.411, .377], [.014, .294, .015], blue)
  }
  for (const side of [-1, 1]) {
    m.box([side * .526, -.963, 0], [.024, .571, .043], blue)
    m.rod([side * .21, -.61, 0], [.028, -.321, 0], .052, blue)
    m.oval([side * .418, -1.42, .385], [.072, .072, .021], light, 12)
    m.rod([side * .144, .053, -.094], [side * .144, .053, .096], .064, blue)
    m.oval([side * .144, .053, .09], [.042, .042, .02], white)
  }
  m.rod([.028, -.321, 0], [0, -.014, 0], .049, blue)
  m.box([0, -.011, .026], [.464, .083, .186], blue)
  m.part = 1
  for (const z of [-.119, .098]) {
    m.path(Array.from({ length: 49 }, (_, i) => [(i / 48 - .5) * 8.96, 0, z, .018, .018]), blue)
  }
  m.part = 2
  for (const s of [-1, 1]) {
    const x = s * 3.437
    m.box([x, -1.8, 0], [.164, 3.61, .243], blue)
    m.box([x, 0, 0], [.125, .119, 1.28], blue)
    m.box([x, .115, -.083], [.207, .236, .23], light)
    m.rod([x, -.51, 0], [x, 0, .61], .046, red)
    m.rod([x, -.51, 0], [x, 0, -.61], .046, red)
  }
  return m.vertices
}
