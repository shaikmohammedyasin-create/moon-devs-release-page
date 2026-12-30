'use client';

import { useEffect, useState } from 'react';
import { RELEASE } from '@/src/data/release';

interface TopBarProps {
  onOpenPressKit: () => void;
}

const NAV_ITEMS = [
  { label: 'Film', href: '#film' },
  { label: 'Score', href: '#score' },
  { label: 'Credits', href: '#credits' },
];

export default function TopBar({ onOpenPressKit }: TopBarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${
        scrolled || menuOpen
          ? 'bg-[#08080A]/90 backdrop-blur-md border-b border-white/[0.09]'
          : 'bg-gradient-to-b from-[#08080A]/80 to-transparent border-b border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5 md:px-10">
        <a
          href="#top"
          className="font-mono text-xs font-medium tracking-[0.22em] text-[#F5F5F7] uppercase whitespace-nowrap min-h-[44px] inline-flex items-center hover:opacity-75 transition-opacity"
        >
          {RELEASE.studio}
        </a>

        {/* Desktop nav */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#8E8E93] hover:text-[#F5F5F7] transition-colors min-h-[44px] inline-flex items-center"
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={onOpenPressKit}
            className="min-h-[38px] rounded-full border border-white/20 bg-white/[0.04] px-4 font-mono text-[11px] uppercase tracking-[0.16em] text-[#F5F5F7] hover:bg-[#F5F5F7] hover:text-[#08080A] transition-colors cursor-pointer"
          >
            Press Kit
          </button>
        </nav>

        {/* Mobile actions */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={onOpenPressKit}
            className="min-h-[44px] rounded-full border border-white/20 bg-white/[0.04] px-3.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#F5F5F7] active:bg-white/10"
          >
            Press Kit
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-white/10 text-[#F5F5F7] hover:bg-white/[0.05]"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              {menuOpen ? (
                <path d="M4 4l10 10M14 4L4 14" strokeLinecap="round" />
              ) : (
                <path d="M2.5 5.5h13M2.5 12.5h13" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-white/[0.09] bg-[#08080A] px-5 py-3"
        >
          <ul className="flex flex-col divide-y divide-white/[0.07]">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-[48px] items-center justify-between font-mono text-xs uppercase tracking-[0.16em] text-[#F5F5F7]"
                >
                  <span>{item.label}</span>
                  <span className="text-[#8E8E93]" aria-hidden="true">→</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
