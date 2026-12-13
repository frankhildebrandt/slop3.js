import { LIGHT_FADE_SECONDS, LightSlots, litRank } from 'slop3.js/lighting/slots'

/** Choose one light by squared distance and reserve a second slot for the outgoing light. */
export function crossfade() {
  const slots = new LightSlots<{ key: string, distanceSquared: number }>(2)
  const hall = { key: 'hall', distanceSquared: 16 }
  const desk = { key: 'desk', distanceSquared: 4 }
  slots.assign([hall], 2, true)
  const rank = (light: typeof hall) => litRank(slots, light.key, light.distanceSquared)
  const nearest = [hall, desk].sort((a, b) => rank(a) - rank(b))[0]
  slots.assign([nearest], 2, false)
  slots.fade(LIGHT_FADE_SECONDS / 2)
  return slots
}
