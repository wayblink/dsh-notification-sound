import test from 'node:test'
import assert from 'node:assert/strict'

import { createNotificationAudio } from '../lib/audio.js'

class MockAudio {
  static instances = []
  muted = false
  paused = true
  currentTime = 0
  preload = ''
  loads = 0
  plays = 0
  constructor(src) {
    this.src = src
    MockAudio.instances.push(this)
  }
  load() { this.loads += 1 }
  pause() { this.paused = true }
  async play() { this.plays += 1; this.paused = false }
}

test('primes, warms, and reuses packaged audio elements', async () => {
  MockAudio.instances = []
  const audio = createNotificationAudio({ AudioConstructor: MockAudio })
  assert.equal(audio.prime(), 10)
  assert.equal(audio.prime(), 10)
  assert.equal(MockAudio.instances.length, 10)
  assert.equal(await audio.warm('rooster'), true)
  assert.equal(await audio.play('rooster'), true)
  assert.equal(await audio.play('rooster'), true)
  const rooster = MockAudio.instances.find(item => item.src.endsWith('/rooster.wav'))
  assert.equal(rooster.plays, 3)
  assert.equal(rooster.currentTime, 0)
  audio.dispose()
})

test('can prime only the selected sound', () => {
  MockAudio.instances = []
  const audio = createNotificationAudio({ AudioConstructor: MockAudio })
  assert.equal(audio.prime('rooster'), 1)
  assert.equal(MockAudio.instances.length, 1)
  assert.ok(MockAudio.instances[0].src.endsWith('/rooster.wav'))
  audio.dispose()
})

test('returns false instead of throwing when browser playback is blocked', async () => {
  class BlockedAudio extends MockAudio {
    async play() { throw new Error('blocked') }
  }
  const audio = createNotificationAudio({ AudioConstructor: BlockedAudio })
  assert.equal(await audio.play('abstract-sound1'), false)
  audio.dispose()
})

test('does nothing when Audio is unavailable', async () => {
  const audio = createNotificationAudio({ AudioConstructor: undefined })
  assert.equal(audio.prime(), 0)
  assert.equal(await audio.play('rooster'), false)
  audio.dispose()
})
