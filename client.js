/**
 * Browser half of dsh-notification-sound.
 *
 * Adds one General Settings row and plays distinct bundled sounds when a
 * main-view Session completes, fails, or is cancelled. Blocked, interrupted,
 * tool-step, and subagent outcomes stay silent.
 */
window.__ModuleLoader__.load({
  id: "dsh-notification-sound",
  factory(require) {
    const React = require("react");
    const h = React.createElement;
    const { useState, useSyncExternalStore } = React;

    const NS = "dsh-notification-sound";
    const SETTINGS_ENTRY_ID = "notification-sound";
    const ROUTE_BASE = "/dsh-notification-sound";
    const SOUND_IDS = [
      "abstract-sound4",
      "abstract-sound1",
      "abstract-sound3",
      "phone-vibration",
      "drum-hit",
      "horse-neigh-3",
      "rooster",
      "cow-mooing",
      "duck-quack",
      "rubber-duck",
    ];
    const DEFAULT_PREFERENCE = { enabled: true, soundId: "abstract-sound4", issueSoundId: "abstract-sound3" };

    const DICTS = {
      zh: {
        title: "提示音",
        description: "任何对话结束时播放提示音；子代理完成不响。",
        completionSoundLabel: "完成音效",
        issueSoundLabel: "异常音效",
        preview: "试听",
        previewCompletion: "试听完成音效",
        previewIssue: "试听异常音效",
        enabled: "已开启",
        muted: "已静音",
        saveFailed: "保存失败，请重试。",
        playbackBlocked: "浏览器暂时阻止了播放，请先与页面交互一次。",
        "status.idle": "最近触发：还没有收到结束事件",
        "status.completed": "最近触发：完成 {time}",
        "status.issue": "最近触发：报错或取消 {time}",
        "status.skipped": "最近触发：收到结束事件但按规则跳过 {time}",
        "sound.cow-mooing": "牛叫",
        "sound.horse-neigh-3": "马嘶",
        "sound.rooster": "鸡鸣",
        "sound.phone-vibration": "手机振动",
        "sound.drum-hit": "鼓点",
        "sound.abstract-sound1": "抽象音效 2",
        "sound.duck-quack": "鸭叫",
        "sound.rubber-duck": "橡皮鸭",
        "sound.abstract-sound3": "抽象音效 3",
        "sound.abstract-sound4": "抽象音效 1",
      },
      en: {
        title: "Notification sounds",
        description: "Play a sound when any conversation finishes; subagent completions stay silent.",
        completionSoundLabel: "Completion sound",
        issueSoundLabel: "Issue sound",
        preview: "Preview",
        previewCompletion: "Preview completion sound",
        previewIssue: "Preview issue sound",
        enabled: "Enabled",
        muted: "Muted",
        saveFailed: "Could not save the preference. Please try again.",
        playbackBlocked: "The browser blocked playback. Interact with the page once and try again.",
        "status.idle": "Last trigger: no turn end seen yet",
        "status.completed": "Last trigger: completed {time}",
        "status.issue": "Last trigger: failed or cancelled {time}",
        "status.skipped": "Last trigger: turn end seen but skipped {time}",
        "sound.cow-mooing": "Cow mooing",
        "sound.horse-neigh-3": "Horse neigh",
        "sound.rooster": "Rooster",
        "sound.phone-vibration": "Phone vibration",
        "sound.drum-hit": "Drum hit",
        "sound.abstract-sound1": "Abstract sound 2",
        "sound.duck-quack": "Duck quack",
        "sound.rubber-duck": "Rubber duck",
        "sound.abstract-sound3": "Abstract sound 3",
        "sound.abstract-sound4": "Abstract sound 1",
      },
    };

    const CSS = `
.dsh-ns-row {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px 0;
  border-bottom: 0.5px solid var(--dsw-alias-border-l2);
}
.dsh-ns-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 24px;
}
.dsh-ns-text {
  flex: 1;
  min-width: 0;
}
.dsh-ns-title {
  color: var(--dsw-alias-label-primary);
  font-size: 14px;
  line-height: 20px;
}
.dsh-ns-description {
  margin-top: 4px;
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.dsh-ns-controls {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  width: 100%;
}
.dsh-ns-sound {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  width: 100%;
}
.dsh-ns-sound-label {
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
}
.dsh-ns-sound-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}
.dsh-ns-switch {
  box-sizing: border-box;
  position: relative;
  flex: none;
  width: 36px;
  height: 20px;
  margin-top: 0;
  padding: 2px;
  border: 0;
  border-radius: 10px;
  background: var(--dsw-alias-border-l3);
  cursor: pointer;
}
.dsh-ns-switch[aria-checked="true"] {
  background: var(--dsw-alias-brand-primary);
}
.dsh-ns-switch:disabled {
  cursor: default;
  opacity: 0.5;
}
.dsh-ns-switch:focus-visible,
.dsh-ns-select:focus-visible,
.dsh-ns-preview:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
.dsh-ns-thumb {
  display: block;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--dsw-alias-label-primary-foreground);
  transition: transform 120ms ease;
}
.dsh-ns-switch[aria-checked="true"] .dsh-ns-thumb {
  transform: translateX(16px);
}
.dsh-ns-select,
.dsh-ns-preview {
  height: 36px;
  box-sizing: border-box;
  border: 0;
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-module-platform);
  color: var(--dsw-alias-label-primary);
  font: inherit;
  font-size: 14px;
  line-height: 22px;
}
.dsh-ns-select {
  flex: 1;
  min-width: 0;
  max-width: none;
  padding: 0 28px 0 12px;
}
.dsh-ns-preview {
  padding: 0 12px;
  cursor: pointer;
}
.dsh-ns-select:disabled,
.dsh-ns-preview:disabled {
  cursor: default;
  opacity: 0.5;
}
@media (hover: hover) {
  .dsh-ns-select:not(:disabled):hover,
  .dsh-ns-preview:not(:disabled):hover {
    background: var(--dsw-alias-interactive-bg-hover);
  }
}
.dsh-ns-select:not(:disabled):active,
.dsh-ns-preview:not(:disabled):active {
  background: var(--dsw-alias-interactive-bg-active);
}
.dsh-ns-status {
  margin-top: 4px;
  color: var(--dsw-alias-label-tertiary);
  font-size: 12px;
  line-height: 18px;
}
.dsh-ns-error {
  margin-top: 6px;
  color: var(--dsw-alias-state-error-primary);
  font-size: 12px;
  line-height: 18px;
}
.dsh-ns-toast {
  position: fixed;
  left: 50%;
  bottom: 24px;
  z-index: 1000;
  max-width: min(480px, calc(100vw - 32px));
  box-sizing: border-box;
  padding: 10px 14px;
  border: 0.5px solid var(--dsw-alias-border-l2);
  border-radius: var(--dsw-radius-md);
  background: var(--dsw-alias-bg-overlay);
  color: var(--dsw-alias-state-error-primary);
  font-size: 13px;
  line-height: 19px;
  pointer-events: none;
  transform: translateX(-50%);
}
@media (max-width: 767px) {
  .dsh-ns-row {
    align-items: flex-start;
    flex-direction: column;
    gap: 10px;
  }
  .dsh-ns-controls {
    width: 100%;
    grid-template-columns: 1fr;
    gap: 10px;
  }
  .dsh-ns-switch {
    margin-top: 0;
  }
  .dsh-ns-sound {
    width: 100%;
  }
  .dsh-ns-select {
    flex: 1;
    max-width: none;
  }
}
@media (prefers-reduced-motion: reduce) {
  .dsh-ns-thumb { transition: none; }
}
`;

    function normalizePreference(value) {
      const record = value && typeof value === "object" ? value : {};
      return {
        enabled: typeof record.enabled === "boolean" ? record.enabled : DEFAULT_PREFERENCE.enabled,
        soundId: SOUND_IDS.includes(record.soundId) ? record.soundId : DEFAULT_PREFERENCE.soundId,
        issueSoundId: SOUND_IDS.includes(record.issueSoundId) ? record.issueSoundId : DEFAULT_PREFERENCE.issueSoundId,
      };
    }

    function samePreference(left, right) {
      return left.enabled === right.enabled
        && left.soundId === right.soundId
        && left.issueSoundId === right.issueSoundId;
    }

    function createAudioCache() {
      const cache = new Map();
      const warming = new Map();
      let disposed = false;
      const AudioConstructor = globalThis.Audio;

      function audioFor(soundId) {
        if (disposed || typeof AudioConstructor !== "function") return undefined;
        const cached = cache.get(soundId);
        if (cached) return cached;
        const audio = new AudioConstructor(`${ROUTE_BASE}/${soundId}.wav`);
        audio.preload = "auto";
        audio.load?.();
        cache.set(soundId, audio);
        return audio;
      }

      function prime(soundId = DEFAULT_PREFERENCE.soundId) {
        audioFor(soundId);
      }

      function warm(soundId) {
        const current = warming.get(soundId);
        if (current) return current;
        const audio = audioFor(soundId);
        if (!audio) return Promise.resolve(false);
        const task = (async () => {
          const muted = audio.muted;
          try {
            audio.muted = true;
            await audio.play();
            audio.pause();
            audio.currentTime = 0;
            return true;
          } catch {
            audio.load?.();
            return false;
          } finally {
            audio.muted = muted;
            warming.delete(soundId);
          }
        })();
        warming.set(soundId, task);
        return task;
      }

      async function play(soundId) {
        const audio = audioFor(soundId);
        if (!audio) return false;
        try {
          if (!audio.paused) audio.pause();
          audio.currentTime = 0;
          await audio.play();
          return true;
        } catch {
          return false;
        }
      }

      function dispose() {
        disposed = true;
        for (const audio of cache.values()) {
          audio.pause?.();
          audio.removeAttribute?.("src");
          audio.load?.();
        }
        cache.clear();
        warming.clear();
      }

      return { prime, warm, play, dispose };
    }

    function PlaybackNotice({ t, noticeStore }) {
      const visible = useSyncExternalStore(
        noticeStore.subscribe,
        noticeStore.getSnapshot,
        noticeStore.getSnapshot,
      );
      if (!visible) return null;
      return h("div", { className: "dsh-ns-toast", role: "status", "aria-live": "polite" }, t("playbackBlocked"));
    }

    function SoundPicker({ id, label, previewLabel, value, disabled, onChange, onPreview, t }) {
      return h("div", { className: "dsh-ns-sound" },
        h("label", { className: "dsh-ns-sound-label", htmlFor: id }, label),
        h("div", { className: "dsh-ns-sound-controls" },
          h("select", {
            id,
            className: "dsh-ns-select",
            "aria-describedby": "dsh-ns-description",
            value,
            disabled,
            onChange: event => onChange(event.target.value),
          }, SOUND_IDS.map(soundId => h("option", { key: soundId, value: soundId }, t(`sound.${soundId}`)))),
          h("button", {
            type: "button",
            className: "dsh-ns-preview",
            "aria-label": previewLabel,
            "aria-describedby": "dsh-ns-description",
            disabled,
            onClick: onPreview,
          }, t("preview")),
        ),
      );
    }

    function NotificationSoundRow({ t, preferenceStore, statusStore, updatePreference, previewSound }) {
      const preference = useSyncExternalStore(
        preferenceStore.subscribe,
        preferenceStore.getSnapshot,
        preferenceStore.getSnapshot,
      );
      const lastOutcome = useSyncExternalStore(
        statusStore.subscribe,
        statusStore.getSnapshot,
        statusStore.getSnapshot,
      );
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState("");
      const statusText = lastOutcome.kind === "idle"
        ? t("status.idle")
        : t(`status.${lastOutcome.kind}`, { time: new Date(lastOutcome.at).toLocaleTimeString() });

      async function change(patch, previewKind) {
        setBusy(true);
        setError("");
        try {
          const saved = await updatePreference(patch);
          if (!saved) {
            setError(t("saveFailed"));
            return;
          }
          if (previewKind) {
            const played = await previewSound(previewKind);
            if (!played) setError(t("playbackBlocked"));
          }
        } catch {
          setError(t("saveFailed"));
        } finally {
          setBusy(false);
        }
      }

      return h("div", { className: "dsh-ns-row" },
        h("div", { className: "dsh-ns-heading" },
          h("div", { className: "dsh-ns-text" },
            h("div", { className: "dsh-ns-title", id: "dsh-ns-title" }, t("title")),
            h("div", { className: "dsh-ns-description", id: "dsh-ns-description" }, t("description")),
            h("div", { className: "dsh-ns-status" }, statusText),
            error ? h("div", { className: "dsh-ns-error", id: "dsh-ns-error", role: "alert" }, error) : null,
          ),
          h("button", {
            type: "button",
            role: "switch",
            className: "dsh-ns-switch",
            "aria-checked": preference.enabled,
            "aria-label": t("title"),
            "aria-describedby": "dsh-ns-description",
            disabled: busy,
            onClick: () => { void change({ enabled: !preference.enabled }) },
          }, h("span", { className: "dsh-ns-thumb" })),
        ),
        h("div", {
          className: "dsh-ns-controls",
          role: "group",
          "aria-labelledby": "dsh-ns-title",
          "aria-describedby": error ? "dsh-ns-description dsh-ns-error" : "dsh-ns-description",
          "aria-busy": busy,
        },
          h(SoundPicker, {
            id: "dsh-ns-completion-sound",
            label: t("completionSoundLabel"),
            previewLabel: t("previewCompletion"),
            value: preference.soundId,
            disabled: busy || !preference.enabled,
            onChange: value => { void change({ soundId: value }, "completion") },
            onPreview: () => { void change({}, "completion") },
            t,
          }),
          h(SoundPicker, {
            id: "dsh-ns-issue-sound",
            label: t("issueSoundLabel"),
            previewLabel: t("previewIssue"),
            value: preference.issueSoundId,
            disabled: busy || !preference.enabled,
            onChange: value => { void change({ issueSoundId: value }, "issue") },
            onPreview: () => { void change({}, "issue") },
            t,
          }),
        ),
      );
    }

    return {
      inject: ["slots", "locale", "remote", "configForms", "sessions"],
      apply(ctx) {
        ctx.effect(() => {
          const style = document.createElement("style");
          style.dataset.dshNotificationSound = "";
          style.textContent = CSS;
          document.head.appendChild(style);
          return () => style.remove();
        }, "dsh-notification-sound: styles");

        ctx.effect(() => ctx.locale.register(NS, DICTS), "dsh-notification-sound: dictionaries");

        ctx.effect(() => {
          const audio = createAudioCache();
          audio.prime(DEFAULT_PREFERENCE.soundId);
          audio.prime(DEFAULT_PREFERENCE.issueSoundId);
          const unlock = () => {
            void audio.warm(preference.soundId);
            void audio.warm(preference.issueSoundId);
          };
          window.addEventListener("pointerdown", unlock, { once: true, passive: true });
          window.addEventListener("keydown", unlock, { once: true });

          const form = ctx.configForms.get(SETTINGS_ENTRY_ID);
          let preference = { ...DEFAULT_PREFERENCE };
          let settingsReady = false;
          const listeners = new Set();
          const preferenceStore = {
            getSnapshot: () => preference,
            subscribe(listener) {
              listeners.add(listener);
              return () => listeners.delete(listener);
            },
          };
          const publish = next => {
            if (samePreference(preference, next)) return;
            preference = next;
            audio.prime(next.soundId);
            audio.prime(next.issueSoundId);
            for (const listener of listeners) listener();
          };
          const syncForm = () => {
            const snapshot = form.getSnapshot();
            if (snapshot.status === "ready" && snapshot.value !== undefined) {
              settingsReady = true;
              publish(normalizePreference(snapshot.value));
            } else {
              settingsReady = false;
            }
          };
          const offForm = form.subscribe(syncForm);
          syncForm();

          const updatePreference = async patch => {
            const next = normalizePreference({ ...preference, ...patch });
            const snapshot = form.getSnapshot();
            if (snapshot.status !== "ready" || !snapshot.writable) {
              syncForm();
              return false;
            }
            const ops = [];
            if (next.enabled !== preference.enabled) ops.push({ op: "set", path: ["enabled"], value: next.enabled });
            if (next.soundId !== preference.soundId) ops.push({ op: "set", path: ["soundId"], value: next.soundId });
            if (next.issueSoundId !== preference.issueSoundId) ops.push({ op: "set", path: ["issueSoundId"], value: next.issueSoundId });
            if (ops.length === 0) return true;
            const saved = await form.mutate(ops);
            if (saved) publish(next);
            else syncForm();
            return saved;
          };

          let playbackWarningShown = false;
          let noticeVisible = false;
          let noticeTimer;
          const noticeListeners = new Set();
          const noticeStore = {
            getSnapshot: () => noticeVisible,
            subscribe(listener) {
              noticeListeners.add(listener);
              return () => noticeListeners.delete(listener);
            },
          };
          const publishNotice = visible => {
            if (noticeVisible === visible) return;
            noticeVisible = visible;
            for (const listener of noticeListeners) listener();
          };
          const showPlaybackWarning = () => {
            if (playbackWarningShown) return;
            playbackWarningShown = true;
            publishNotice(true);
            clearTimeout(noticeTimer);
            noticeTimer = setTimeout(() => publishNotice(false), 6000);
          };
          const previewSound = async kind => {
            const soundId = kind === "issue" ? preference.issueSoundId : preference.soundId;
            const played = await audio.play(soundId);
            if (played) {
              playbackWarningShown = false;
              clearTimeout(noticeTimer);
              publishNotice(false);
            }
            return played;
          };
          const playCompleted = async () => {
            const played = await audio.play(preference.soundId);
            if (played) {
              playbackWarningShown = false;
              clearTimeout(noticeTimer);
              publishNotice(false);
            } else {
              showPlaybackWarning();
            }
          };
          const playIssue = async () => {
            const played = await audio.play(preference.issueSoundId);
            if (played) {
              playbackWarningShown = false;
              clearTimeout(noticeTimer);
              publishNotice(false);
            } else {
              showPlaybackWarning();
            }
          };

          const sessionRecords = new Map();
          const pendingIds = new Set();
          let lastOutcome = { kind: "idle", at: 0 };
          const statusListeners = new Set();
          const statusStore = {
            getSnapshot: () => lastOutcome,
            subscribe(listener) {
              statusListeners.add(listener);
              return () => statusListeners.delete(listener);
            },
          };
          const reportOutcome = kind => {
            lastOutcome = { kind, at: Date.now() };
            for (const listener of statusListeners) listener();
          };
          const disposeSessionRecord = record => {
            if (record.disposed) return;
            record.disposed = true;
            record.off?.();
            record.reference.release();
          };
          const consumeSessionChange = (record, change, allowPlay = true) => {
            if (change?.kind !== "append" && change?.kind !== "replace") return undefined;
            if (!Array.isArray(change.entries)) return undefined;
            let outcome;
            for (const entry of change.entries) {
              if (entry?.type !== "event") continue;
              const event = entry.event;
              const seq = Number(event?.seq);
              if (!Number.isFinite(seq) || seq <= record.lastSeq) continue;
              record.lastSeq = seq;
              if (event.type === "assistant/message") {
                const content = event.data?.message?.content;
                if (Array.isArray(content) && content.some(block => block?.type === "text" && typeof block.text === "string" && block.text.trim().length > 0)) {
                  record.visibleTurns.add(event.data.turn);
                }
                continue;
              }
              if (event.type !== "turn/end") continue;
              const turn = event.data?.turn;
              const reasonKind = event.data?.reason?.kind;
              if (reasonKind === "completed" && record.visibleTurns.has(turn)) {
                outcome = "completed";
                if (allowPlay) reportOutcome("completed");
              } else if (reasonKind === "error" || reasonKind === "aborted") {
                if (outcome === undefined) outcome = "issue";
                if (allowPlay) reportOutcome("issue");
              } else if (allowPlay) {
                reportOutcome("skipped");
              }
              record.visibleTurns.delete(turn);
            }
            return allowPlay ? outcome : undefined;
          };
          /**
           * Every non-subagent conversation that finishes rings, even when it is
           * not the one on screen. Sessions with a precise turn/end subscription
           * above are skipped here so one completion never rings twice.
           */
          const runningBySession = new Map();
          const syncRunning = () => {
            const list = ctx.sessions.list.getSnapshot();
            const seen = new Set();
            for (const row of Object.values(list.byId)) {
              if (row?.origin === "subagent") continue;
              const id = row?.id;
              if (typeof id !== "string") continue;
              seen.add(id);
              const previous = runningBySession.get(id);
              runningBySession.set(id, row.running === true);
              if (previous !== true || row.running !== false) continue;
              if (sessionRecords.has(id)) continue;
              reportOutcome("completed");
              if (settingsReady && preference.enabled) void playCompleted();
            }
            for (const id of runningBySession.keys()) {
              if (!seen.has(id)) runningBySession.delete(id);
            }
          };
          const syncSessions = () => {
            const list = ctx.sessions.list.getSnapshot();
            const mainIds = new Set(
              Object.values(list.byId)
                .filter(row => Number(row?.retainedBy?.mainView ?? 0) > 0)
                .map(row => row.id),
            );
            for (const [id, record] of sessionRecords) {
              if (mainIds.has(id)) continue;
              disposeSessionRecord(record);
              sessionRecords.delete(id);
            }
            for (const id of mainIds) {
              if (sessionRecords.has(id) || pendingIds.has(id)) continue;
              pendingIds.add(id);
              let reference;
              try {
                reference = ctx.sessions.retain(id, { source: "notificationSound" });
              } catch {
                pendingIds.delete(id);
                continue;
              }
              const record = {
                reference,
                binding: undefined,
                off: undefined,
                disposed: false,
                baselineSeen: false,
                lastSeq: -1,
                visibleTurns: new Set(),
              };
              sessionRecords.set(id, record);
              pendingIds.delete(id);
              const attach = binding => {
                if (record.disposed || record.off !== undefined || !binding?.eventSource) return;
                record.binding = binding;
                record.off = binding.eventSource.subscribe(() => {
                  const change = binding.eventSource.getSnapshot().change;
                  if (!record.baselineSeen) {
                    if (change?.kind === "replace") {
                      consumeSessionChange(record, change, false);
                      record.baselineSeen = true;
                      return;
                    }
                    if (change?.kind === "append") record.baselineSeen = true;
                  }
                  const outcome = consumeSessionChange(record, change, true);
                  if (outcome && settingsReady && preference.enabled) {
                    void (outcome === "completed" ? playCompleted() : playIssue());
                  }
                });
                const initial = binding.eventSource.getSnapshot();
                if (initial.entries.length > 0) {
                  consumeSessionChange(record, { kind: "replace", entries: initial.entries }, false);
                  record.baselineSeen = true;
                }
              };
              // The generation may not expose its binding yet; fall back to `ready`.
              try {
                attach(reference.binding);
              } catch {
                // Treated as not ready; the `ready` path below attaches instead.
              }
              void Promise.resolve(reference.ready).then(binding => {
                if (record.disposed || sessionRecords.get(id) !== record) return;
                attach(binding);
              }).catch(() => {
                disposeSessionRecord(record);
                if (sessionRecords.get(id) === record) sessionRecords.delete(id);
              });
            }
            syncRunning();
          };
          const offSessions = ctx.sessions.list.subscribe(syncSessions);
          syncSessions();

          const offSlots = ctx.slots.inject("settings.general.item", () => ctx.slots.register({
            name: "settings.general.item",
            id: "notification-sound",
            order: 12,
            locale: NS,
            inject: () => ({ preferenceStore, statusStore, updatePreference, previewSound }),
          }, NotificationSoundRow));
          const offOverlay = ctx.slots.inject("shell.overlay", () => ctx.slots.register({
            name: "shell.overlay",
            id: "notification-sound/notice",
            locale: NS,
            inject: () => ({ noticeStore }),
          }, PlaybackNotice));

          return () => {
            clearTimeout(noticeTimer);
            offOverlay?.();
            offSlots?.();
            offSessions();
            for (const record of sessionRecords.values()) disposeSessionRecord(record);
            sessionRecords.clear();
            pendingIds.clear();
            offForm();
            window.removeEventListener("pointerdown", unlock);
            window.removeEventListener("keydown", unlock);
            audio.dispose();
          };
        }, "dsh-notification-sound: runtime");
      },
    };
  },
});
