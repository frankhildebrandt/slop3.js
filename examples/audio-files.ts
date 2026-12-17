import { SampleFiles } from 'slop3.js/audio/files'

export async function clipBytes(url: string) {
  const files = new SampleFiles(() => url)
  return (await files.read('cue'))?.byteLength ?? 0
}
