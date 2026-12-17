import { StepPose } from 'slop3.js/camera/step-pose'

export function stairCamera(rise: number, blend: number) {
  const pose = new StepPose()
  pose.advance([0, 0, 0], rise, rise, 'steady', 1 / 60)
  return pose.sample([1, rise, 0], blend)
}
