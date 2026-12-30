'use client';

import { useEffect, useRef, useState } from 'react';
import { RELEASE } from '@/src/data/release';
import { formatTime } from '@/src/lib/synthEngine';

interface TrailerModalProps {
  open: boolean;
  onClose: () => void;
  onPauseBackgroundScore: () => void;
  isScorePlaying: boolean;
  onPlayScore: () => Promise<void>;
  getAverageLevel: () => number;
}

const TEASER_DURATION = 60;

export default function TrailerModal({
  open,
  onClose,
  onPauseBackgroundScore,
  isScorePlaying,
  onPlayScore,
  getAverageLevel,
}: TrailerModalProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [reelPlaying, setReelPlaying] = useState(true);

  const hasExternalEmbed = Boolean(RELEASE.trailer.youtubeId || RELEASE.trailer.vimeoId);

  // Focus management, Esc key, body scroll lock, and auto-pause score for external embeds
  useEffect(() => {
    if (!open) return;
    openerRef.current = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    if (hasExternalEmbed) {
      onPauseBackgroundScore();
    } else {
      setElapsed(0);
      setReelPlaying(true);
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      openerRef.current?.focus();
    };
  }, [hasExternalEmbed, onClose, onPauseBackgroundScore, open]);

  // Built-in animated cinema teaser reel fallback (canvas sequence synced with score & timecode)
  useEffect(() => {
    if (!open || hasExternalEmbed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let lastTs = performance.now();
    let localTime = elapsed;

    const loadedImgs: HTMLImageElement[] = [];
    const srcs = [
      RELEASE.heroImage.src,
      ...RELEASE.stills.map((s) => s.src),
    ];
    srcs.forEach((src) => {
      const img = new Image();
      img.src = src;
      loadedImgs.push(img);
    });

    const captions = [
      'THE MOON DEVS PRESENTS',
      'RELAY STATION 09 · FAR SIDE',
      'DAY 1,402 OF TIDAL LOCK',
      'ECHOES FROM AN UNLAUNCHED CREW',
      RELEASE.title,
    ];

    const draw = (ts: number) => {
      const dt = Math.min(0.1, (ts - lastTs) / 1000);
      lastTs = ts;

      if (reelPlaying) {
        localTime = (localTime + dt) % TEASER_DURATION;
        setElapsed(localTime);
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = 960;
      const H = 402; // 2.39:1
      if (canvas.width !== W * dpr || canvas.height !== H * dpr) {
        canvas.width = W * dpr;
        canvas.height = H * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Background
      ctx.fillStyle = '#050507';
      ctx.fillRect(0, 0, W, H);

      // Crossfading Ken Burns stills
      const sceneDur = TEASER_DURATION / loadedImgs.length;
      const sceneIdx = Math.floor(localTime / sceneDur) % loadedImgs.length;
      const nextIdx = (sceneIdx + 1) % loadedImgs.length;
      const sceneProgress = (localTime % sceneDur) / sceneDur;
      const fade = sceneProgress > 0.8 ? (sceneProgress - 0.8) / 0.2 : 0;

      const drawImageCover = (img: HTMLImageElement | undefined, alpha: number, zoom: number) => {
        if (!img || !img.complete || img.naturalWidth === 0) return;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.filter = 'grayscale(100%) contrast(1.16) brightness(0.86)';
        const imgAspect = img.naturalWidth / img.naturalHeight;
        const canvasAspect = W / H;
        let dw = W * zoom;
        let dh = H * zoom;
        if (imgAspect > canvasAspect) {
          dh = H * zoom;
          dw = dh * imgAspect;
        } else {
          dw = W * zoom;
          dh = dw / imgAspect;
        }
        const dx = (W - dw) / 2 + (sceneProgress - 0.5) * 18;
        const dy = (H - dh) / 2;
        ctx.drawImage(img, dx, dy, dw, dh);
        ctx.restore();
      };

      const audioPulse = isScorePlaying ? getAverageLevel() * 0.04 : 0;
      drawImageCover(loadedImgs[sceneIdx], 1 - fade, 1.04 + sceneProgress * 0.08 + audioPulse);
      if (fade > 0) {
        drawImageCover(loadedImgs[nextIdx], fade, 1.02);
      }

      // Vignette
      const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, W * 0.65);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(5,5,7,0.72)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);

      // Subtle animated oscilloscope horizon bar reactive to Web Audio
      const waveY = H - 36;
      ctx.strokeStyle = 'rgba(245, 245, 247, 0.28)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 36; x <= W - 36; x += 6) {
        const env = Math.sin(((x - 36) / (W - 72)) * Math.PI);
        const amp = (2 + audioPulse * 140) * env;
        const y = waveY + Math.sin(x * 0.035 + localTime * 4.5) * amp;
        if (x === 36) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Intertitle caption
      const capIdx = Math.floor((localTime / TEASER_DURATION) * captions.length) % captions.length;
      const capLocal = ((localTime / TEASER_DURATION) * captions.length) % 1;
      const capAlpha =
        capLocal < 0.15 ? capLocal / 0.15 : capLocal > 0.85 ? (1 - capLocal) / 0.15 : 1;

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, capAlpha));
      ctx.fillStyle = '#F5F5F7';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      if (capIdx === captions.length - 1) {
        ctx.font = '600 62px "Stack Sans Headline", Arial, sans-serif';
      } else {
        ctx.font = '500 15px "JetBrains Mono", monospace';
      }
      ctx.fillText(captions[capIdx] ?? RELEASE.title, W / 2, H / 2);
      ctx.restore();

      // Corner film frame timecode
      ctx.fillStyle = 'rgba(245, 245, 247, 0.65)';
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`2.39:1 ANAMORPHIC · ${reelPlaying ? 'PLAYING' : 'PAUSED'}`, 24, 24);
      ctx.textAlign = 'right';
      ctx.fillText(`TC 00:${formatTime(localTime)}:12`, W - 24, 24);

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [getAverageLevel, hasExternalEmbed, isScorePlaying, open, reelPlaying]);

  if (!open) return null;

  const embedUrl = RELEASE.trailer.youtubeId
    ? `https://www.youtube-nocookie.com/embed/${RELEASE.trailer.youtubeId}?autoplay=1&rel=0&modestbranding=1`
    : RELEASE.trailer.vimeoId
      ? `https://player.vimeo.com/video/${RELEASE.trailer.vimeoId}?autoplay=1&title=0&byline=0`
      : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${RELEASE.title} trailer theater modal`}
      className="fixed inset-0 z-[100] flex flex-col justify-center bg-black/95 p-4 backdrop-blur-md md:p-10"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="mx-auto w-full max-w-[1200px]">
        {/* Modal Header */}
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.16em] text-[#8E8E93]">
            <span className="text-[#F5F5F7]">{RELEASE.title}</span>
            <span>·</span>
            <span>{RELEASE.trailer.label}</span>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close trailer modal"
            className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-white/20 text-[#F5F5F7] hover:bg-[#F5F5F7] hover:text-[#08080A] transition-colors cursor-pointer"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M3 3l10 10M13 3L3 13" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Theater Frame */}
        <div
          className="relative w-full overflow-hidden rounded-[6px] border border-white/15 bg-[#050507]"
          style={{ aspectRatio: embedUrl ? '16 / 9' : '2.39 / 1' }}
        >
          {embedUrl ? (
            <iframe
              src={embedUrl}
              title={`${RELEASE.title} Official Trailer`}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="h-full w-full border-0"
            />
          ) : (
            <canvas ref={canvasRef} className="block h-full w-full" />
          )}
        </div>

        {/* Controls below built-in teaser reel */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <p className="font-mono text-[11px] text-[#8E8E93]">
            {embedUrl
              ? 'Background score paused automatically during external video playback.'
              : RELEASE.trailer.teaserCaption}
          </p>

          {!embedUrl && (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setReelPlaying((p) => !p)}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/20 px-5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F5F5F7] hover:bg-white/[0.08] cursor-pointer"
              >
                {reelPlaying ? 'Pause Reel' : 'Resume Reel'}
              </button>

              {!isScorePlaying && (
                <button
                  type="button"
                  onClick={() => {
                    onPlayScore();
                  }}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#F5F5F7] px-5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#08080A] hover:opacity-85 cursor-pointer"
                >
                  Enable Score Audio
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
