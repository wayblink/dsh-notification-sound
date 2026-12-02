import test from 'node:test'
import assert from 'node:assert/strict'

import { apply, ROUTE_BASE } from '../index.js'

function setup() {
  const routes = []
  const settingsCalls = []
  const ctx = {
    fiber: {},
    inject(_names, callback) {
      callback({
        effect(fn) { return fn() },
        settings: { configure(...args) { settingsCalls.push(args) } },
      })
    },
    effect(fn) { return fn() },
    webServer: {
      register(route) {
        routes.push(route)
        return () => {}
      },
    },
  }
  apply(ctx)
  return { route: routes[0], settingsCalls }
}

function response() {
  return {
    status: undefined,
    headers: undefined,
    body: undefined,
    writeHead(status, headers) { this.status = status; this.headers = headers },
    end(body) { this.body = body },
  }
}

test('registers the sound route and disables auto-generated settings UI', () => {
  const { route, settingsCalls } = setup()
  assert.equal(route.kind, 'prefix')
  assert.equal(route.path, ROUTE_BASE)
  assert.equal(settingsCalls.length, 1)
  assert.deepEqual(settingsCalls[0][0], { auto: false })
})

test('serves packaged WAV bytes with the audio MIME type', async () => {
  const { route } = setup()
  const res = response()
  await route.handler({ method: 'GET', url: `${ROUTE_BASE}/rooster.wav`, headers: {} }, res)
  assert.equal(res.status, 200)
  assert.equal(res.headers['content-type'], 'audio/wav')
  assert.ok(Buffer.isBuffer(res.body))
  assert.ok(res.body.byteLength > 1000)
})

test('supports HEAD without returning a body', async () => {
  const { route } = setup()
  const res = response()
  await route.handler({ method: 'HEAD', url: `${ROUTE_BASE}/rooster.wav`, headers: {} }, res)
  assert.equal(res.status, 200)
  assert.equal(res.body, undefined)
})

test('rejects unknown sounds, wrong methods, and cross-origin requests', async () => {
  const { route } = setup()
  const missing = response()
  await route.handler({ method: 'GET', url: `${ROUTE_BASE}/not-a-sound.wav`, headers: {} }, missing)
  assert.equal(missing.status, 404)

  const traversal = response()
  await route.handler({ method: 'GET', url: `${ROUTE_BASE}/../secret.wav`, headers: {} }, traversal)
  assert.equal(traversal.status, 404)

  const method = response()
  await route.handler({ method: 'POST', url: `${ROUTE_BASE}/rooster.wav`, headers: {} }, method)
  assert.equal(method.status, 405)

  const crossOrigin = response()
  await route.handler({
    method: 'GET',
    url: `${ROUTE_BASE}/rooster.wav`,
    headers: { origin: 'https://example.com', host: '127.0.0.1:50000' },
  }, crossOrigin)
  assert.equal(crossOrigin.status, 403)
})
