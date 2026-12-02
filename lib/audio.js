import { SOUND_IDS, soundAssetPath } from './sounds.js'

/** Browser audio cache with autoplay warm-up and non-throwing playback. */
export function createNotificationAudio({
  AudioConstructor = globalThis.Audio,
  baseUrl = '/dsh-notification-sound',
} = {}) {
  const cache = new Map()
  const warming = new Map()
  let disposed = false

  function audioFor(soundId) {
    if (disposed || typeof AudioConstructor !== 'function') return undefined
    const cached = cache.get(soundId)
    if (cached) return cached
    const audio = new AudioConstructor(`${baseUrl}/${soundId}.wav`)
    audio.preload = 'auto'
    audio.load?.()
    cache.set(soundId, audio)
    return audio
  }

  function prime(soundId) {
    const ids = soundId === undefined ? SOUND_IDS : [soundId]
    for (const id of ids) audioFor(id)
    return cache.size
  }

  async function warm(soundId) {
    const current = warming.get(soundId)
    if (current) return current
    const audio = audioFor(soundId)
    if (!audio) return false
    const task = (async () => {
      const muted = audio.muted
      try {
        audio.muted = true
        await audio.play()
        audio.pause()
        audio.currentTime = 0
        return true
      } catch {
        audio.load?.()
        return false
      } finally {
        audio.muted = muted
        warming.delete(soundId)
      }
    })()
    warming.set(soundId, task)
    return task
  }

  async function play(soundId) {
    const audio = audioFor(soundId)
    if (!audio) return false
    try {
      if (!audio.paused) audio.pause()
      audio.currentTime = 0
      await audio.play()
      return true
    } catch {
      return false
    }
  }

  function dispose() {
    disposed = true
    for (const audio of cache.values()) {
      audio.pause?.()
      audio.removeAttribute?.('src')
      audio.load?.()
    }
    cache.clear()
    warming.clear()
  }

  return { prime, warm, play, dispose }
}
