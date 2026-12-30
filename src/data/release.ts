export interface ReleaseSpec {
  label: string;
  value: string;
}

export interface StillFrame {
  id: string;
  index: string;
  title: string;
  timecode: string;
  caption: string;
  src: string;
  alt: string;
}

export interface ScoreCue {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  durationSec: number;
  bpm: number;
  keyLabel: string;
  /** Synth parameters used by Web Audio engine */
  synth: {
    rootHz: number;
    chordRatios: number[];
    filterBaseHz: number;
    filterPeakHz: number;
    lfoRateHz: number;
    arpStepSec: number;
    arpNotes: number[];
    subPulseRateHz: number;
    noiseLevel: number;
    reverbMix: number;
    seed: number;
  };
}

export interface StreamingLink {
  id: string;
  name: string;
  meta: string;
  href: string;
}

export interface CreditItem {
  category: string;
  role: string;
  name: string;
  note?: string;
}

export interface PipelineGroup {
  category: string;
  tools: string[];
}

export interface ReleaseData {
  studio: string;
  studioTagline: string;
  title: string;
  titlePrefix: string;
  titleSuffix: string;
  format: string;
  releaseDate: string;
  releaseMonthYear: string;
  year: number;
  runtime: string;
  aspect: string;
  audioFormat: string;
  logline: string;
  shortDescription: string;
  canonicalUrl: string;
  heroImage: {
    src: string;
    alt: string;
  };
  trailer: {
    posterSrc: string;
    posterAlt: string;
    duration: string;
    label: string;
    /** Optional: add a YouTube video ID (e.g. "dQw4w9WgXcQ") or Vimeo ID to switch from built-in teaser reel to live embed */
    youtubeId?: string;
    vimeoId?: string;
    teaserCaption: string;
  };
  specs: ReleaseSpec[];
  stills: StillFrame[];
  score: {
    albumTitle: string;
    composerCredit: string;
    cues: ScoreCue[];
  };
  streamingLinks: StreamingLink[];
  credits: CreditItem[];
  aiPipeline: PipelineGroup[];
  pressContact: {
    email: string;
    pressNote: string;
  };
  footer: {
    baseTemplateName: string;
    baseTemplateUrl: string;
  };
}

/**
 * Single source of truth for THE MOON DEVS flagship release page.
 * To publish a future drop, edit only this file and swap images in /public/images/.
 */
