# Credits

Assets, typography, and open-source foundations used by **NOCTURNE-09 — The Moon Devs**.

## Visual Assets (`public/images/`)

Four bespoke monochrome 35mm-style sci-fi stills generated specifically for this release page:

- `hero-lunar-relay.jpg` — Hero masked title texture & `2.39:1` teaser poster frame
- `still-01-corridor.jpg` — Storyboard still `01`: Corridor B — Observation Slit
- `still-02-console.jpg` — Storyboard still `02`: Telemetry Console — Echo Loop
- `still-03-horizon.jpg` — Storyboard still `03`: Tidal Horizon — Array 04

## Audio & Interactive Graphics

- **Web Audio Synth Engine (`src/lib/synthEngine.ts`):** Custom zero-dependency procedural synthesizer generating three loopable 60-second ambient cues in real time (`Relay Echo`, `Airlock Static`, `Tidal Horizon`).
- **Credits Card Export (`src/lib/creditsCard.ts`):** Client-side `1080×1350` monochrome PNG poster generator rendered via HTML5 `<canvas>`.
- **Teaser Reel Fallback (`components/release/TrailerModal.tsx`):** Procedural `2.39:1` animated `<canvas>` sequence synced to the Web Audio score.

## Typography (SIL Open Font License 1.1)

- **Stack Sans Headline** — Display typography ([Google Fonts](https://fonts.google.com/specimen/Stack+Sans+Headline))
- **Stack Sans Text** — Body typography ([Google Fonts](https://fonts.google.com/specimen/Stack+Sans+Text))
- **JetBrains Mono** — Metadata, timecodes, and credits indices ([Google Fonts](https://fonts.google.com/specimen/JetBrains+Mono))

## Base Template Attribution (MIT License)

Adapted from [`8bsite/film-festival-website-template`](https://github.com/8bsite/film-festival-website-template) (`nextjs/`), retaining its original MIT License in [LICENSE](./LICENSE).
