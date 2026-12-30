'use client';

import { RELEASE, type StillFrame } from '@/src/data/release';

interface TrailerBandProps {
  onOpenTrailer: () => void;
  onSelectStill: (index: number) => void;
}

export default function TrailerBand({
  onOpenTrailer,
  onSelectStill,
}: TrailerBandProps) {
  return (
    <section
      id="film"
      className="scroll-mt-16 border-b border-white/[0.09] py-16 md:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Section header */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono-meta text-[#8E8E93] mb-2">[ PREVIEW & STILLS ]</p>
            <h2 className="font-display text-[clamp(1.75rem,3.6vw,3rem)] font-medium tracking-[-0.03em] text-[#F5F5F7]">
              {RELEASE.trailer.label}
            </h2>
          </div>
          <p className="font-mono-meta text-[#8E8E93]">
            [ {RELEASE.aspect.toUpperCase()} · {RELEASE.trailer.duration} ]
          </p>
        </div>

        {/* 2.39:1 Widescreen Interactive Poster Frame */}
        <button
          type="button"
          onClick={onOpenTrailer}
          aria-label={`Play ${RELEASE.title} trailer in theater mode`}
          className="group relative block w-full overflow-hidden rounded-[6px] border border-white/[0.09] bg-[#111114] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5F5F7]"
          style={{ aspectRatio: '2.39 / 1' }}
        >
          <img
            src={RELEASE.trailer.posterSrc}
            alt={RELEASE.trailer.posterAlt}
            className="h-full w-full object-cover object-center grayscale contrast-110 transition-transform duration-700 ease-out group-hover:scale-[1.025]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#08080A]/80 via-[#08080A]/20 to-[#08080A]/30 transition-opacity duration-300 group-hover:via-[#08080A]/10" />

          {/* Corner frame brackets */}
          <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-[#F5F5F7]/75">
            <span>REC ● 24FPS</span>
            <span>[ {RELEASE.runtime} ]</span>
          </div>

          {/* Center play affordance */}
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="inline-flex h-16 w-16 sm:h-20 sm:w-20 items-center justify-center rounded-full border border-white/40 bg-[#08080A]/65 text-[#F5F5F7] backdrop-blur-sm transition-all duration-300 group-hover:scale-105 group-hover:bg-[#F5F5F7] group-hover:text-[#08080A]">
              <svg width="20" height="22" viewBox="0 0 20 22" fill="currentColor" className="ml-1" aria-hidden="true">
                <path d="M2 1.5L18.5 11L2 20.5V1.5Z" />
              </svg>
            </span>
          </div>

          {/* Bottom caption */}
          <div className="absolute bottom-3 left-4 right-4 sm:bottom-5 sm:left-6 sm:right-6 flex items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-[#F5F5F7]/80">
                Theater Mode · Press to Play
              </p>
            </div>
            <span className="hidden sm:inline font-mono text-[11px] uppercase tracking-[0.16em] text-[#8E8E93] group-hover:text-[#F5F5F7] transition-colors">
              00:00 / {RELEASE.trailer.duration}
            </span>
          </div>
        </button>

        {/* 3-Frame Horizontal Storyboard Stills Strip */}
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
          {RELEASE.stills.map((still: StillFrame, idx: number) => (
            <button
              key={still.id}
              type="button"
              onClick={() => onSelectStill(idx)}
              aria-label={`Inspect still ${still.index}: ${still.title}`}
              className="group flex flex-col text-left cursor-pointer"
            >
              <div
                className="relative w-full overflow-hidden rounded-[4px] border border-white/[0.09] bg-[#111114]"
                style={{ aspectRatio: '2.39 / 1' }}
              >
                <img
                  src={still.src}
                  alt={still.alt}
                  className="h-full w-full object-cover object-center grayscale contrast-110 transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
                <div className="pointer-events-none absolute inset-0 bg-[#08080A]/0 transition-colors duration-300 group-hover:bg-[#08080A]/15" />
              </div>

              <div className="mt-3 flex items-baseline justify-between gap-3">
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#F5F5F7] group-hover:underline underline-offset-4">
                  [{still.index}] {still.title}
                </span>
                <span className="font-mono text-[10px] tracking-[0.12em] text-[#8E8E93] shrink-0 tabular-nums">
                  {still.timecode}
                </span>
              </div>
              <p className="mt-1.5 text-[13px] leading-[1.5] text-[#8E8E93]">
                {still.caption}
              </p>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
