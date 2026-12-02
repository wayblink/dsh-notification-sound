/** Shared sound ids, preference normalization, and completion-event filtering. */

/**
 * Selector order. The three abstract sounds display as 1/2/3 in this order;
 * their file ids keep the original Dozo names, which have no `abstract-sound2`:
 * abstract-sound4 → 1, abstract-sound1 → 2, abstract-sound3 → 3.
 */
export const SOUND_IDS = Object.freeze([
  'abstract-sound4',
  'abstract-sound1',
  'abstract-sound3',
  'phone-vibration',
  'drum-hit',
  'horse-neigh-3',
  'rooster',
  'cow-mooing',
  'duck-quack',
  'rubber-duck',
])

export const DEFAULT_NOTIFICATION_SOUND_PREFERENCE = Object.freeze({
  enabled: true,
  soundId: 'abstract-sound4',
  issueSoundId: 'abstract-sound3',
})

export function isSoundId(value) {
  return typeof value === 'string' && SOUND_IDS.includes(value)
}

export function normalizeNotificationSoundPreference(value) {
  const record = value && typeof value === 'object' ? value : {}
  return {
    enabled: typeof record.enabled === 'boolean' ? record.enabled : DEFAULT_NOTIFICATION_SOUND_PREFERENCE.enabled,
    soundId: isSoundId(record.soundId) ? record.soundId : DEFAULT_NOTIFICATION_SOUND_PREFERENCE.soundId,
    issueSoundId: isSoundId(record.issueSoundId) ? record.issueSoundId : DEFAULT_NOTIFICATION_SOUND_PREFERENCE.issueSoundId,
  }
}

export function soundAssetPath(soundId) {
  if (!isSoundId(soundId)) throw new Error(`unknown notification sound: ${String(soundId)}`)
  return `sounds/${soundId}.wav`
}

export function isMainSessionRow(row) {
  return Number(row?.retainedBy?.mainView ?? 0) > 0
}

/** Return only successful turn completions from a live append delta. */
export function completedTurnEnds(change) {
  if (change?.kind !== 'append' || !Array.isArray(change.entries)) return []
  return change.entries
    .filter(entry => entry?.type === 'event')
    .map(entry => entry.event)
    .filter(event => event?.type === 'turn/end' && event.data?.reason?.kind === 'completed')
}
