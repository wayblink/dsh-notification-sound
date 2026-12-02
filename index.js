/** Host half: durable preferences plus packaged WAV delivery. */
import { readFile } from 'node:fs/promises'

import z from '@deepseek-ai/schemastery'

import { SOUND_IDS, soundAssetPath } from './lib/sounds.js'

export const ROUTE_BASE = '/dsh-notification-sound'
export const SETTINGS_ENTRY_ID = 'notification-sound'
export const inject = ['webServer']

export const Config = z.object({
  enabled: z.boolean().default(true).volatile(),
  soundId: z.union([...SOUND_IDS]).default('abstract-sound4').volatile(),
  issueSoundId: z.union([...SOUND_IDS]).default('abstract-sound3').volatile(),
})

export function apply(ctx) {
  ctx.inject(['settings'], (child) => {
    child.effect(() => child.settings.configure({ auto: false }, ctx.fiber))
  })

  ctx.effect(() => ctx.webServer.register({
    kind: 'prefix',
    path: ROUTE_BASE,
    handler: serveSound,
  }), 'dsh-notification-sound: WAV route')
}

async function serveSound(request, response) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { allow: 'GET, HEAD' })
    response.end()
    return
  }
  if (!isSameOrigin(request)) {
    response.writeHead(403)
    response.end()
    return
  }

  const pathname = new URL(request.url ?? ROUTE_BASE, 'http://127.0.0.1').pathname
  const prefix = `${ROUTE_BASE}/`
  if (!pathname.startsWith(prefix)) {
    response.writeHead(404)
    response.end()
    return
  }
  const soundId = pathname.slice(prefix.length).replace(/\.wav$/u, '')
  let asset
  try {
    asset = new URL(`./${soundAssetPath(soundId)}`, import.meta.url)
  } catch {
    response.writeHead(404)
    response.end()
    return
  }

  let bytes
  try {
    bytes = await readFile(asset)
  } catch {
    response.writeHead(404)
    response.end()
    return
  }
  response.writeHead(200, {
    'content-type': 'audio/wav',
    'content-length': bytes.byteLength,
    'cache-control': 'public, max-age=3600',
  })
  response.end(request.method === 'HEAD' ? undefined : bytes)
}

function isSameOrigin(request) {
  const origin = request.headers?.origin
  if (typeof origin !== 'string' || origin === '') return true
  try {
    return new URL(origin).host === request.headers.host
  } catch {
    return false
  }
}
