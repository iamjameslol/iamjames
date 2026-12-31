'use client';

import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  ChevronUp, 
  ChevronDown, 
  SkipForward, 
  SkipBack, 
  ListMusic
} from 'lucide-react';
import { PLAYLIST, Song } from '@/data/playlist';
import MusicPlayer from './MusicPlayer';
import { useWipe } from './PageTransition';

export default function GlobalMusicPlayer() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const wipe = useWipe();

  // Collapsed Capsule States
  const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false); // MusicPlayer overlay state

  const activeTrack = PLAYLIST[currentTrackIndex] || PLAYLIST[0];

  // Initialize volume in collapsed bar
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  // Audio track changes
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.load();
      if (isPlaying) {
        audioRef.current.play().catch(() => setIsPlaying(false));
      }
    }
    setCurrentTime(0);
  }, [currentTrackIndex]);

  // Pause collapsed player when expanding the advanced synthesizer player
  useEffect(() => {
    if (isExpanded && isPlaying) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setIsPlaying(false);
    }
  }, [isExpanded]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(e => {
        console.log("Audio play blocked:", e);
      });
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleAudioEnded = () => {
    handleNext();
  };

  const handleScrub = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseFloat(e.target.value);
    setCurrentTime(newTime);
    if (audioRef.current) {
      audioRef.current.currentTime = newTime;
    }
  };

  const handleNext = () => {
    setCurrentTrackIndex((prev) => (prev === PLAYLIST.length - 1 ? 0 : prev + 1));
  };

  const handlePrev = () => {
    setCurrentTrackIndex((prev) => (prev === 0 ? PLAYLIST.length - 1 : prev - 1));
  };

  const toggleMute = () => {
    if (!audioRef.current) return;
    audioRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVol = parseFloat(e.target.value);
    setVolume(newVol);
    setIsMuted(newVol === 0);
    if (audioRef.current) {
      audioRef.current.volume = newVol;
      audioRef.current.muted = newVol === 0;
    }
  };

  const formatTime = (secs: number) => {
    const minutes = Math.floor(secs / 60);
    const seconds = Math.floor(secs % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  return (
    <div className="fixed bottom-4 left-4 right-4 sm:right-auto z-50 sm:w-[400px] max-w-[calc(100vw-2rem)] select-none">
      {/* Hidden Audio Element for collapsed capsule */}
      <audio
        ref={audioRef}
        src={activeTrack.audioUrl}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleAudioEnded}
        preload="auto"
      />

      {/* 1. EXPANDED MUSIC PLAYER OVERLAY */}
      <AnimatePresence>
        {isExpanded && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 md:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => wipe(() => setIsExpanded(false))}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.97 }}
              transition={{ type: 'spring', damping: 26, stiffness: 260 }}
              className="relative w-full max-w-4xl z-10"
            >
              <MusicPlayer onClose={() => wipe(() => setIsExpanded(false))} />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2. FLOATING CAPSULE BAR (COLLAPSED STATE) */}
      <div className="bg-card/95 backdrop-blur-xl border border-border rounded-2xl p-2.5 pr-3 flex items-center gap-3 shadow-2xl select-none">
        {/* Album art tile */}
        <button
          onClick={() => wipe(() => setIsExpanded(!isExpanded))}
          className="relative w-11 h-11 rounded-xl overflow-hidden border border-border shrink-0 cursor-pointer group"
          title="Open synced lyrics player"
        >
          {activeTrack.coverUrl ? (
            <img src={activeTrack.coverUrl} alt={activeTrack.album} className="w-full h-full object-cover" />
          ) : (
            <span className="w-full h-full flex items-center justify-center bg-accent/10 text-accent">
              <ListMusic className="w-4 h-4" />
            </span>
          )}
          <span className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-accent">
            <ChevronUp className="w-3.5 h-3.5" />
          </span>
        </button>

        {/* Play/Pause Trigger */}
        <button
          onClick={togglePlay}
          className="w-9 h-9 flex items-center justify-center rounded-full bg-accent text-[#0f0e1a] shadow-[0_0_18px_var(--accent-glow)] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer shrink-0"
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? (
            <Pause className="w-4 h-4" fill="currentColor" />
          ) : (
            <Play className="w-4 h-4 ml-0.5" fill="currentColor" />
          )}
        </button>

        {/* Title, artist & scrubber */}
        <div className="flex-grow min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] font-mono">
            {isPlaying && (
              <span className="flex gap-0.5 items-end h-2.5 w-2.5 shrink-0">
                <span className="w-0.5 h-1.5 bg-accent animate-[pulse_0.8s_infinite]" />
                <span className="w-0.5 h-2.5 bg-accent animate-[pulse_0.5s_infinite_0.2s]" />
                <span className="w-0.5 h-1 bg-accent animate-[pulse_0.9s_infinite_0.4s]" />
              </span>
            )}
            <span className="truncate font-bold text-foreground">{activeTrack.title}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[9px] font-mono text-muted-foreground truncate">{activeTrack.artist}</span>
            <input
              type="range"
              min={0}
              max={duration || 100}
              value={currentTime}
              onChange={handleScrub}
              className="custom-scrubber flex-grow h-1 min-w-0"
            />
            <span className="text-[9px] font-mono text-muted-foreground shrink-0">
              {formatTime(currentTime)} / {formatTime(duration)}
            </span>
          </div>
        </div>

        {/* Skippers & volume */}
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            onClick={handlePrev}
            className="p-1 rounded-full text-muted-foreground hover:text-accent cursor-pointer transition-colors hidden sm:inline-flex"
            title="Previous Track"
          >
            <SkipBack className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleNext}
            className="p-1 rounded-full text-muted-foreground hover:text-accent cursor-pointer transition-colors hidden sm:inline-flex"
            title="Next Track"
          >
            <SkipForward className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => wipe(() => setIsExpanded(!isExpanded))}
            className={`p-1 rounded-full cursor-pointer transition-colors ${isExpanded ? 'text-accent bg-accent/10' : 'text-muted-foreground hover:text-accent'}`}
            title="Toggle synced lyrics player"
          >
            {isExpanded ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
          <div className="items-center gap-1 group/vol relative hidden md:flex">
            <button
              onClick={toggleMute}
              className="p-1 rounded-full text-muted-foreground hover:text-accent cursor-pointer transition-colors"
              title={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted || volume === 0 ? <VolumeX className="w-3.5 h-3.5 text-accent" /> : <Volume2 className="w-3.5 h-3.5 text-accent" />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              className="w-0 group-hover/vol:w-14 h-1 accent-accent transition-all duration-300 opacity-0 group-hover/vol:opacity-100 rounded-full cursor-pointer bg-muted"
            />
            <span className="sr-only">Volume</span>
          </div>
        </div>
      </div>
    </div>
  );
}
