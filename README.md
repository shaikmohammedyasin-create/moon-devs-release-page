# NOCTURNE-09 — The Moon Devs Flagship Release Page

A static, production-ready single release page for **The Moon Devs** (AI film & original sound studio), built with Next.js 16, React 19, TypeScript, and Tailwind CSS v4.

> **Live Demo:** https://nextjs-flame-sigma-y1i8zugvge.vercel.app  
> **GitHub Repo:** https://github.com/shaikmohammedyasin-create/moon-devs-release-page

## Studio Features

1. **Real Web Audio Synthesizer + Interactive Waveform Deck** (`src/lib/synthEngine.ts`): Zero external MP3 dependencies. Synthesizes a lush, loopable 60-second sci-fi ambient score in real time (detuned pad drone, pulsing sub-bass, crystalline arpeggio delay, radio static bed, sweeping low-pass filter) across 3 selectable cues (`Relay Echo`, `Airlock Static`, `Tidal Horizon`) with a click-and-drag `<canvas>` waveform scrubber, hover timestamp preview, volume/mute control, and `0.75×` / `1×` / `1.25×` speed toggle.
2. **Theater-Mode Trailer Modal**: Fullscreen dimmed cinema modal with `Esc` and backdrop close, focus return, and seamless switching between a real YouTube/Vimeo embed (configured in `src/data/release.ts`) and a built-in animated `2.39:1` canvas teaser reel synced to the live Web Audio score. Automatically pauses background score when an external video plays.
3. **Sticky Mobile Mini-Player Bar**: Uses `IntersectionObserver` on the main score section so it slides smoothly up when scrolled past on mobile (and on desktop when audio is actively playing), with cover thumbnail, animated micro waveform indicator, `>= 44×44px` Play/Pause target, top progress bar, tap-to-scroll-back, and safe-area inset padding.
4. **Press Kit / Share Drawer + Downloadable Credits Card (PNG)**: Responsive slide-over drawer (desktop) / bottom sheet (mobile) with one-click Copy Release Link + toast feedback, quick share links (X, WhatsApp, LinkedIn, Email), instant client-side `1080×1350` monochrome cinema **Credits Card (.PNG)** export via offscreen `<canvas>`, and downloadable **Press Sheet (.TXT / .JSON)**.
5. **Editorial Credits & "How It Was Made" AI Pipeline**: 1px-ruled credits ledger and monochrome pill-badge pipeline matrix (`Visual Generation`, `Motion & Camera`, `Score & Sound`, `Edit & Delivery`), driven from a single typed data file.

## Run Locally & Build

```bash
npm install
npm run dev
```

Build the static export (`out/`):

```bash
npm run build
```

Because `next.config.mjs` sets `output: 'export'` and `images: { unoptimized: true }`, the generated `out/` directory deploys cleanly to Vercel, Netlify, Cloudflare Pages, or GitHub Pages with zero backend, database, or API keys required.

## Swap In a New Release

All copy, specs, credits, streaming links, AI pipeline badges, storyboard stills, and synth cue parameters live in one typed file:

- `src/data/release.ts`

To launch a future drop:
1. Edit `RELEASE` inside `src/data/release.ts` (title, logline, runtime, cues, credits, links).
2. Replace images inside `public/images/` (`hero-lunar-relay.jpg`, `still-01-corridor.jpg`, `still-02-console.jpg`, `still-03-horizon.jpg`).
3. Optional: add a `youtubeId` or `vimeoId` in `RELEASE.trailer` to swap the built-in teaser reel for a hosted trailer embed.

## License & Attribution

MIT License — adapted from [`8bsite/film-festival-website-template`](https://github.com/8bsite/film-festival-website-template) (`nextjs/`), retaining its original MIT license in `LICENSE`.
