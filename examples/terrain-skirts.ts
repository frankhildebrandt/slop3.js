import { stitchEdge } from 'slop3.js/terrain/skirts'

type Point = { x: number, y: number, z: number }

export function walls(line: Point[], step: number, levels: (number | undefined)[]) {
  const faces: Point[][] = []
  stitchEdge(line, { span: levels.length, step }, i => {
    const height = levels[i]
    if (height !== undefined) return { height }
  }, corners => faces.push(corners))
  return faces
}