export const RELEASE: ReleaseData = {
  studio: 'The Moon Devs',
  studioTagline: 'AI Film & Original Sound Studio',
  title: 'NOCTURNE-09',
  titlePrefix: 'NOCTURNE',
  titleSuffix: '-09',
  format: 'AI Sci-Fi Short Film + Original Score',
  releaseDate: 'January 2027',
  releaseMonthYear: 'JAN 2027',
  year: 2027,
  runtime: '07:42',
  aspect: '2.39:1 Anamorphic',
  audioFormat: 'Stereo / Spatial Mix',
  logline:
    'On a tidally locked lunar relay station, a maintenance engineer discovers the station’s decaying radio echoes are transmitting memories from a crew that hasn’t launched yet.',
  shortDescription:
    'NOCTURNE-09 is a 07:42 monochrome AI sci-fi short film and original synthesized score by The Moon Devs. Built for headphones and dark rooms.',
  canonicalUrl: 'https://nextjs-flame-sigma-y1i8zugvge.vercel.app',
  heroImage: {
    src: '/images/hero-lunar-relay.jpg',
    alt: 'A solitary lunar relay antenna dish towering over jagged monochrome craters in deep space',
  },
  trailer: {
    posterSrc: '/images/hero-lunar-relay.jpg',
    posterAlt: 'Widescreen 2.39:1 teaser poster of NOCTURNE-09 showing Relay Station 09 at lunar twilight',
    duration: '01:00',
    label: 'Official Teaser Reel',
    // Set youtubeId or vimeoId below to embed an external trailer; leave empty for the built-in animated canvas teaser reel.
    youtubeId: '',
    vimeoId: '',
    teaserCaption: 'Built-in 2.39:1 procedural teaser sequence synced to the Web Audio score.',
  },
  specs: [
    { label: 'RUNTIME', value: '07:42' },
    { label: 'ASPECT', value: '2.39:1' },
    { label: 'AUDIO', value: 'STEREO' },
    { label: 'RELEASE', value: 'JAN 2027' },
  ],
  stills: [
    {
      id: 'still-01',
      index: '01',
      title: 'Corridor B — Observation Slit',
      timecode: '01:18:04',
      caption: 'Relay Station 09 enters its 14-day night cycle as telemetry drift exceeds 4.2 milliseconds.',
      src: '/images/still-01-corridor.jpg',
      alt: 'Maintenance engineer standing in silhouette inside a narrow dark lunar station corridor looking out a frosted viewport',
    },
    {
      id: 'still-02',
      index: '02',
      title: 'Telemetry Console — Echo Loop',
      timecode: '04:06:19',
      caption: 'Phosphor waveforms resolve into human cadence inside a closed radio feedback loop.',
      src: '/images/still-02-console.jpg',
      alt: 'Close-up of a dark lunar radio telemetry desk with faint white oscilloscope waveforms reflecting on a helmet visor',
    },
    {
      id: 'still-03',
      index: '03',
      title: 'Tidal Horizon — Array 04',
      timecode: '06:51:12',
      caption: 'Eternal twilight across the far ridge where the station’s final transmission is logged.',
      src: '/images/still-03-horizon.jpg',
      alt: 'Expansive monochrome lunar crater ridge in permanent twilight with long shadows and a distant communications pylon',
    },
  ],
  score: {
    albumTitle: 'NOCTURNE-09 — Main Theme',
    composerCredit: 'Synthesized live via Web Audio · The Moon Devs Sound Lab',
    cues: [
      {
        id: 'cue-01',
        number: '01',
        title: 'Relay Echo',
        subtitle: 'Main Theme · A Minor',
        durationSec: 60,
        bpm: 64,
        keyLabel: 'A MIN',
        synth: {
          rootHz: 110.0, // A2
          chordRatios: [1, 1.1892, 1.4983, 1.7818], // Am7
          filterBaseHz: 240,
          filterPeakHz: 920,
          lfoRateHz: 0.08,
          arpStepSec: 1.875,
          arpNotes: [220, 261.63, 329.63, 392.0, 329.63, 293.66, 261.63, 196.0],
          subPulseRateHz: 0.25,
          noiseLevel: 0.028,
          reverbMix: 0.42,
          seed: 109,
        },
      },
      {
        id: 'cue-02',
        number: '02',
        title: 'Airlock Static',
        subtitle: 'Atmosphere · D Minor',
        durationSec: 60,
        bpm: 52,
        keyLabel: 'D MIN',
        synth: {
          rootHz: 73.42, // D2
          chordRatios: [1, 1.1892, 1.4983, 2.0], // Dm
          filterBaseHz: 160,
          filterPeakHz: 620,
          lfoRateHz: 0.05,
          arpStepSec: 2.5,
          arpNotes: [146.83, 220.0, 261.63, 174.61, 293.66, 220.0],
          subPulseRateHz: 0.16,
          noiseLevel: 0.055,
          reverbMix: 0.56,
          seed: 217,
        },
      },
      {
        id: 'cue-03',
        number: '03',
        title: 'Tidal Horizon',
        subtitle: 'End Credits · F Lydian',
        durationSec: 60,
        bpm: 76,
        keyLabel: 'F LYD',
        synth: {
          rootHz: 87.31, // F2
          chordRatios: [1, 1.2599, 1.4983, 1.8877], // Fmaj7
          filterBaseHz: 300,
          filterPeakHz: 1280,
          lfoRateHz: 0.11,
          arpStepSec: 1.25,
          arpNotes: [261.63, 329.63, 349.23, 392.0, 493.88, 392.0, 329.63, 293.66],
          subPulseRateHz: 0.34,
          noiseLevel: 0.018,
          reverbMix: 0.48,
          seed: 331,
        },
      },
    ],
  },
  streamingLinks: [
    {
      id: 'spotify',
      name: 'Spotify',
      meta: 'Original Score EP',
      href: 'https://open.spotify.com',
    },
    {
      id: 'apple-music',
      name: 'Apple Music',
      meta: 'Spatial Audio',
      href: 'https://music.apple.com',
    },
    {
      id: 'youtube',
      name: 'YouTube',
      meta: '4K Anamorphic Cut',
      href: 'https://www.youtube.com',
    },
    {
      id: 'soundcloud',
      name: 'SoundCloud',
      meta: 'Stems & Radio Edit',
      href: 'https://soundcloud.com',
    },
    {
      id: 'letterboxd',
      name: 'Letterboxd',
      meta: 'Log & Review',
      href: 'https://letterboxd.com',
    },
  ],
  credits: [
    {
      category: 'DIRECTION',
      role: 'Director & Story',
      name: 'The Moon Devs',
      note: 'Original concept & shot blocking',
    },
    {
      category: 'AI VISUALS',
      role: 'Visual Architecture & Lookdev',
      name: 'Moon Devs Image Unit',
      note: 'Monochrome silver-halide LUT pipeline',
    },
    {
      category: 'ORIGINAL SCORE',
      role: 'Composition & Synthesis',
      name: 'Moon Devs Sound Lab',
      note: 'Web Audio live ambient engine',
    },
    {
      category: 'SOUND DESIGN',
      role: 'Foley & Radio Telemetry',
      name: 'Signal Floor Studio',
      note: 'Sub-bass pulses & decaying shortwave bed',
    },
    {
      category: 'EDIT & GRADE',
      role: 'Assembly & Finishing',
      name: 'The Moon Devs Post',
      note: '2.39:1 DCP master · 35mm grain pass',
    },
    {
      category: 'STUDIO PRODUCER',
      role: 'Executive Production',
      name: 'The Moon Devs',
      note: 'Release 09 · Independent Drop',
    },
  ],
  aiPipeline: [
    {
      category: 'VISUAL GENERATION',
      tools: ['Diffusion Keyframes', 'Consistent Character Seed', 'Anamorphic Depth Maps', '35mm Grain Synthesis'],
    },
    {
      category: 'MOTION & CAMERA',
      tools: ['Image-to-Video Shots', 'Optical Flow Interpolation', 'Dolly & Pan Control', '24fps Cadence Lock'],
    },
    {
      category: 'SCORE & SOUND',
      tools: ['Procedural Web Audio Synth', 'Detuned Pad Architecture', 'Shortwave Static Bed', 'Convolution Space'],
    },
    {
      category: 'EDIT & DELIVERY',
      tools: ['Timeline Assembly', 'Monochrome Halide Grade', '2.39:1 Mastering', 'Static Web Distribution'],
    },
  ],
  pressContact: {
    email: 'press@themoondevs.studio',
    pressNote: 'High-resolution monochrome stills, cue sheet, and festival screener available on request.',
  },
  footer: {
    baseTemplateName: '8bsite/film-festival-website-template',
    baseTemplateUrl: 'https://github.com/8bsite/film-festival-website-template',
  },
};
