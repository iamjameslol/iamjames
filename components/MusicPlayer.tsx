/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  SkipForward, 
  SkipBack, 
  Music, 
  List, 
  Volume2, 
  Languages, 
  X 
} from 'lucide-react';
import { Song, PLAYLIST as SONGS_DATA } from '@/data/playlist';

interface MusicPlayerProps {
  onClose?: () => void;
}

export default function MusicPlayer({ onClose }: MusicPlayerProps) {
  const [songs] = useState<Song[]>(SONGS_DATA);
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(0.5);
  const [showQueue, setShowQueue] = useState(false);
  const [synthNodeActive, setSynthNodeActive] = useState(false);

  const activeSong = songs[currentSongIndex];
  const [duration, setDuration] = useState(activeSong.duration);
  
  // Refs for Synthesizer scheduler
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscsRef = useRef<OscillatorNode[]>([]);
  const synthIntervalRef = useRef<number | null>(null);
  const timerIntervalRef = useRef<number | null>(null);
  const lyricContainerRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Sync state duration & reset timeline when currentSongIndex changes
  useEffect(() => {
    setCurrentTime(0);
    setDuration(activeSong.duration);
    if (audioRef.current) {
      audioRef.current.load();
    }
  }, [currentSongIndex, songs]);

  // Handle Volume change
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  // Auto-scroll lyrics
  useEffect(() => {
    // Find active lyric idx
    const activeIdx = activeSong.lyrics.findIndex((l, idx) => {
      const nextL = activeSong.lyrics[idx + 1];
      return currentTime >= l.time && (!nextL || currentTime < nextL.time);
    });

    if (activeIdx !== -1 && lyricContainerRef.current) {
      const activeElement = lyricContainerRef.current.children[activeIdx] as HTMLElement;
      if (activeElement) {
        lyricContainerRef.current.scrollTo({
          top: activeElement.offsetTop - lyricContainerRef.current.clientHeight / 2 + activeElement.clientHeight / 2,
          behavior: 'smooth'
        });
      }
    }
  }, [currentTime, activeSong]);

  // Real-time progress tracker - fires every 100ms for accurate lyric sync
  useEffect(() => {
    if (!isPlaying) return;

    const interval = window.setInterval(() => {
      if (activeSong.audioUrl && audioRef.current) {
        // Use exact currentTime from audio element (no floor, keep decimal precision)
        setCurrentTime(audioRef.current.currentTime);
      } else if (!activeSong.audioUrl) {
        // Synthesizer mode: increment by 1 second
        setCurrentTime((prev) => {
          if (prev >= duration) {
            handleNext();
            return 0;
          }
          return prev + 1;
        });
      }
    }, 100);

    return () => clearInterval(interval);
  }, [isPlaying, activeSong.audioUrl, duration]);

  // Handle Play/Pause and Song playback logic
  useEffect(() => {
    // Stop synthesis pulse
    stopSynthesizer();

    // Clear simulated clock timer
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }

    if (activeSong.audioUrl) {
      // PLAYING REAL MP3 FILE
      if (audioRef.current) {
        if (isPlaying) {
          audioRef.current.play().catch((err) => {
            console.warn("Playback prevented by gesture restriction:", err);
          });
        } else {
          audioRef.current.pause();
        }
      }
    } else {
      // PLAYING SYNTHESIZER SIMULATOR TRACKS
      if (audioRef.current) {
        audioRef.current.pause();
      }

      if (isPlaying) {
        // Start synthesizer pulse
        startSynthesizer();
      }
    }

    return () => {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
      }
      stopSynthesizer();
    };
  }, [isPlaying, currentSongIndex, activeSong, duration]);

  const handleNext = () => {
    setIsPlaying(false);
    setCurrentTime(0);
    setTimeout(() => {
      setCurrentSongIndex((prev) => (prev + 1) % songs.length);
      setIsPlaying(true);
    }, 150);
  };

  const handlePrev = () => {
    setIsPlaying(false);
    setCurrentTime(0);
    setTimeout(() => {
      setCurrentSongIndex((prev) => (prev - 1 + songs.length) % songs.length);
      setIsPlaying(true);
    }, 150);
  };

  // Web Audio API Synthesizer
  const startSynthesizer = () => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume();
      }

      setSynthNodeActive(true);

      const params = activeSong.audioParams;
      if (!params) {
        console.warn("Synthesizer params missing on audio track.");
        return;
      }
      const bpm = params.tempo;
      const beatRateMs = (60 / bpm) * 1000;

      // Repeat chord notes on the beat!
      let chordIndex = 0;
      synthIntervalRef.current = window.setInterval(() => {
        if (!audioCtxRef.current) return;
        const now = audioCtxRef.current.currentTime;
        
        // Retrieve chords list
        const chord = params.chords[chordIndex % params.chords.length];
        chordIndex++;

        // Trigger polyphonic oscillators
        chord.forEach((midiNote, idx) => {
          if (!audioCtxRef.current) return;
          const osc = audioCtxRef.current.createOscillator();
          const gain = audioCtxRef.current.createGain();
          
          // Pitch converter (MIDI value to frequency hz)
          const freq = Math.pow(2, (midiNote - 69) / 12) * 440;
          osc.frequency.setValueAtTime(freq, now);
          
          if (params.type === 'synthwave') {
            osc.type = idx === 0 ? 'sawtooth' : 'triangle';
            gain.gain.setValueAtTime(0.02 * volume, now);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + (beatRateMs / 1000) * 0.9);
          } else if (params.type === 'acoustic') {
            osc.type = 'triangle';
            gain.gain.setValueAtTime(0.04 * volume, now);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + (beatRateMs / 1000) * 0.7);
          } else {
            // Ambient soft waves
            osc.type = 'sine';
            gain.gain.setValueAtTime(0.03 * volume, now);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + (beatRateMs / 1000) * 0.95);
          }

          osc.connect(gain);
          gain.connect(audioCtxRef.current.destination);
          
          osc.start();
          osc.stop(now + beatRateMs / 1000);
          
          // Store oscillator notes reference
          oscsRef.current.push(osc);
        });

        // Trigger a cute subtle hi-hat/noise click on 'ambient' or 'synthwave'
        if (params.type === 'synthwave') {
          triggerBeatHiss();
        }

      }, beatRateMs);

    } catch (e) {
      console.warn("Synthesis state blocked.", e);
    }
  };

  const triggerBeatHiss = () => {
    if (!audioCtxRef.current) return;
    const now = audioCtxRef.current.currentTime;
    const osc = audioCtxRef.current.createOscillator();
    const gain = audioCtxRef.current.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(12000, now);
    gain.gain.setValueAtTime(0.005 * volume, now);
    gain.gain.exponentialRampToValueAtTime(0.00001, now + 0.05);
    osc.connect(gain);
    gain.connect(audioCtxRef.current.destination);
    osc.start();
    osc.stop(now + 0.05);
  };

  const stopSynthesizer = () => {
    if (synthIntervalRef.current) {
      clearInterval(synthIntervalRef.current);
      synthIntervalRef.current = null;
    }
    oscsRef.current.forEach((osc) => {
      try { osc.stop(); } catch(e) {}
    });
    oscsRef.current = [];
  };

  const handleScrub = (seconds: number) => {
    setCurrentTime(seconds);
    if (activeSong.audioUrl && audioRef.current) {
      audioRef.current.currentTime = seconds;
    }
    const audioCtx = audioCtxRef.current;
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  };

  const formatTime = (secs: number) => {
    const validSecs = Math.floor(secs || 0);
    const mins = Math.floor(validSecs / 60);
    const remaining = validSecs % 60;
    return `${mins}:${remaining < 10 ? '0' : ''}${remaining}`;
  };

  // Fallback covers in case paths are blank
  const getCoverArt = (index: number) => {
    const gradients = [
      'from-indigo-600 via-purple-700 to-pink-500',
      'from-cyan-500 via-blue-600 to-blue-500',
      'from-amber-500 via-rose-600 to-violet-700'
    ];
    return gradients[index % gradients.length];
  };

  return (
    <div className="flex flex-col h-[560px] max-h-[85vh] bg-card text-foreground select-none rounded-2xl overflow-hidden border border-border relative">
      {/* Close */}
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="absolute top-3.5 right-4 z-40 p-2 rounded-full bg-background/60 hover:bg-background border border-border text-muted-foreground hover:text-accent transition-colors cursor-pointer"
          title="Close player"
        >
          <X size={16} />
        </button>
      )}

      {/* Hidden real audio element */}
      <audio
        ref={audioRef}
        src={activeSong.audioUrl}
        onTimeUpdate={() => {
          if (audioRef.current && activeSong.audioUrl) {
            setCurrentTime(audioRef.current.currentTime);
          }
        }}
        onLoadedMetadata={() => {
          if (audioRef.current && activeSong.audioUrl) {
            const realDur = audioRef.current.duration;
            if (realDur && !isNaN(realDur) && realDur > 0) {
              setDuration(realDur);
            }
          }
        }}
        onEnded={() => {
          handleNext();
        }}
      />

      <div className="flex items-center justify-between px-5 py-3 border-b border-border shrink-0">
        <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-widest text-accent">
          <Music size={12} />
          <span>Now Playing</span>
        </div>
        <span className="text-[10px] font-mono text-muted-foreground mr-8">
          {currentSongIndex + 1} / {songs.length}
        </span>
      </div>

      {/* Main panel layout */}
      <div className="flex-grow flex flex-col md:flex-row overflow-hidden min-h-0">

        {/* Left pane: disc, track details, controls */}
        <div className="flex-grow flex flex-col justify-center items-center p-6 border-b md:border-b-0 md:border-r border-border relative bg-gradient-to-b from-muted/40 to-transparent min-w-0">
          {/* Album disc */}
          <div className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-full flex items-center justify-center shadow-2xl mb-4 shrink-0">
            <div className={`absolute inset-0 rounded-full overflow-hidden border-2 border-border shadow-[0_0_40px_-8px_var(--accent-glow)] ${isPlaying ? 'animate-[spin_12s_linear_infinite]' : ''}`}>
              {activeSong.coverUrl ? (
                <img src={activeSong.coverUrl} alt={activeSong.album} className="w-full h-full object-cover" />
              ) : (
                <div className={`w-full h-full bg-gradient-to-br ${getCoverArt(currentSongIndex)}`} />
              )}
              <div className="absolute inset-2 rounded-full border border-black/30" />
              <div className="absolute inset-8 rounded-full border border-black/20" />
              <div className="absolute inset-0 rounded-full bg-gradient-to-br from-transparent via-transparent to-black/50" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="w-10 h-10 rounded-full bg-background/90 border border-border flex items-center justify-center">
                  <span className="w-2.5 h-2.5 rounded-full bg-accent" />
                </span>
              </div>
            </div>
            <div className={`absolute -inset-2 rounded-full border border-dashed border-accent/40 ${isPlaying ? 'animate-[spin_24s_linear_infinite]' : ''}`} />
          </div>

          <div className="text-center w-full max-w-sm mb-3">
            <h2 className="text-base sm:text-lg font-mono font-bold tracking-tight truncate">{activeSong.title}</h2>
            <p className="text-muted-foreground text-xs mt-1 flex items-center justify-center gap-1.5 font-mono">
              <span>{activeSong.artist}</span>
              <span className="text-accent">•</span>
              <span className="italic text-[10px]">{activeSong.album}</span>
            </p>
          </div>

          {/* Scrubbing bar */}
          <div className="w-full max-w-md flex flex-col gap-1.5 px-2">
            <input
              type="range"
              id="music-progress"
              min={0}
              max={duration || 100}
              value={Math.min(currentTime, duration || 100)}
              onChange={(e) => handleScrub(parseFloat(e.target.value))}
              className="custom-scrubber w-full cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-muted-foreground font-mono select-none">
              <span>{formatTime(currentTime)}</span>
              <span>{formatTime(duration)}</span>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-5 mt-2">
            <button
              type="button"
              id="music-prev"
              onClick={handlePrev}
              className="text-muted-foreground hover:text-accent p-1.5 transition-colors cursor-pointer"
            >
              <SkipBack size={20} />
            </button>
            <button
              type="button"
              id="music-play-pause"
              onClick={() => {
                if (!audioCtxRef.current) {
                  audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
                }
                setIsPlaying(!isPlaying);
              }}
              className="w-12 h-12 rounded-full bg-accent text-[#0f0e1a] flex items-center justify-center hover:scale-105 active:scale-95 transition-all cursor-pointer shadow-[0_0_20px_var(--accent-glow)] shrink-0"
            >
              {isPlaying ? <Pause size={20} fill="currentColor" /> : <Play size={20} fill="currentColor" className="ml-0.5" />}
            </button>
            <button
              type="button"
              id="music-next"
              onClick={handleNext}
              className="text-muted-foreground hover:text-accent p-1.5 transition-colors cursor-pointer"
            >
              <SkipForward size={20} />
            </button>
          </div>
        </div>

        {/* Right pane: synced lyrics / queue */}
        <div className="w-full md:w-[340px] shrink-0 flex flex-col bg-background/40 p-4 overflow-hidden max-h-[220px] md:max-h-none md:h-full select-none">
          <header className="flex justify-between items-center border-b border-border pb-2.5 mb-3 shrink-0">
            <div className="flex items-center gap-1.5 font-semibold text-[11px] tracking-widest text-muted-foreground font-mono uppercase">
              <Languages size={14} className="text-accent" />
              <span>Synced lyrics</span>
            </div>
            <button
              type="button"
              id="music-queue-toggle"
              onClick={() => { setShowQueue(!showQueue); }}
              className={`p-1 rounded-full transition-all cursor-pointer flex items-center gap-1 text-[10px] font-mono border ${
                showQueue
                  ? 'border-accent bg-accent/10 text-accent'
                  : 'border-border text-muted-foreground hover:text-accent'
              }`}
            >
              <List size={12} /> Queue ({songs.length})
            </button>
          </header>

          <div className="flex-grow relative overflow-hidden min-h-0">
            {showQueue ? (
              <div className="absolute inset-0 overflow-y-auto space-y-1.5 pr-1 select-none">
                {songs.map((song, i) => (
                  <button
                    key={song.id}
                    type="button"
                    id={`song-select-${song.id}`}
                    onClick={() => {
                      setCurrentSongIndex(i);
                      setCurrentTime(0);
                      setIsPlaying(true);
                      setShowQueue(false);
                    }}
                    className={`w-full text-left p-2 rounded-xl flex items-center gap-2.5 transition-colors border ${
                      i === currentSongIndex
                        ? 'bg-accent/10 border-accent/40 text-accent'
                        : 'bg-transparent border-transparent hover:bg-muted/60'
                    }`}
                  >
                    <div className="w-9 h-9 rounded-lg overflow-hidden border border-border shrink-0">
                      {song.coverUrl ? (
                        <img src={song.coverUrl} alt={song.album} className="w-full h-full object-cover" />
                      ) : (
                        <div className={`w-full h-full bg-gradient-to-br ${getCoverArt(i)}`} />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-xs truncate font-mono">{song.title}</div>
                      <div className="text-[10px] text-muted-foreground truncate">{song.artist}</div>
                    </div>
                    {i === currentSongIndex && isPlaying && (
                      <div className="flex gap-0.5 items-end h-2.5 shrink-0">
                        <span className="w-0.5 h-full bg-accent rounded-sm animate-pulse-slow" />
                        <span className="w-0.5 h-2/3 bg-accent rounded-sm animate-pulse" />
                        <span className="w-0.5 h-1/2 bg-accent rounded-sm animate-pulse-slow" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            ) : (
              <div
                ref={lyricContainerRef}
                className="absolute inset-0 overflow-y-auto pr-2 space-y-3.5 flex flex-col select-text"
              >
                {activeSong.lyrics.map((lyric, idx) => {
                  const nextLyric = activeSong.lyrics[idx + 1];
                  const isActive = currentTime >= lyric.time && (!nextLyric || currentTime < nextLyric.time);
                  const isPast = currentTime >= lyric.time;
                  return (
                    <button
                      key={idx}
                      type="button"
                      id={`lyric-${idx}`}
                      onClick={() => handleScrub(lyric.time)}
                      className={`text-left block cursor-pointer transition-all duration-300 font-mono leading-snug ${
                        isActive
                          ? 'text-accent text-sm font-bold drop-shadow-[0_0_10px_rgba(0,255,153,0.45)]'
                          : isPast
                            ? 'text-foreground/70 hover:text-foreground text-xs sm:text-sm'
                            : 'text-muted-foreground/70 hover:text-muted-foreground text-xs sm:text-sm'
                      }`}
                    >
                      {lyric.text}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <footer className="mt-3 pt-2.5 border-t border-border flex items-center gap-2.5 text-[10px] text-muted-foreground font-mono select-none shrink-0">
            <Volume2 size={12} className="text-accent" />
            <input
              type="range"
              id="volume-slider"
              min={0}
              max={1}
              step={0.1}
              value={volume}
              onChange={(e) => {
                const volts = parseFloat(e.target.value);
                setVolume(volts);
                try {
                  const ctx = audioCtxRef.current;
                  if (ctx && ctx.state !== 'suspended') {
                    const osc = ctx.createOscillator();
                    const gain = ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(440, ctx.currentTime);
                    gain.gain.setValueAtTime(0.04 * volts, ctx.currentTime);
                    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.05);
                    osc.connect(gain);
                    gain.connect(ctx.destination);
                    osc.start();
                    osc.stop(ctx.currentTime + 0.05);
                  }
                } catch (err) {}
              }}
              className="flex-1 accent-accent h-1 bg-muted rounded-lg cursor-pointer"
            />
            <span className="w-8 text-right shrink-0">{Math.round(volume * 100)}%</span>
          </footer>
        </div>
      </div>
    </div>
  );
}
