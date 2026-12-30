'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { RELEASE } from '@/src/data/release';
import { useAudioPlayer } from '@/src/hooks/useAudioPlayer';
import TopBar from './TopBar';
import Hero from './Hero';
import TrailerBand from './TrailerBand';
import ScorePlayer from './ScorePlayer';
import StreamingLinks from './StreamingLinks';
import CreditsSection from './CreditsSection';
import Footer from './Footer';
import TrailerModal from './TrailerModal';
import StillLightbox from './StillLightbox';
import PressKitDrawer from './PressKitDrawer';
import MiniPlayer from './MiniPlayer';
import Toast from './Toast';

export default function ReleasePage() {
  const player = useAudioPlayer(RELEASE.score.cues);
  const scoreSectionRef = useRef<HTMLElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [trailerOpen, setTrailerOpen] = useState(false);
  const [pressKitOpen, setPressKitOpen] = useState(false);
  const [activeStillIndex, setActiveStillIndex] = useState<number | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [scoreInView, setScoreInView] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Track viewport size for mini-player visibility rule
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Track scroll past hero
  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > window.innerHeight * 0.65);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // IntersectionObserver on score player section
  useEffect(() => {
    const el = scoreSectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setScoreInView(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.15 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleCopyLink = useCallback(async () => {
    const url = typeof window !== 'undefined' ? window.location.href : RELEASE.canonicalUrl;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Fallback for non-secure contexts
      const input = document.createElement('input');
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
    }
    showToast('Link copied to clipboard');
  }, [showToast]);

  const handleHeroPlayScore = useCallback(async () => {
    await player.togglePlay();
    scoreSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [player]);

  const jumpToScorePlayer = useCallback(() => {
    scoreSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, []);

  // Mobile: show once scrolled past hero and score deck isn't on screen.
  // Desktop: show when audio is actively playing and score deck is scrolled out of view.
  const miniPlayerVisible = !scoreInView && (isMobile ? pastHero : player.isPlaying);

  return (
    <div className="min-h-[100svh] bg-[#08080A] text-[#F5F5F7]">
      <TopBar onOpenPressKit={() => setPressKitOpen(true)} />

      <main>
        <Hero
          onWatchTrailer={() => setTrailerOpen(true)}
          onPlayScore={handleHeroPlayScore}
          isScorePlaying={player.isPlaying}
        />

        <TrailerBand
          onOpenTrailer={() => setTrailerOpen(true)}
          onSelectStill={(idx) => setActiveStillIndex(idx)}
        />

        <ScorePlayer player={player} sectionRef={scoreSectionRef} />

        <StreamingLinks onCopyLink={handleCopyLink} onNotify={showToast} />

        <CreditsSection />
      </main>

      <Footer onOpenPressKit={() => setPressKitOpen(true)} />

      <MiniPlayer
        player={player}
        visible={miniPlayerVisible}
        onJumpToPlayer={jumpToScorePlayer}
      />

      <TrailerModal
        open={trailerOpen}
        onClose={() => setTrailerOpen(false)}
        onPauseBackgroundScore={player.pause}
        isScorePlaying={player.isPlaying}
        onPlayScore={player.play}
        getAverageLevel={player.getAverageLevel}
      />

      <StillLightbox
        stills={RELEASE.stills}
        activeIndex={activeStillIndex}
        onClose={() => setActiveStillIndex(null)}
        onNavigate={(next) => setActiveStillIndex(next)}
      />

      <PressKitDrawer
        open={pressKitOpen}
        onClose={() => setPressKitOpen(false)}
        onCopyLink={handleCopyLink}
        onNotify={showToast}
      />

      <Toast message={toastMessage} />
    </div>
  );
}
