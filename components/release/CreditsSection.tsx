'use client';

import { RELEASE } from '@/src/data/release';

export default function CreditsSection() {
  return (
    <section
      id="credits"
      className="scroll-mt-16 border-b border-white/[0.09] py-16 md:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        {/* Credits Ledger */}
        <div className="mb-20">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono-meta text-[#8E8E93] mb-2">[ PERSONNEL ]</p>
              <h2 className="font-display text-[clamp(1.75rem,3.6vw,3rem)] font-medium tracking-[-0.03em] text-[#F5F5F7]">
                Credits
              </h2>
            </div>
            <p className="font-mono-meta text-[#8E8E93]">
              [ {RELEASE.title} · {RELEASE.year} ]
            </p>
          </div>

          <dl className="divide-y divide-white/[0.09] border-y border-white/[0.09]">
            {RELEASE.credits.map((credit) => (
              <div
                key={credit.category}
                className="grid grid-cols-1 gap-2 py-5 md:grid-cols-12 md:items-baseline md:gap-6 md:py-6"
              >
                <dt className="font-mono text-[11px] uppercase tracking-[0.15em] text-[#8E8E93] md:col-span-4">
                  [ {credit.category} ]
                </dt>
                <dd className="flex flex-col gap-1 md:col-span-8 md:flex-row md:items-baseline md:justify-between md:gap-6">
                  <div>
                    <span className="font-display text-[19px] font-medium text-[#F5F5F7]">
                      {credit.name}
                    </span>
                    <span className="ml-3 text-sm text-[#8E8E93]">
                      {credit.role}
                    </span>
                  </div>
                  {credit.note && (
                    <span className="font-mono text-[11px] text-[#8E8E93]">
                      {credit.note}
                    </span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* AI Stack / How It Was Made */}
        <div>
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono-meta text-[#8E8E93] mb-2">[ AI PIPELINE ]</p>
              <h2 className="font-display text-[clamp(1.75rem,3.6vw,3rem)] font-medium tracking-[-0.03em] text-[#F5F5F7]">
                How It Was Made
              </h2>
            </div>
            <p className="max-w-[46ch] text-sm text-[#8E8E93]">
              Crafted with an end-to-end monochrome AI cinema workflow and a zero-dependency Web Audio score engine.
            </p>
          </div>

          <div className="divide-y divide-white/[0.09] border-y border-white/[0.09]">
            {RELEASE.aiPipeline.map((group) => (
              <div
                key={group.category}
                className="grid grid-cols-1 gap-4 py-6 md:grid-cols-12 md:items-center md:gap-6"
              >
                <div className="font-mono text-[11px] uppercase tracking-[0.15em] text-[#8E8E93] md:col-span-4">
                  [ {group.category} ]
                </div>
                <div className="flex flex-wrap gap-2 md:col-span-8">
                  {group.tools.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 font-mono text-xs text-[#F5F5F7]/90"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
