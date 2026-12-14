import { TileJobs } from 'slop3.js/render/jobs'

export function dispatch(x: number, interval: number, frames: number) {
  const jobs = new TileJobs(1, interval)
  for (let i = 0; i < 96; i++) {
    jobs.mark(String(i), [i % 12, 0, Math.floor(i / 12)])
  }
  const visible: number[] = []
  for (let tick = 0; tick < frames; tick++) {
    const job = jobs.next(tick, [x, 2, 4])
    if (!job) continue
    const key = jobs.finish(job.revision)
    if (key !== undefined) visible.push(Number(key))
  }
  return visible
}
