import { CuePlayer } from 'slop3.js/audio/cues'

export function playlist(media: HTMLAudioElement, gapMs: number, files: Record<string, string>) {
  return new CuePlayer<string, string>(media, async (group, cue) => files[group + '/' + cue], gapMs)
}
