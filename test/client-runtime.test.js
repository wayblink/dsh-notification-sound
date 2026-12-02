import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'

const source = await readFile(new URL('../client.js', import.meta.url), 'utf8')

class MockAudio {
  static instances = []
  muted = false
  paused = true
  currentTime = 0
  preload = ''
  plays = 0
  constructor(src) { this.src = src; MockAudio.instances.push(this) }
  load() {}
  pause() { this.paused = true }
  removeAttribute() {}
  async play() { this.plays += 1; this.paused = false }
}

function event(type, data, seq) {
  return { type: 'event', event: { type, data, seq } }
}

function assistant(turn, seq, text = 'done') {
  return event('assistant/message', { turn, message: { content: [{ type: 'text', text }] } }, seq)
}

function turnEnd(turn, kind, seq) {
  return event('turn/end', { turn, reason: { kind } }, seq)
}

function append(...entries) {
  return { kind: 'append', entries }
}

async function harness({ AudioConstructor = MockAudio, formSnapshot, reentrantRetain = false, emptyMainBaseline = false, readyPromise, bindingThrowsUntilReady = false } = {}) {
  MockAudio.instances = []
  let definition
  const window = {
    __ModuleLoader__: { load(value) { definition = value } },
    addEventListener() {},
    removeEventListener() {},
  }
  const document = {
    createElement() { return { dataset: {}, remove() {} } },
    head: { appendChild() {} },
  }
  const React = {
    createElement: (_type, props, ...children) => ({ props, children }),
    useState: value => [value, () => {}],
    useSyncExternalStore: (_subscribe, getSnapshot) => getSnapshot(),
  }
  vm.runInNewContext(source, { window, document, Audio: AudioConstructor, console, setTimeout, clearTimeout })
  const plugin = definition.factory(name => {
    assert.equal(name, 'react')
    return React
  })

  let snapshot = formSnapshot ?? {
    status: 'ready',
    value: { enabled: true, soundId: 'abstract-sound4' },
    writable: true,
  }
  const formListeners = new Set()
  const form = {
    getSnapshot: () => snapshot,
    subscribe(listener) { formListeners.add(listener); return () => formListeners.delete(listener) },
    async mutate(ops) {
      const value = { ...snapshot.value }
      for (const op of ops) value[op.path[0]] = op.value
      snapshot = { ...snapshot, value }
      for (const listener of formListeners) listener()
      return true
    },
  }

  const listListeners = new Set()
  const rows = {
    main: { id: 'main', running: false, retainedBy: { mainView: 1 } },
    child: { id: 'child', running: false, retainedBy: { sidebar: 1 } },
    sub: { id: 'sub', running: false, origin: 'subagent', retainedBy: {} },
  }
  const list = {
    getSnapshot: () => ({ byId: rows }),
    subscribe(listener) { listListeners.add(listener); return () => listListeners.delete(listener) },
  }
  const setRunning = (id, running) => {
    rows[id] = { ...rows[id], running }
    for (const listener of listListeners) listener()
  }

  function binding(initialEntries = []) {
    const listeners = new Set()
    const eventSource = {
      entries: initialEntries,
      change: { kind: 'replace', entries: initialEntries },
      getSnapshot() { return { entries: this.entries, change: this.change } },
      subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener) },
    }
    return {
      eventSource,
      emit(change) {
        if (change.kind === 'replace') eventSource.entries = change.entries
        eventSource.change = change
        for (const listener of listeners) listener()
      },
    }
  }
  const bindings = {
    main: binding(emptyMainBaseline ? [] : [assistant(1, 1), turnEnd(1, 'completed', 2)]),
    child: binding(),
  }
  const released = []
  let retainCalls = 0
  const sessions = {
    list,
    retain(id) {
      retainCalls += 1
      const reference = {
        get binding() {
          if (bindingThrowsUntilReady) throw new Error('generation not ready')
          return bindings[id]
        },
        ready: readyPromise ?? Promise.resolve(bindings[id]),
        release() { released.push(id) },
      }
      if (reentrantRetain) {
        for (const listener of listListeners) listener()
      }
      return reference
    },
  }
  const registrations = []
  const cleanups = []
  const ctx = {
    effect(fn) { const cleanup = fn(); cleanups.push(cleanup); return cleanup },
    locale: { register() { return () => {} } },
    configForms: { get: () => form },
    sessions,
    slots: {
      inject(_slot, register) { return register() },
      register(options) { registrations.push(options); return () => {} },
    },
  }
  plugin.apply(ctx)
  await new Promise(resolve => setImmediate(resolve))
  return {
    registrations,
    bindings,
    released,
    setRunning,
    get retainCalls() { return retainCalls },
    setEnabled(enabled) {
      snapshot = { ...snapshot, value: { ...snapshot.value, enabled } }
      for (const listener of formListeners) listener()
    },
    setForm(next) {
      snapshot = next
      for (const listener of formListeners) listener()
    },
    dispose() { for (const cleanup of cleanups.reverse()) cleanup?.() },
  }
}

function totalPlays() {
  return MockAudio.instances.reduce((sum, audio) => sum + audio.plays, 0)
}

