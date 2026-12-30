'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ScoreCue } from '@/src/data/release';
import { NocturneSynthEngine } from '@/src/lib/synthEngine';

export interface AudioPlayerState {
  cues: ScoreCue[];
  currentCueIndex: number;
  currentCue: ScoreCue;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  progress: number;
  volume: number;
  muted: boolean;
  playbackRate: number;
  play: () => Promise<void>;
  pause: () => void;
  togglePlay: () => Promise<void>;
  selectCue: (index: number, autoPlay?: boolean) => Promise<void>;
  seek: (ratio: number) => void;
  setVolume: (value: number) => void;
  toggleMute: () => void;
  setPlaybackRate: (rate: number) => void;
  getFrequencyLevels: () => Uint8Array | null;
  getAverageLevel: () => number;
}

export function useAudioPlayer(cues: ScoreCue[]): AudioPlayerState {
  const engineRef = useRef<NocturneSynthEngine | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTickRef = useRef<number | null>(null);

  const [currentCueIndex, setCurrentCueIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolumeState] = useState(0.75);
  const [muted, setMuted] = useState(false);
  const [playbackRate, setPlaybackRateState] = useState(1);

  const currentCue = cues[currentCueIndex] ?? cues[0]!;
  const duration = currentCue.durationSec;

  // Initialize engine lazily on client
  const getEngine = useCallback(() => {
    if (!engineRef.current) {
      engineRef.current = new NocturneSynthEngine();
      engineRef.current.setVolume(volume);
      engineRef.current.setMuted(muted);
      engineRef.current.setPlaybackRate(playbackRate);
    }
    return engineRef.current;
  }, [muted, playbackRate, volume]);

  // Clean up audio context on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, []);

  // Playback timer loop synced with playbackRate, seamlessly looping the 60s cue
  useEffect(() => {
    if (!isPlaying) {
      lastTickRef.current = null;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      return;
    }

    const tick = (now: number) => {
      if (lastTickRef.current === null) {
        lastTickRef.current = now;
      }
      const deltaSec = ((now - lastTickRef.current) / 1000) * playbackRate;
      lastTickRef.current = now;

      setCurrentTime((prev) => {
        const next = prev + deltaSec;
        return next >= duration ? next % duration : next;
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [duration, isPlaying, playbackRate]);

  const play = useCallback(async () => {
    const engine = getEngine();
    await engine.play(currentCue);
    setIsPlaying(true);
  }, [currentCue, getEngine]);

  const pause = useCallback(() => {
    engineRef.current?.pause();
    setIsPlaying(false);
  }, []);

  const togglePlay = useCallback(async () => {
    if (isPlaying) {
      pause();
    } else {
      await play();
    }
  }, [isPlaying, pause, play]);

  const selectCue = useCallback(
    async (index: number, autoPlay = true) => {
      const safeIndex = Math.max(0, Math.min(cues.length - 1, index));
      const nextCue = cues[safeIndex];
      if (!nextCue) return;
      setCurrentCueIndex(safeIndex);
      setCurrentTime(0);
      const engine = getEngine();
      await engine.setCue(nextCue, autoPlay);
      if (autoPlay) {
        setIsPlaying(true);
      }
    },
    [cues, getEngine]
  );

  const seek = useCallback(
    (ratio: number) => {
      const clamped = Math.max(0, Math.min(1, ratio));
      setCurrentTime(clamped * duration);
    },
    [duration]
  );

  const setVolume = useCallback((value: number) => {
    const clamped = Math.max(0, Math.min(1, value));
    setVolumeState(clamped);
    if (clamped > 0 && muted) {
      setMuted(false);
      engineRef.current?.setMuted(false);
    }
    engineRef.current?.setVolume(clamped);
  }, [muted]);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      engineRef.current?.setMuted(next);
      return next;
    });
  }, []);

  const setPlaybackRate = useCallback((rate: number) => {
    setPlaybackRateState(rate);
    engineRef.current?.setPlaybackRate(rate);
  }, []);

  const getFrequencyLevels = useCallback(() => {
    return engineRef.current?.getFrequencyLevels() ?? null;
  }, []);

  const getAverageLevel = useCallback(() => {
    return engineRef.current?.getAverageLevel() ?? 0;
  }, []);

  return {
    cues,
    currentCueIndex,
    currentCue,
    isPlaying,
    currentTime,
    duration,
    progress: duration > 0 ? currentTime / duration : 0,
    volume,
    muted,
    playbackRate,
    play,
    pause,
    togglePlay,
    selectCue,
    seek,
    setVolume,
    toggleMute,
    setPlaybackRate,
    getFrequencyLevels,
    getAverageLevel,
  };
}
