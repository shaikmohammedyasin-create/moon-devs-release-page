'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { RELEASE } from '@/src/data/release';
import type { AudioPlayerState } from '@/src/hooks/useAudioPlayer';
import { formatTime, generateWaveformBars } from '@/src/lib/synthEngine';

interface ScorePlayerProps {
  player: AudioPlayerState;
  sectionRef: React.RefObject<HTMLElement | null>;
}

const SPEEDS = [0.75, 1, 1.25] as const;

export default function ScorePlayer({ player, sectionRef }: ScorePlayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef(false);
  const [hoverRatio, setHoverRatio] = useState<number | null>(null);

  const bars = useMemo(
    () => generateWaveformBars(player.currentCue.synth.seed, 92),
    [player.currentCue.synth.seed]
  );

  // Draw interactive canvas waveform with live progress + real-time amplitude response
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;

    const render = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(240, Math.floor(rect.width));
      const height = 112;

      if (canvas.width !== width * dpr || canvas.height !== height * dpr) {
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const barCount = bars.length;
      const gap = width < 480 ? 2 : 3;
      const barWidth = Math.max(2, (width - gap * (barCount - 1)) / barCount);
      const centerY = height / 2;
      const maxBarH = height * 0.84;

      const freqs = player.isPlaying ? player.getFrequencyLevels() : null;
      const progress = player.progress;

      for (let i = 0; i < barCount; i++) {
        const baseAmp = bars[i] ?? 0.25;
        let reactiveBoost = 0;
        if (freqs && freqs.length > 0) {
          const bin = Math.floor((i / barCount) * Math.min(freqs.length, 48));
          reactiveBoost = ((freqs[bin] ?? 0) / 255) * 0.28;
        }
        const amp = Math.min(1, baseAmp + reactiveBoost);
        const h = Math.max(4, amp * maxBarH);
        const x = i * (barWidth + gap);
        const y = centerY - h / 2;
        const barRatio = i / barCount;

        const isPlayed = barRatio <= progress;
        const isHovered =
          hoverRatio !== null &&
          ((hoverRatio > progress && barRatio > progress && barRatio <= hoverRatio) ||
            (hoverRatio < progress && barRatio < progress && barRatio >= hoverRatio));

        if (isPlayed) {
          ctx.fillStyle = '#F5F5F7';
        } else if (isHovered) {
          ctx.fillStyle = 'rgba(245, 245, 247, 0.45)';
        } else {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
        }

        const radius = Math.min(2, barWidth / 2);
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, h, radius);
        ctx.fill();
      }

      // Playhead vertical hairline
      const headX = Math.max(1, Math.min(width - 1, progress * width));
      ctx.fillStyle = '#F5F5F7';
      ctx.fillRect(headX - 0.75, 4, 1.5, height - 8);

      // Hover scrub line
      if (hoverRatio !== null) {
        const hx = Math.max(1, Math.min(width - 1, hoverRatio * width));
        ctx.fillStyle = 'rgba(245, 245, 247, 0.35)';
        ctx.fillRect(hx - 0.5, 8, 1, height - 16);
      }

      if (player.isPlaying) {
        animId = requestAnimationFrame(render);
      }
    };

    render();
    const onResize = () => {
      if (!player.isPlaying) render();
    };
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      if (animId) cancelAnimationFrame(animId);
    };
  }, [bars, hoverRatio, player, player.isPlaying, player.progress]);

  const ratioFromClientX = (clientX: number): number => {
    const el = containerRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    player.seek(ratioFromClientX(e.clientX));
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const ratio = ratioFromClientX(e.clientX);
    setHoverRatio(ratio);
    if (isDraggingRef.current) {
      player.seek(ratio);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDraggingRef.current) {
      isDraggingRef.current = false;
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      player.seek(Math.min(1, player.progress + 0.05));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      player.seek(Math.max(0, player.progress - 0.05));
    } else if (e.key === ' ') {
      e.preventDefault();
      player.togglePlay();
    }
  };

  return (
    <section
      id="score"
      ref={sectionRef}
      className="scroll-mt-16 border-b border-white/[0.09] py-16 md:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono-meta text-[#8E8E93] mb-2">[ ORIGINAL SCORE ]</p>
            <h2 className="font-display text-[clamp(1.75rem,3.6vw,3rem)] font-medium tracking-[-0.03em] text-[#F5F5F7]">
              {RELEASE.score.albumTitle}
            </h2>
          </div>
          <p className="font-mono-meta text-[#8E8E93]">
            [ WEB AUDIO SYNTH · {player.currentCue.keyLabel} · {player.currentCue.bpm} BPM ]
          </p>
        </div>

        {/* Full-width Studio Audio Deck */}
        <div className="rounded-[8px] border border-white/[0.09] bg-[#111114] p-5 sm:p-7 md:p-9">
          {/* Top row: play control, active cue info, timecode */}
          <div className="flex flex-wrap items-center justify-between gap-5 border-b border-white/[0.09] pb-6">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={player.togglePlay}
                aria-label={player.isPlaying ? 'Pause soundtrack' : 'Play soundtrack'}
                className="inline-flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#F5F5F7] text-[#08080A] transition-transform hover:scale-[1.04] active:scale-[0.98] cursor-pointer"
              >
                {player.isPlaying ? (
                  <svg width="16" height="18" viewBox="0 0 16 18" fill="currentColor" aria-hidden="true">
                    <rect x="2" y="1" width="4" height="16" rx="1" />
                    <rect x="10" y="1" width="4" height="16" rx="1" />
                  </svg>
                ) : (
                  <svg width="16" height="18" viewBox="0 0 16 18" fill="currentColor" className="ml-1" aria-hidden="true">
                    <path d="M2 1.2L15 9L2 16.8V1.2Z" />
                  </svg>
                )}
              </button>

              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8E8E93]">
                  CUE {player.currentCue.number} · {player.currentCue.subtitle}
                </p>
                <p className="mt-0.5 font-display text-2xl font-medium tracking-[-0.02em] text-[#F5F5F7]">
                  {player.currentCue.title}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 font-mono text-sm tracking-[0.08em] text-[#F5F5F7] tabular-nums">
              <span>{formatTime(player.currentTime)}</span>
              <span className="text-[#8E8E93]">/</span>
              <span className="text-[#8E8E93]">{formatTime(player.duration)}</span>
            </div>
          </div>

          {/* Interactive Canvas Waveform Scrubber */}
          <div className="relative py-7">
            {hoverRatio !== null && (
              <div
                className="pointer-events-none absolute top-1 -translate-x-1/2 rounded bg-[#08080A] border border-white/15 px-2 py-0.5 font-mono text-[10px] tracking-[0.12em] text-[#F5F5F7] tabular-nums"
                style={{ left: `${Math.max(4, Math.min(96, hoverRatio * 100))}%` }}
              >
                {formatTime(hoverRatio * player.duration)}
              </div>
            )}

            <div
              ref={containerRef}
              role="slider"
              tabIndex={0}
              aria-label="Audio waveform seek bar"
              aria-valuemin={0}
              aria-valuemax={Math.floor(player.duration)}
              aria-valuenow={Math.floor(player.currentTime)}
              aria-valuetext={`${formatTime(player.currentTime)} of ${formatTime(player.duration)}`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={() => setHoverRatio(null)}
              onKeyDown={handleKeyDown}
              className="relative w-full cursor-pointer select-none touch-none py-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5F5F7]"
            >
              <canvas ref={canvasRef} className="block w-full" />
            </div>
          </div>

          {/* Controls row: Cue selector, Speed toggle, Mute/Volume */}
          <div className="flex flex-col gap-5 border-t border-white/[0.09] pt-6 lg:flex-row lg:items-center lg:justify-between">
            {/* Cue selector */}
            <div className="flex flex-wrap gap-2" role="group" aria-label="Select score cue">
              {player.cues.map((cue, idx) => {
                const active = idx === player.currentCueIndex;
                return (
                  <button
                    key={cue.id}
                    type="button"
                    onClick={() => player.selectCue(idx, true)}
                    aria-pressed={active}
                    className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                      active
                        ? 'border-[#F5F5F7] bg-[#F5F5F7] text-[#08080A]'
                        : 'border-white/[0.12] bg-transparent text-[#8E8E93] hover:border-white/30 hover:text-[#F5F5F7]'
                    }`}
                  >
                    <span className="opacity-70">{cue.number}.</span>
                    <span>{cue.title}</span>
                  </button>
                );
              })}
            </div>

            {/* Right controls: Speed + Mute/Volume */}
            <div className="flex flex-wrap items-center gap-5">
              {/* Speed toggle */}
              <div className="inline-flex items-center rounded-full border border-white/[0.12] p-0.5" role="group" aria-label="Playback speed">
                {SPEEDS.map((speed) => {
                  const active = player.playbackRate === speed;
                  return (
                    <button
                      key={speed}
                      type="button"
                      onClick={() => player.setPlaybackRate(speed)}
                      aria-pressed={active}
                      className={`min-h-[36px] min-w-[46px] rounded-full px-2.5 font-mono text-[11px] tabular-nums transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#F5F5F7] text-[#08080A]'
                          : 'text-[#8E8E93] hover:text-[#F5F5F7]'
                      }`}
                    >
                      {speed}×
                    </button>
                  );
                })}
              </div>

              {/* Mute + Volume slider */}
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={player.toggleMute}
                  aria-label={player.muted ? 'Unmute audio' : 'Mute audio'}
                  className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-white/[0.12] text-[#F5F5F7] hover:bg-white/[0.06] cursor-pointer"
                >
                  {player.muted || player.volume === 0 ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                      <path d="M11 5L6 9H2v6h4l5 4V5zM23 9l-6 6M17 9l6 6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
                      <path d="M11 5L6 9H2v6h4l5 4V5zM15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  aria-label="Master volume"
                  value={player.muted ? 0 : player.volume}
                  onChange={(e) => player.setVolume(parseFloat(e.target.value))}
                  className="cinema-range w-24 sm:w-28"
                />
              </div>
            </div>
          </div>

          <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#8E8E93]">
            {RELEASE.score.composerCredit} · Drag waveform to scrub · Arrow keys seek ±5%
          </p>
        </div>
      </div>
    </section>
  );
}
