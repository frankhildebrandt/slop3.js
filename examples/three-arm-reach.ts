import { armReach } from 'slop3.js/three/arm-reach'
import { Group, Vector3 } from 'three'

export function rig(x: number, y: number) {
  const root = new Group(), arm = new Group(), forearm = new Group(), palm = new Group()
  root.add(arm)
  arm.add(forearm)
  forearm.add(palm)
  palm.position.y = forearm.position.y = -.5
  const reach = armReach(arm, forearm, .5, new Vector3(1, -1, 0))
  reach(new Vector3(x, y, 0))
  return [arm, forearm, palm].map(link => link.getWorldPosition(new Vector3()))
}
