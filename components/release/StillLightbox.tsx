'use client';

import { useEffect, useRef } from 'react';
import type { StillFrame } from '@/src/data/release';

interface StillLightboxProps {
  stills: StillFrame[];
  activeIndex: number | null;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

export default function StillLightbox({
  stills,
  activeIndex,
  onClose,
  onNavigate,
}: StillLightboxProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;
    openerRef.current = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        onNavigate((activeIndex + 1) % stills.length);
      } else if (e.key === 'ArrowLeft') {
        onNavigate((activeIndex - 1 + stills.length) % stills.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      openerRef.current?.focus();
    };
  }, [activeIndex, onClose, onNavigate, stills.length]);

  if (activeIndex === null) return null;
  const current = stills[activeIndex];
  if (!current) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Still ${current.index}: ${current.title}`}
      className="fixed inset-0 z-[100] flex flex-col justify-center bg-black/95 p-4 backdrop-blur-md md:p-10"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="mx-auto w-full max-w-[1280px]">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8E8E93]">
            [ {current.index} / {String(stills.length).padStart(2, '0')} ] · {current.timecode}
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-white/20 text-[#F5F5F7] hover:bg-[#F5F5F7] hover:text-[#08080A] transition-colors cursor-pointer"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M3 3l10 10M13 3L3 13" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div
          className="relative w-full overflow-hidden rounded-[6px] border border-white/[0.12] bg-[#111114]"
          style={{ aspectRatio: '2.39 / 1' }}
        >
          <img
            src={current.src}
            alt={current.alt}
            className="h-full w-full object-cover object-center grayscale contrast-110"
          />
        </div>

        <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h3 className="font-display text-xl font-medium text-[#F5F5F7]">
              {current.title}
            </h3>
            <p className="mt-1 max-w-[65ch] text-sm text-[#8E8E93]">
              {current.caption}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate((activeIndex - 1 + stills.length) % stills.length)}
              aria-label="Previous still"
              className="inline-flex h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/20 px-4 font-mono text-[11px] uppercase tracking-[0.12em] text-[#F5F5F7] hover:bg-white/[0.08] cursor-pointer"
            >
              ← Prev
            </button>
            <button
              type="button"
              onClick={() => onNavigate((activeIndex + 1) % stills.length)}
              aria-label="Next still"
              className="inline-flex h-[44px] min-w-[44px] items-center justify-center rounded-full border border-white/20 px-4 font-mono text-[11px] uppercase tracking-[0.12em] text-[#F5F5F7] hover:bg-white/[0.08] cursor-pointer"
            >
              Next →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
