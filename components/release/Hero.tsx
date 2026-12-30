'use client';

import type { CSSProperties } from 'react';
import { RELEASE } from '@/src/data/release';

interface HeroProps {
  onWatchTrailer: () => void;
  onPlayScore: () => void;
  isScorePlaying: boolean;
}

export default function Hero({
  onWatchTrailer,
  onPlayScore,
  isScorePlaying,
}: HeroProps) {
  const heroVar = {
    '--hero-still': `url("${RELEASE.heroImage.src}")`,
  } as CSSProperties;

  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-x-clip border-b border-white/[0.09] pt-24 pb-10 md:pt-28 md:pb-14"
    >
      {/* Subtle atmospheric backdrop still faded deeply into obsidian */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <img
          src={RELEASE.heroImage.src}
          alt=""
          className="h-full w-full object-cover object-center opacity-[0.18] grayscale contrast-125 scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#08080A]/80 via-[#08080A]/55 to-[#08080A]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_38%,transparent_0%,#08080A_78%)]" />
      </div>

      {/* Top metadata bar */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 md:px-10">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.09] pb-4">
          <p className="font-mono-meta text-[#8E8E93]">
            SHORT FILM · {RELEASE.runtime} · {RELEASE.releaseMonthYear}
          </p>
          <div className="flex items-center gap-3 font-mono-meta text-[#8E8E93]">
            <span>[ {RELEASE.aspect.split(' ')[0]} ]</span>
            <span className="hidden sm:inline">[ {(RELEASE.audioFormat.split(' ')[0] ?? 'STEREO').toUpperCase()} ]</span>
          </div>
        </div>
      </div>

      {/* Signature Masked Film-Still Title */}
      <div className="relative z-10 mx-auto my-auto w-full max-w-[1440px] px-5 py-10 md:px-10 md:py-14">
        <p className="font-mono-meta text-[#8E8E93] mb-4 md:mb-6">
          [ {RELEASE.studio.toUpperCase()} — RELEASE 09 ]
        </p>

        <h1 className="sr-only">{RELEASE.title} — {RELEASE.format}</h1>
        <div
          aria-hidden="true"
          style={heroVar}
          className="select-none leading-[0.86] tracking-[-0.045em]"
        >
          <span
            className="hero-title-mask hero-title-stroke block text-[clamp(3.6rem,15.2vw,13.5rem)]"
          >
            {RELEASE.titlePrefix}
            <span className="inline-block text-[clamp(3.6rem,15.2vw,13.5rem)]">
              {RELEASE.titleSuffix}
            </span>
          </span>
        </div>

        <p className="mt-5 font-mono-meta text-[#8E8E93]">
          {RELEASE.format}
        </p>
      </div>

      {/* Bottom info & primary CTAs */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 md:px-10">
        <div className="grid grid-cols-1 gap-8 border-t border-white/[0.09] pt-6 md:grid-cols-12 md:items-end">
          <div className="md:col-span-6 lg:col-span-5">
            <p className="max-w-[56ch] text-[15px] leading-[1.6] text-[#F5F5F7]/90 md:text-[17px]">
              {RELEASE.logline}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 md:col-span-6 md:justify-end lg:col-span-7">
            <button
              type="button"
              onClick={onWatchTrailer}
              className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full bg-[#F5F5F7] px-7 font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-[#08080A] transition-opacity hover:opacity-85 cursor-pointer"
            >
              <svg width="11" height="12" viewBox="0 0 11 12" fill="currentColor" aria-hidden="true">
                <path d="M1 1.2L9.8 6L1 10.8V1.2Z" />
              </svg>
              Watch Trailer
            </button>

            <button
              type="button"
              onClick={onPlayScore}
              className={`inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-full border px-6 font-mono text-[11px] font-medium uppercase tracking-[0.16em] transition-colors cursor-pointer ${
                isScorePlaying
                  ? 'border-[#F5F5F7] bg-[#F5F5F7]/12 text-[#F5F5F7]'
                  : 'border-white/25 bg-transparent text-[#F5F5F7] hover:bg-white/[0.06]'
              }`}
            >
              {isScorePlaying ? (
                <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
                  <span className="w-[2px] h-full bg-[#F5F5F7] origin-bottom animate-micro-bar-1" />
                  <span className="w-[2px] h-full bg-[#F5F5F7] origin-bottom animate-micro-bar-2" />
                  <span className="w-[2px] h-full bg-[#F5F5F7] origin-bottom animate-micro-bar-3" />
                </span>
              ) : (
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                  <path d="M2 8h1.5M5.5 4.5v7M8.5 2.5v11M11.5 5v6M14 7.5v1" strokeLinecap="round" />
                </svg>
              )}
              {isScorePlaying ? 'Playing Score' : 'Play Score'}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
