import test from 'node:test'
import assert from 'node:assert/strict'

import {
  DEFAULT_NOTIFICATION_SOUND_PREFERENCE,
  SOUND_IDS,
  completedTurnEnds,
  isMainSessionRow,
  isSoundId,
  normalizeNotificationSoundPreference,
  soundAssetPath,
} from '../lib/sounds.js'

test('ships the nine Dozo sound ids with abstract-sound4 as the default', () => {
  assert.deepEqual(SOUND_IDS, [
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
  assert.equal(DEFAULT_NOTIFICATION_SOUND_PREFERENCE.enabled, true)
  assert.equal(DEFAULT_NOTIFICATION_SOUND_PREFERENCE.soundId, 'abstract-sound4')
  assert.equal(DEFAULT_NOTIFICATION_SOUND_PREFERENCE.issueSoundId, 'abstract-sound3')
})

test('normalizes preferences and rejects unknown sound ids', () => {
  assert.equal(isSoundId('rooster'), true)
  assert.equal(isSoundId('not-a-sound'), false)
  assert.deepEqual(normalizeNotificationSoundPreference({ enabled: false, soundId: 'rooster', issueSoundId: 'drum-hit' }), {
    enabled: false,
    soundId: 'rooster',
    issueSoundId: 'drum-hit',
  })
  assert.deepEqual(normalizeNotificationSoundPreference({ enabled: 'yes', soundId: 'bad', issueSoundId: 'bad' }), {
    enabled: true,
    soundId: 'abstract-sound4',
    issueSoundId: 'abstract-sound3',
  })
  assert.deepEqual(normalizeNotificationSoundPreference(null), {
    enabled: true,
    soundId: 'abstract-sound4',
    issueSoundId: 'abstract-sound3',
  })
})

test('maps sound ids to packaged asset paths', () => {
  assert.equal(soundAssetPath('rooster'), 'sounds/rooster.wav')
  assert.throws(() => soundAssetPath('../secret'), /unknown notification sound/)
})

test('recognizes only main-view session rows', () => {
  assert.equal(isMainSessionRow({ retainedBy: { mainView: 1 } }), true)
  assert.equal(isMainSessionRow({ retainedBy: { mainView: 0, sidebar: 1 } }), false)
  assert.equal(isMainSessionRow({ retainedBy: {} }), false)
  assert.equal(isMainSessionRow(undefined), false)
})

test('plays only completed turn/end events from append deltas', () => {
  const completed = { type: 'event', event: { type: 'turn/end', data: { reason: { kind: 'completed' } } } }
  const aborted = { type: 'event', event: { type: 'turn/end', data: { reason: { kind: 'aborted' } } } }
  const failed = { type: 'event', event: { type: 'turn/end', data: { reason: { kind: 'error' } } } }
  const transient = { type: 'transient', event: { type: 'assistant/live-chunk' } }

  assert.deepEqual(completedTurnEnds({ kind: 'append', entries: [completed, aborted, failed, transient] }), [completed.event])
  assert.deepEqual(completedTurnEnds({ kind: 'replace', entries: [completed] }), [])
  assert.deepEqual(completedTurnEnds({ kind: 'prepend', entries: [completed] }), [])
  assert.deepEqual(completedTurnEnds({ kind: 'settle-assistant', entries: [completed] }), [])
})
