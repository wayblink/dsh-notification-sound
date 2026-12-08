# dsh-notification-sound

[English](README.md) · [简体中文](README.zh-CN.md)

[![version](https://img.shields.io/badge/version-0.1.0-4d6bfe)](./package.json) [![dsh](https://img.shields.io/badge/dsh-%E2%89%A5%200.2.2--rc.5-4d6bfe)](./package.json) [![node](https://img.shields.io/badge/node-%E2%89%A5%2020-339933)](./package.json) [![license](https://img.shields.io/badge/license-MIT-green)](LICENSE)

> A chime when the work is done, so a long run does not end in silence.

dsh-notification-sound is a DeepSeek Harness plugin that plays bundled sounds when a conversation completes, fails or is cancelled. Completion and failure get different sounds, and sessions you left running in the background still ring when they finish. Subagent work stays quiet.

![The plugin's settings row in Settings → General → Notification sounds](docs/images/notification.png)

*The plugin's settings and status panel in DSH: mute switch, a sound for completion, a sound for errors and cancellations, previews, and the last trigger.*

## Features

- **A different sound per outcome.** A short, soft completion sound when a turn finishes; a distinct, neutral sound when it fails or is cancelled.
- **Covers every main conversation, not just the visible one.** Switch to another Session or another application and the ones still running ring when they finish.
- **Quiet where it should be.** Subagent completions, tool steps, blocked or interrupted turns, max-token stops and replayed history stay silent.
- **Nine sounds ship with the plugin.** No download, no Dozo checkout, no extra service; pick one in Settings.
- **Preview before you commit.** Each selector has a preview button, and the row has a mute switch and a last-trigger status line.
- **Preferences persist and follow your account.** Stored through DSH's settings service and shared by authenticated browsers using the same settings document.
- **Forgiving about old preferences.** If a stored preference points at a sound a later release removed, it falls back to the default instead of failing to load.

## Install

Requires DeepSeek Harness `0.2.2-rc.5` or newer and Node.js 20+.

1. Clone this repository.
2. In DSH, open **Settings → Plugins → Add plugin** and pick the cloned directory.
3. Refresh the page, then open **Settings → General → Notification sounds**.

The plugin is not published to npm; DSH installs it from the directory. All WAV files are in the repository, so nothing else is needed.

## Usage

Open **Settings → General → Notification sounds**. The row gives you:

- an enabled/muted switch;
- a completion-sound selector;
- an issue-sound selector shared by failures and cancellations;
- a preview button for each sound.

### When it plays

| Situation | Sound |
| --- | --- |
| Focused Session: `completed` with visible assistant text | Completion |
| Focused Session: `error` or `aborted` | Issue |
| Another Session goes from running to finished | Completion (the reason is not available there) |
| Subagent finishes | Silent |
| A conversation already finished when the plugin loaded | Silent |
| Blocked, interrupted or max-token turns; tool-call and tool-result steps; history replayed on reconnect | Silent |

One completion never rings twice. Switching to another application keeps ringing as long as DSH is still running; if the application is fully suspended or quit, nothing plays.

### Browser autoplay

Browsers require one pointer or keyboard interaction with the page before the first playback. The plugin warms the selected audio after that interaction and shows a one-time warning if automatic playback is blocked. Each open page owns its listener, so two pages showing the same Host Session may each play once.

## Configuration

The Host entry is `notification-sound`. Its volatile fields are `enabled` (default `true`), `soundId` (default `abstract-sound4`), and `issueSoundId` (default `abstract-sound3`). Preferences go through DSH's settings service and are shared by authenticated browsers using the same settings document.

The default completion sound is `abstract-sound4` (shown as “Abstract sound 1”): short (about 1.08 seconds), soft attack, and more peak headroom than the animal sounds. The default issue sound is the distinct, neutral `abstract-sound3` (shown as “Abstract sound 3”). The three abstract sounds are renumbered `abstract-sound4 → 1`, `abstract-sound1 → 2`, `abstract-sound3 → 3` because the original assets have no `abstract-sound2`.

## Development

```bash
node --test
```

Layout: `index.js` (Host settings entry and the WAV route), `lib/audio.js` (playback and event filtering), `lib/sounds.js` (sound ids, preference normalization, completion events), `client.js` (the settings row and players), `sounds/` (the nine WAV files), `locale/` (Plugin Manager metadata), `test/` (Node test files).

## Assets and licensing

The plugin's own code is MIT licensed (see [LICENSE](LICENSE)).

The WAV files come from two sources, documented in [NOTICE.md](NOTICE.md):

- **Dozo set (eight files).** `abstract-sound1.wav`, `abstract-sound3.wav`, `abstract-sound4.wav`, `cow-mooing.wav`, `drum-hit.wav`, `horse-neigh-3.wav`, `phone-vibration.wav` and `rooster.wav` come from the Dozo project (`apps/web/public/sounds/`). Dozo records that they were migrated from CCCC with explicit authorization from their owner and developer for use in Dozo. No Dozo source code or styling is included.
- **Rubber duck (one file).** `rubber-duck.wav` is trimmed from “Rubber Duck Squeaker.ogg” by Dragonhawk12 on Wikimedia Commons, licensed CC BY-SA 4.0. It is a derivative work under CC BY-SA 4.0 and is not covered by this plugin's MIT license.

If you redistribute these assets outside this plugin, keep or obtain auditable authorization for the original audio.

## License

[MIT](LICENSE) — code only; see [Assets and licensing](#assets-and-licensing) for the sound files.
