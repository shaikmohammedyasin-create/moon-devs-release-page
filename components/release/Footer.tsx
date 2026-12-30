'use client';

import { RELEASE } from '@/src/data/release';

interface FooterProps {
  onOpenPressKit: () => void;
}

export default function Footer({ onOpenPressKit }: FooterProps) {
  return (
    <footer className="relative pt-16 pb-28 md:pt-24 md:pb-20">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Oversized subtle studio wordmark */}
        <div
          aria-hidden="true"
          className="select-none overflow-hidden pb-10 md:pb-14"
        >
          <p className="font-display text-[clamp(2.8rem,10.5vw,9.5rem)] font-semibold leading-[0.88] tracking-[-0.045em] text-[#F5F5F7]/[0.08] whitespace-nowrap">
            {RELEASE.studio.toUpperCase()}
          </p>
        </div>

        <div className="flex flex-col gap-6 border-t border-white/[0.09] pt-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#8E8E93]">
            <span>© {RELEASE.year} {RELEASE.studio}</span>
            <button
              type="button"
              onClick={onOpenPressKit}
              className="min-h-[44px] inline-flex items-center text-[#F5F5F7] underline underline-offset-4 hover:opacity-75 cursor-pointer"
            >
              Press Kit
            </button>
            <a
              href={`mailto:${RELEASE.pressContact.email}`}
              className="min-h-[44px] inline-flex items-center hover:text-[#F5F5F7] transition-colors"
            >
              {RELEASE.pressContact.email}
            </a>
          </div>

          <p className="font-mono text-[10px] tracking-[0.08em] text-[#8E8E93]">
            Adapted from{' '}
            <a
              href={RELEASE.footer.baseTemplateUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-4 hover:text-[#F5F5F7] transition-colors"
            >
              {RELEASE.footer.baseTemplateName}
            </a>{' '}
            (MIT License).
          </p>
        </div>
      </div>
    </footer>
  );
}
