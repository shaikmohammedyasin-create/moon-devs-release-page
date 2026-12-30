'use client';

import { RELEASE } from '@/src/data/release';

interface StreamingLinksProps {
  onCopyLink: () => void;
  onNotify: (message: string) => void;
}

export default function StreamingLinks({ onCopyLink, onNotify }: StreamingLinksProps) {
  return (
    <section
      aria-label="Streaming and smart links"
      className="border-b border-white/[0.09] py-14 md:py-20"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono-meta text-[#8E8E93] mb-2">[ LISTEN & WATCH ]</p>
            <h2 className="font-display text-[clamp(1.5rem,3vw,2.4rem)] font-medium tracking-[-0.025em] text-[#F5F5F7]">
              Streaming Destinations
            </h2>
          </div>

          <button
            type="button"
            onClick={onCopyLink}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-white/20 bg-white/[0.03] px-5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#F5F5F7] hover:bg-[#F5F5F7] hover:text-[#08080A] transition-colors cursor-pointer"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <rect x="9" y="9" width="13" height="13" rx="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
            Copy Release Link
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {RELEASE.streamingLinks.map((link) => {
            const hasLiveUrl = Boolean(link.href && link.href.trim().length > 0);
            const cardClasses =
              'group flex min-h-[86px] flex-col justify-between rounded-[6px] border border-white/[0.09] bg-[#111114]/60 p-4 text-left transition-colors hover:border-white/25 hover:bg-white/[0.05] cursor-pointer';

            if (hasLiveUrl) {
              return (
                <a
                  key={link.id}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cardClasses}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-[17px] font-medium text-[#F5F5F7]">
                      {link.name}
                    </span>
                    <span
                      aria-hidden="true"
                      className="font-mono text-xs text-[#8E8E93] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F5F5F7]"
                    >
                      ↗
                    </span>
                  </div>
                  <span className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#8E8E93]">
                    {link.meta}
                  </span>
                </a>
              );
            }

            return (
              <button
                key={link.id}
                type="button"
                onClick={() =>
                  onNotify(`${link.name} link drops ${RELEASE.releaseMonthYear} — demo release page`)
                }
                aria-label={`${link.name} — coming soon (${RELEASE.releaseMonthYear})`}
                className={cardClasses}
              >
                <div className="flex items-center justify-between gap-2 w-full">
                  <span className="font-display text-[17px] font-medium text-[#F5F5F7]">
                    {link.name}
                  </span>
                  <span className="rounded-full border border-white/15 bg-white/[0.03] px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[#8E8E93] group-hover:border-white/30 group-hover:text-[#F5F5F7] transition-colors">
                    Soon
                  </span>
                </div>
                <span className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-[#8E8E93]">
                  {link.meta}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
