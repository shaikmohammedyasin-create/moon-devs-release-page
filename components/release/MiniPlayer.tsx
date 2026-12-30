'use client';

import { RELEASE } from '@/src/data/release';
import type { AudioPlayerState } from '@/src/hooks/useAudioPlayer';
import { formatTime } from '@/src/lib/synthEngine';

interface MiniPlayerProps {
  player: AudioPlayerState;
  visible: boolean;
  onJumpToPlayer: () => void;
}

export default function MiniPlayer({
  player,
  visible,
  onJumpToPlayer,
}: MiniPlayerProps) {
  return (
    <aside
      aria-label="Sticky score mini-player"
      aria-hidden={!visible}
      className={`fixed inset-x-0 bottom-0 z-40 transition-all duration-300 ease-out ${
        visible ? 'translate-y-0 opacity-100 visible' : 'translate-y-full opacity-0 invisible pointer-events-none'
      }`}
    >
      <div className="border-t border-white/15 bg-[#111114]/95 backdrop-blur-md pb-safe">
        {/* Thin top progress bar */}
        <div className="h-[2px] w-full bg-white/[0.08]">
          <div
            className="h-full bg-[#F5F5F7] transition-[width] duration-150"
            style={{ width: `${Math.min(100, player.progress * 100)}%` }}
          />
        </div>

        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-2.5 md:px-10">
          {/* Tap-to-scroll-back area */}
          <button
            type="button"
            onClick={onJumpToPlayer}
            className="flex min-w-0 flex-1 items-center gap-3 text-left cursor-pointer min-h-[44px]"
            aria-label="Scroll back to full score player"
          >
            <img
              src={RELEASE.heroImage.src}
              alt=""
              className="h-10 w-10 shrink-0 rounded-[4px] border border-white/10 object-cover grayscale"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-mono text-[10px] uppercase tracking-[0.14em] text-[#8E8E93]">
                {RELEASE.title} · {player.currentCue.number}
              </p>
              <p className="truncate font-display text-[15px] font-medium text-[#F5F5F7]">
                {player.currentCue.title}
              </p>
            </div>
          </button>

          {/* Micro waveform indicator + timestamp + Play/Pause */}
          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline font-mono text-[11px] text-[#8E8E93] tabular-nums">
              {formatTime(player.currentTime)} / {formatTime(player.duration)}
            </span>

            <div className="flex h-4 items-end gap-[2px]" aria-hidden="true">
              <span
                className={`w-[2px] bg-[#F5F5F7] origin-bottom transition-opacity ${
                  player.isPlaying ? 'h-full animate-micro-bar-1 opacity-100' : 'h-1.5 opacity-35'
                }`}
              />
              <span
                className={`w-[2px] bg-[#F5F5F7] origin-bottom transition-opacity ${
                  player.isPlaying ? 'h-full animate-micro-bar-2 opacity-100' : 'h-2.5 opacity-35'
                }`}
              />
              <span
                className={`w-[2px] bg-[#F5F5F7] origin-bottom transition-opacity ${
                  player.isPlaying ? 'h-full animate-micro-bar-3 opacity-100' : 'h-1.5 opacity-35'
                }`}
              />
            </div>

            <button
              type="button"
              onClick={player.togglePlay}
              aria-label={player.isPlaying ? 'Pause soundtrack' : 'Play soundtrack'}
              className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full bg-[#F5F5F7] text-[#08080A] hover:opacity-85 cursor-pointer"
            >
              {player.isPlaying ? (
                <svg width="12" height="14" viewBox="0 0 12 14" fill="currentColor" aria-hidden="true">
                  <rect x="1" y="1" width="3.5" height="12" rx="0.8" />
                  <rect x="7.5" y="1" width="3.5" height="12" rx="0.8" />
                </svg>
              ) : (
                <svg width="12" height="14" viewBox="0 0 12 14" fill="currentColor" className="ml-0.5" aria-hidden="true">
                  <path d="M1.5 1L11 7L1.5 13V1Z" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
