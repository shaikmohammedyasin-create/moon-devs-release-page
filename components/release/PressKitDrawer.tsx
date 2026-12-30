'use client';

import { useEffect, useRef } from 'react';
import { RELEASE } from '@/src/data/release';
import { downloadCreditsCardPng, downloadPressSheet } from '@/src/lib/creditsCard';

interface PressKitDrawerProps {
  open: boolean;
  onClose: () => void;
  onCopyLink: () => void;
  onNotify: (msg: string) => void;
}

export default function PressKitDrawer({
  open,
  onClose,
  onCopyLink,
  onNotify,
}: PressKitDrawerProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    openerRef.current = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      openerRef.current?.focus();
    };
  }, [onClose, open]);

  if (!open) return null;

  const shareText = `${RELEASE.title} — ${RELEASE.format} by ${RELEASE.studio}`;
  const shareUrl = RELEASE.canonicalUrl;

  const shareTargets = [
    {
      label: 'X / Twitter',
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
    },
    {
      label: 'WhatsApp',
      href: `https://wa.me/?text=${encodeURIComponent(`${shareText} — ${shareUrl}`)}`,
    },
    {
      label: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
    },
    {
      label: 'Email',
      href: `mailto:?subject=${encodeURIComponent(shareText)}&body=${encodeURIComponent(`${RELEASE.logline}\n\n${shareUrl}`)}`,
    },
  ];

  const handleDownloadCard = () => {
    downloadCreditsCardPng(RELEASE);
    onNotify('Credits card PNG downloaded');
  };

  const handleDownloadSheet = (format: 'txt' | 'json') => {
    downloadPressSheet(RELEASE, format);
    onNotify(`Press sheet (.${format}) downloaded`);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Press kit and share drawer"
      className="fixed inset-0 z-[100] flex items-end justify-end bg-black/80 backdrop-blur-sm md:items-stretch"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[88svh] w-full flex-col overflow-y-auto rounded-t-[14px] border-t border-white/15 bg-[#111114] p-6 md:max-h-none md:h-full md:w-[440px] md:rounded-none md:border-l md:border-t-0 md:p-8">
        {/* Mobile grab bar */}
        <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-white/20 md:hidden" aria-hidden="true" />

        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-white/[0.09] pb-5">
          <div>
            <p className="font-mono-meta text-[#8E8E93] mb-1">[ PRESS KIT & SHARE ]</p>
            <h2 className="font-display text-2xl font-medium tracking-[-0.025em] text-[#F5F5F7]">
              {RELEASE.title}
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close press kit drawer"
            className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border border-white/15 text-[#F5F5F7] hover:bg-[#F5F5F7] hover:text-[#08080A] transition-colors cursor-pointer"
          >
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M3 3l10 10M13 3L3 13" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Copy Release Link */}
        <div className="border-b border-white/[0.09] py-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8E8E93] mb-3">
            Release URL
          </p>
          <div className="flex items-center gap-2 rounded-[6px] border border-white/10 bg-[#08080A] p-2">
            <span className="min-w-0 flex-1 truncate px-2 font-mono text-[11px] text-[#8E8E93]">
              {shareUrl}
            </span>
            <button
              type="button"
              onClick={onCopyLink}
              className="min-h-[40px] shrink-0 rounded-full bg-[#F5F5F7] px-4 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#08080A] hover:opacity-85 cursor-pointer"
            >
              Copy Link
            </button>
          </div>
        </div>

        {/* Quick Share */}
        <div className="border-b border-white/[0.09] py-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8E8E93] mb-3">
            Quick Share
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            {shareTargets.map((target) => (
              <a
                key={target.label}
                href={target.href}
                target={target.label === 'Email' ? undefined : '_blank'}
                rel={target.label === 'Email' ? undefined : 'noopener noreferrer'}
                className="flex min-h-[46px] items-center justify-between rounded-[6px] border border-white/10 bg-white/[0.02] px-4 font-mono text-[11px] uppercase tracking-[0.12em] text-[#F5F5F7] hover:border-white/30 hover:bg-white/[0.06] transition-colors"
              >
                <span>{target.label}</span>
                <span className="text-[#8E8E93]" aria-hidden="true">↗</span>
              </a>
            ))}
          </div>
        </div>

        {/* Downloadable Credits Card PNG */}
        <div className="border-b border-white/[0.09] py-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8E8E93] mb-2">
            Cinema Credits Card
          </p>
          <p className="text-sm leading-[1.55] text-[#8E8E93] mb-4">
            Export a sharp monochrome 1080×1350 PNG poster card with title, runtime, logline, full credits, and AI pipeline summary.
          </p>
          <button
            type="button"
            onClick={handleDownloadCard}
            className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#F5F5F7] px-5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-[#08080A] hover:opacity-85 transition-opacity cursor-pointer"
          >
            Download Credits Card (.PNG)
          </button>
        </div>

        {/* Downloadable Press Sheet */}
        <div className="border-b border-white/[0.09] py-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#8E8E93] mb-3">
            Press Sheet Metadata
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => handleDownloadSheet('txt')}
              className="min-h-[46px] rounded-full border border-white/20 px-4 font-mono text-[11px] uppercase tracking-[0.12em] text-[#F5F5F7] hover:bg-white/[0.06] transition-colors cursor-pointer"
            >
              Download .TXT
            </button>
            <button
              type="button"
              onClick={() => handleDownloadSheet('json')}
              className="min-h-[46px] rounded-full border border-white/20 px-4 font-mono text-[11px] uppercase tracking-[0.12em] text-[#F5F5F7] hover:bg-white/[0.06] transition-colors cursor-pointer"
            >
              Download .JSON
            </button>
          </div>
        </div>

        {/* Contact */}
        <div className="pt-6 mt-auto">
          <p className="text-xs leading-[1.6] text-[#8E8E93]">
            {RELEASE.pressContact.pressNote}{' '}
            <a
              href={`mailto:${RELEASE.pressContact.email}`}
              className="text-[#F5F5F7] underline underline-offset-4"
            >
              {RELEASE.pressContact.email}
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