test('client runtime plays once only for a main-session successful append with visible text', async () => {
  const app = await harness()
  const settingsRow = app.registrations.find(row => row.name === 'settings.general.item')
  assert.ok(settingsRow)
  assert.equal(MockAudio.instances.length, 2)
  assert.ok(MockAudio.instances.some(audio => audio.src.endsWith('/abstract-sound4.wav')))
  assert.ok(MockAudio.instances.some(audio => audio.src.endsWith('/abstract-sound3.wav')))

  app.bindings.child.emit(append(assistant(1, 1), turnEnd(1, 'completed', 2)))
  app.bindings.main.emit({ kind: 'replace', entries: [assistant(1, 1), turnEnd(1, 'completed', 2)] })
  app.bindings.main.emit(append(turnEnd(2, 'aborted', 3)))
  app.bindings.main.emit(append(turnEnd(3, 'error', 4)))
  app.bindings.main.emit(append(turnEnd(4, 'completed', 5)))
  assert.equal(totalPlays(), 2)

  app.bindings.main.emit(append(assistant(5, 6), turnEnd(5, 'completed', 7)))
  const completion = MockAudio.instances.find(audio => audio.src.endsWith('/abstract-sound4.wav'))
  const issue = MockAudio.instances.find(audio => audio.src.endsWith('/abstract-sound3.wav'))
  assert.equal(completion.plays, 1)
  assert.equal(issue.plays, 2)

  app.bindings.main.emit(append(assistant(6, 8), turnEnd(6, 'error', 9)))
  assert.equal(completion.plays, 1)
  assert.equal(issue.plays, 3)
  app.dispose()
  assert.deepEqual(app.released.sort(), ['main'])
})

test('client runtime handles replace resync without replaying history', async () => {
  const app = await harness()
  app.bindings.main.emit({
    kind: 'replace',
    entries: [assistant(1, 1), turnEnd(1, 'completed', 2)],
  })
  assert.equal(totalPlays(), 0)
  app.bindings.main.emit({
    kind: 'replace',
    entries: [assistant(1, 1), turnEnd(1, 'completed', 2), assistant(2, 3), turnEnd(2, 'completed', 4)],
  })
  assert.equal(totalPlays(), 1)
  app.dispose()
})

test('client runtime plays after the first baseline without waiting for ready', async () => {
  let resolveReady
  const readyPromise = new Promise(resolve => { resolveReady = resolve })
  const app = await harness({ emptyMainBaseline: true, readyPromise })
  app.bindings.main.emit({
    kind: 'replace',
    entries: [assistant(1, 1), turnEnd(1, 'completed', 2)],
  })
  assert.equal(totalPlays(), 0)
  app.bindings.main.emit(append(assistant(2, 3), turnEnd(2, 'completed', 4)))
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(totalPlays(), 1)
  resolveReady()
  app.dispose()
})

test('client runtime respects mute and waits for settings readiness', async () => {
  const app = await harness({
    formSnapshot: { status: 'loading', value: undefined, writable: true },
  })
  app.bindings.main.emit(append(assistant(2, 3), turnEnd(2, 'completed', 4)))
  assert.equal(totalPlays(), 0)

  app.setForm({ status: 'ready', value: { enabled: false, soundId: 'abstract-sound4' }, writable: true })
  app.bindings.main.emit(append(assistant(3, 5), turnEnd(3, 'completed', 6)))
  app.bindings.main.emit(append(turnEnd(4, 'error', 7)))
  assert.equal(totalPlays(), 0)

  app.setEnabled(true)
  app.bindings.main.emit(append(assistant(4, 8), turnEnd(4, 'completed', 9)))
  assert.equal(totalPlays(), 1)
  app.dispose()
})

test('client runtime attaches through ready when the binding is not readable yet', async () => {
  const app = await harness({ bindingThrowsUntilReady: true })
  assert.equal(app.retainCalls, 1)
  app.bindings.main.emit(append(assistant(2, 3), turnEnd(2, 'completed', 4)))
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(totalPlays(), 1)
  app.dispose()
})

test('any non-subagent conversation that finishes rings, not only the focused one', async () => {
  const app = await harness()
  app.setRunning('child', true)
  assert.equal(totalPlays(), 0)
  app.setRunning('child', false)
  assert.equal(totalPlays(), 1)
  app.dispose()
})

test('subagent conversations stay silent when they finish', async () => {
  const app = await harness()
  app.setRunning('sub', true)
  app.setRunning('sub', false)
  assert.equal(totalPlays(), 0)
  app.dispose()
})

test('a precise subscription is not rung twice by the running fallback', async () => {
  const app = await harness()
  app.setRunning('main', true)
  app.bindings.main.emit(append(assistant(9, 10), turnEnd(9, 'completed', 11)))
  assert.equal(totalPlays(), 1)
  app.setRunning('main', false)
  assert.equal(totalPlays(), 1)
  app.dispose()
})

test('client runtime does not recursively retain when retain publishes the list synchronously', async () => {
  const app = await harness({ reentrantRetain: true })
  assert.equal(app.retainCalls, 1)
  app.dispose()
  assert.deepEqual(app.released, ['main'])
})

test('client runtime shows one autoplay warning after repeated failures', async () => {
  class BlockedAudio extends MockAudio {
    async play() { throw new Error('blocked') }
  }
  const app = await harness({ AudioConstructor: BlockedAudio })
  const overlay = app.registrations.find(row => row.name === 'shell.overlay')
  assert.ok(overlay)
  const { noticeStore } = overlay.inject()
  let notices = 0
  const off = noticeStore.subscribe(() => { if (noticeStore.getSnapshot()) notices += 1 })

  app.bindings.main.emit(append(assistant(2, 3), turnEnd(2, 'completed', 4)))
  await new Promise(resolve => setImmediate(resolve))
  app.bindings.main.emit(append(assistant(3, 5), turnEnd(3, 'completed', 6)))
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(notices, 1)
  assert.equal(noticeStore.getSnapshot(), true)
  off()
  app.dispose()
})
