# dsh-notification-sound

DeepSeek Harness plugin: plays distinct bundled sounds when a main conversation completes, fails, or is cancelled.

English | [中文](README.zh.md)

## Install

Requires DeepSeek Harness `0.2.2-rc.5` or newer.

1. Clone this repository.
2. In DSH Desktop, open **Settings → Plugins → Add plugin** and pick the cloned directory.
3. Refresh the page and open **Settings → General → Notification sounds**.

The plugin ships its own WAV files, so no extra download or Dozo checkout is needed.

## Use

Open **Settings → General → Notification sounds**. The row provides:

- an enabled/muted switch;
- a completion-sound selector;
- an issue-sound selector shared by failures and cancellations;
- a preview button for each sound.

The default completion sound is `abstract-sound4` (shown as “Abstract sound 1”): it is short (about 1.08 seconds), has a soft attack, and leaves more peak headroom than the animal sounds. The default issue sound is the distinct, neutral `abstract-sound3` (shown as “Abstract sound 3”). The three abstract sounds are renumbered `abstract-sound4 → 1`, `abstract-sound1 → 2`, `abstract-sound3 → 3` because the original assets have no `abstract-sound2`. All nine WAV files ship with the plugin, so Dozo does not need to be installed or running. If a stored preference points at a sound that a later release removed, it falls back to the default instead of failing to load.

## When it plays

Every non-subagent conversation can ring, not only the one on screen:

- the focused Session uses precise events: `completed` with visible assistant text plays the completion sound, `error` / `aborted` plays the issue sound;
- other Sessions, including ones left running after you switch away or switch applications, ring when their state goes from running to finished, playing the completion sound because the reason is not available there;
- subagent finishes stay silent so delegated work does not interrupt you;
- conversations that were already finished when the plugin loaded are not replayed, and one completion never rings twice.

It intentionally stays silent for:

- blocked, interrupted, or max-token turns;
- tool-call and tool-result steps;
- subagent completions;
- historical events loaded during reconnect or replay.

Switching to another application keeps ringing as long as DSH is still running. If the application is fully suspended or quit, nothing plays.

Browser autoplay policies require one pointer or keyboard interaction with the page before the first playback. The plugin warms the selected audio after that interaction and shows a one-time warning if automatic playback is blocked. Each open page owns its listener, so two pages showing the same Host Session may each play once.

## Configuration

The Host entry is `notification-sound`. Its volatile fields are `enabled` (default `true`), `soundId` (default `abstract-sound4`), and `issueSoundId` (default `abstract-sound3`). Preferences are stored through DSH's settings service and shared by authenticated browsers using the same settings document.

## Asset provenance

The WAV files come from the Dozo project (`apps/web/public/sounds/`). Dozo's provenance note says they were migrated from CCCC with explicit authorization from the owner and developer for use in Dozo. No Dozo source code or styling is included. If you redistribute these assets outside this plugin, keep or obtain auditable authorization for the original audio.
