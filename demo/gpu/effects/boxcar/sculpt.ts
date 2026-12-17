import { Forms } from '../forms.js'

const bronze = 0xffba57, steel = 0x46639a, dark = 0x131734, paint = 0x2c71d4
const white = 0xffedc4, light = 0xffda73

export function sculpt() {
  const m = new Forms()
  for (let i = 0; i <= 63; i++) {
    m.part = i + 2
    m.box([0, -.125, 0], [.271, .197, .859], i % 2 ? dark : 0x24345e)
    for (const sign of [-1, 1]) m.box([0, -.01, sign * .284], [.284, .056, .038], steel)
    if (i % 6 === 1) {
      m.box([0, -1.952, 0], [.192, 3.64, .277], steel)
      m.box([0, -.296, 0], [.307, .154, .79], dark)
      m.oval([0, -.176, .422], [.047, .049, .041], light)
    }
  }
  m.part = 1
  m.rod([0, 0, -.637], [0, 1.15, -.637], .035, dark)
  m.box([0, .978, -.637], [.146, .376, .178], dark)
  m.oval([.0, .981, -.54], [.066, .068, .043], 0x61ff61)
  m.part = 0
  m.box([0, .497, 0], [1.737, .721, .712], paint)
  m.box([0, .852, 0], [1.814, .096, .806], white)
  m.box([0, .411, 0], [1.758, .051, .728], bronze)
  m.box([0, .154, 0], [1.681, .113, .733], dark)
  for (const s of [-1, 1]) {
    m.box([s * .879, .632, 0], [.037, .284, .611], dark)
    for (let i = -2; i < 3; i++) {
      m.box([i * .318, .637, .363 * s], [.27, .317, .028], dark)
      m.box([i * .318, .631, .378 * s], [.239, .277, .016], i % 2 ? 0xffa650 : light)
    }
    for (let i = -1; i < 2; i += 2) {
      m.rod([s * .574, .125, i * .254], [s * .574, .125, i * .359], .124, dark, 12)
      m.oval([s * .863, .312, i * .177], [.051, .06, .058], light)
    }
    m.rod([s * .402, .891, 0], [0, 1.202, 0], .023, dark)
    m.rod([s * .402, .891, 0], [0, 1.043, 0], .022, dark)
  }
  m.rod([0, 1.202, -.251], [0, 1.202, .251], .019, bronze)
  return m.vertices
}
