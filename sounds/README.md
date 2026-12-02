# Notification sound assets

## Dozo set (eight files)

These WAV files come from the Dozo project (`apps/web/public/sounds/`) and were originally migrated there from the CCCC project.

Dozo's provenance note states that the assets were migrated from CCCC with explicit authorization from their owner and developer for use in Dozo. They are bundled here so the DSH plugin does not depend on a running Dozo checkout.

- `abstract-sound1.wav`, `abstract-sound3.wav`, `abstract-sound4.wav`
- `cow-mooing.wav`, `drum-hit.wav`, `horse-neigh-3.wav`, `phone-vibration.wav`, `rooster.wav`

If you redistribute these assets outside this plugin, keep or obtain auditable authorization for the original audio.

## Rubber duck from Wikimedia Commons

- `rubber-duck.wav` — trimmed from [File:Rubber Duck Squeaker.ogg](https://commons.wikimedia.org/wiki/File:Rubber_Duck_Squeaker.ogg) by Dragonhawk12, CC BY-SA 4.0. Segment 0.62–1.10 s, normalised to −3 dBFS with short fades.

It is a derivative work and stays under CC BY-SA 4.0; attribution is kept here and in `NOTICE.md`. It is not covered by this plugin's MIT license.

## Removed sounds

An earlier release shipped `duck-quack.wav`, first from the Dozo set and then replaced with a trimmed Pekin duck / mallard recording. Both were removed because the result did not sound like a duck; the settings default falls back automatically when a stored preference points at a removed id.
