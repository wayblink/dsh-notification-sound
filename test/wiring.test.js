import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const client = await readFile(new URL('../client.js', import.meta.url), 'utf8')
const host = await readFile(new URL('../index.js', import.meta.url), 'utf8')

test('client registers the completion sound settings row and session listener', () => {
  assert.match(client, /settings\.general\.item/)
  assert.match(client, /turn\/end/)
  assert.match(client, /reasonKind\s*===\s*['"]completed['"]/)
  assert.match(client, /configForms\.get\(SETTINGS_ENTRY_ID\)/)
  assert.match(client, /const SETTINGS_ENTRY_ID = "notification-sound"/)
  assert.match(client, /retainedBy\??\.mainView/)
  assert.match(client, /aria-busy/)
  assert.match(client, /--dsw-alias-state-error-primary/)
  assert.match(client, /shell\.overlay/)
  assert.match(client, /issueSoundId/)
  assert.match(client, /previewCompletion/)
  assert.match(client, /previewIssue/)
  assert.match(client, /dsh-ns-heading/)
})

test('host serves the packaged sound route and declares volatile preferences', () => {
  assert.match(host, /\/dsh-notification-sound/)
  assert.match(host, /audio\/wav/)
  assert.match(host, /\.volatile\(\)/)
  assert.match(host, /settings\.configure/)
  assert.match(host, /export const inject = \['webServer'\]/)
  assert.match(host, /issueSoundId/)
})
