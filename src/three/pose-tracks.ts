import { Euler, Quaternion, QuaternionKeyframeTrack, Vector3, VectorKeyframeTrack } from 'three'

type Angles = readonly [number, number, number]
type Channel<T> = (pose: T) => Angles

/** Sample a normalized motion once for all channels, including both endpoints. */
export class PoseTracks<T> {
  readonly times: number[]
  readonly poses: T[]
  private readonly euler = new Euler()
  private readonly orientation = new Quaternion()

  constructor(duration: number, steps: number, poseAt: (phase: number) => T) {
    if (!(duration > 0 && Number.isFinite(duration) && Number.isSafeInteger(steps) && steps > 0)) {
      throw new RangeError('Expected positive duration and integer step count.')
    }
    this.times = Array.from({ length: steps + 1 }, (_, index) => index / steps * duration)
    this.poses = this.times.map((_, index) => poseAt(index / steps))
  }

  private quaternion(angles: Angles) {
    return this.orientation.setFromEuler(this.euler.set(...angles, 'YXZ'))
  }

  rotation(name: string, angles: Channel<T>) {
    return new QuaternionKeyframeTrack(name + '.quaternion', this.times,
      this.poses.flatMap(pose => this.quaternion(angles(pose)).toArray()))
  }

  /** Translate a rotating object so the specified local pivot tracks its unrotated position plus offset. */
  pivot(name: string, center: Angles, offset: Channel<T>, angles: Channel<T>) {
    const pivot = new Vector3(...center), position = new Vector3(), rotated = new Vector3()
    return new VectorKeyframeTrack(name + '.position', this.times, this.poses.flatMap(pose =>
      position.set(...offset(pose)).add(pivot).sub(rotated.copy(pivot).applyQuaternion(this.quaternion(angles(pose)))).toArray()))
  }
}
