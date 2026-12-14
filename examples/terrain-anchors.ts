import { selectAnchors } from 'slop3.js/terrain/anchors'

interface Tree { x: number, z: number, slope: number }

export function thinForest(trees: Tree[], spacing: number, preferredSlope = 0) {
  return selectAnchors<Tree>({ minX: 0, minZ: 0, width: 24, depth: 14, spacing },
    (_x, _z, _right, _bottom, add) => trees.forEach(add),
    tree => -Math.abs(tree.slope - preferredSlope))
}
