import { CameraShake, shakeAt } from 'slop3.js/camera/shake'

export function gust(distance: number, strength: number) {
  const motion = new CameraShake({ maximum: .18, decay: .07, rates: [17, 21, 26] })
  motion.kick(shakeAt(distance, 18, strength * .18))
  return (seconds: number) => motion.offset(seconds)
}
