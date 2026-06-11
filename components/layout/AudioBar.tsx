"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Pause, SkipForward, SkipBack, Volume2 } from "lucide-react";
import { motion } from "framer-motion";
import { TRACKS } from "@/lib/mock/data";
import { CoverArt } from "@/components/ui/CoverArt";
import { startAudio, stopAudio, setAudioVolume } from "@/lib/audio/engine";

function Waveform({ playing }: { playing: boolean }) {
  const bars = [0.5, 0.8, 0.4, 1, 0.6, 0.9, 0.45, 0.75];
  return (
    <div className="flex h-5 items-end gap-[2px]">
      {bars.map((h, i) => (
        <span
          key={i}
          className={`w-[3px] rounded-full bg-mint ${playing ? "animate-wave" : ""}`}
          style={{
            height: `${h * 100}%`,
            animationDelay: `${i * 0.08}s`,
            opacity: playing ? 1 : 0.3,
          }}
        />
      ))}
    </div>
  );
}

function toSeconds(d: string) {
  const [m, s] = d.split(":").map(Number);
  return m * 60 + s;
}
function fmt(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function AudioBar() {
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [volume, setVolume] = useState(70);
  const track = TRACKS[idx];
  const total = toSeconds(track.duration);
  const startedRef = useRef(false);

  // tick the progress while playing
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setElapsed((e) => {
        if (e >= total) {
          // advance to next track
          setIdx((i) => (i + 1) % TRACKS.length);
          return 0;
        }
        return e + 0.25;
      });
    }, 250);
    return () => clearInterval(id);
  }, [playing, total]);

  // (re)start the audio engine when the track changes while playing
  useEffect(() => {
    if (playing) startAudio(track.id, volume / 100);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx]);

  useEffect(() => () => stopAudio(), []);

  function toggle() {
    if (playing) {
      stopAudio();
      setPlaying(false);
    } else {
      startAudio(track.id, volume / 100);
      setPlaying(true);
      startedRef.current = true;
    }
  }

  function next() {
    setIdx((i) => (i + 1) % TRACKS.length);
    setElapsed(0);
  }
  function prev() {
    setIdx((i) => (i - 1 + TRACKS.length) % TRACKS.length);
    setElapsed(0);
  }

  function onVolume(v: number) {
    setVolume(v);
    setAudioVolume(v / 100);
  }

  const pct = Math.min(100, (elapsed / total) * 100);

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 px-4 pb-4">
      <div className="glass-strong mx-auto flex max-w-5xl items-center gap-4 rounded-2xl px-4 py-3">
        {/* art + info */}
        <div className="flex min-w-0 items-center gap-3">
          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg ring-1 ring-white/10">
            <CoverArt seed={track.id} className="h-full w-full" rounded="rounded-lg" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-medium text-cream">{track.title}</div>
            <div className="truncate text-xs text-cream/50">{track.artist}</div>
          </div>
        </div>

        {/* controls */}
        <div className="flex items-center gap-1">
          <button onClick={prev} className="rounded-lg p-2 text-cream/60 hover:text-cream">
            <SkipBack size={16} />
          </button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={toggle}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-mint text-base-900 hover:shadow-glow"
          >
            {playing ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
          </motion.button>
          <button onClick={next} className="rounded-lg p-2 text-cream/60 hover:text-cream">
            <SkipForward size={16} />
          </button>
        </div>

        {/* progress */}
        <div className="flex flex-1 items-center gap-3">
          <Waveform playing={playing} />
          <span className="w-9 text-right text-[10px] tabular-nums text-cream/40">
            {fmt(elapsed)}
          </span>
          <div
            className="group relative h-1.5 flex-1 cursor-pointer overflow-hidden rounded-full bg-white/10"
            onClick={(e) => {
              const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
              setElapsed(((e.clientX - r.left) / r.width) * total);
            }}
          >
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-mint to-lilac"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="w-9 text-[10px] tabular-nums text-cream/40">
            {track.duration}
          </span>
        </div>

        {/* volume */}
        <div className="hidden items-center gap-2 md:flex">
          <Volume2 size={15} className="text-cream/50" />
          <input
            type="range"
            min={0}
            max={100}
            value={volume}
            onChange={(e) => onVolume(Number(e.target.value))}
            className="h-1 w-20 cursor-pointer appearance-none rounded-full bg-white/15 accent-mint"
          />
        </div>
      </div>
    </div>
  );
}
