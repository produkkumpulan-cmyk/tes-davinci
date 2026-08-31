import React, { useRef, useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Maximize2, SplitSquareVertical, Columns, Eye } from 'lucide-react';

interface BeforeAfterSliderProps {
  videoUrl: string;
  filterStyle: string; // CSS filter applied to the 'After' section
  vignette?: number;
  beforeLabel?: string;
  afterLabel?: string;
  className?: string;
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  videoUrl,
  filterStyle,
  vignette = 0,
  beforeLabel = 'Original (Asli)',
  afterLabel = 'Terkoreksi / Graded',
  className = '',
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [sliderPos, setSliderPos] = useState(50); // percentage (0 to 100)
  const [isDragging, setIsDragging] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [viewMode, setViewMode] = useState<'split' | 'side' | 'toggle'>('split');
  const [toggleState, setToggleState] = useState<'after' | 'before'>('after');

  const containerRef = useRef<HTMLDivElement>(null);
  const videoBeforeRef = useRef<HTMLVideoElement>(null);
  const videoAfterRef = useRef<HTMLVideoElement>(null);

  // Sync playback between both video elements
  const togglePlay = () => {
    if (!videoBeforeRef.current) return;

    if (videoBeforeRef.current.paused) {
      videoBeforeRef.current.play().catch(() => {});
      videoAfterRef.current?.play().catch(() => {});
      setIsPlaying(true);
    } else {
      videoBeforeRef.current.pause();
      videoAfterRef.current?.pause();
      setIsPlaying(false);
    }
  };

  const handleTimeUpdate = () => {
    if (videoBeforeRef.current) {
      setCurrentTime(videoBeforeRef.current.currentTime);
      // Ensure sync
      if (videoAfterRef.current && Math.abs(videoAfterRef.current.currentTime - videoBeforeRef.current.currentTime) > 0.08) {
        videoAfterRef.current.currentTime = videoBeforeRef.current.currentTime;
      }
    }
  };

  const handleLoadedMetadata = () => {
    if (videoBeforeRef.current) {
      setDuration(videoBeforeRef.current.duration);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (videoBeforeRef.current) videoBeforeRef.current.currentTime = time;
    if (videoAfterRef.current) videoAfterRef.current.currentTime = time;
  };

  const restartVideo = () => {
    if (videoBeforeRef.current) videoBeforeRef.current.currentTime = 0;
    if (videoAfterRef.current) videoAfterRef.current.currentTime = 0;
    setCurrentTime(0);
  };

  // Slider drag handling
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    updateSliderFromEvent(e.clientX);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsDragging(true);
    if (e.touches[0]) updateSliderFromEvent(e.touches[0].clientX);
  };

  const updateSliderFromEvent = (clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percent = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPos(percent);
  };

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        updateSliderFromEvent(e.clientX);
      }
    };
    const handleTouchMove = (e: TouchEvent) => {
      if (isDragging && e.touches[0]) {
        updateSliderFromEvent(e.touches[0].clientX);
      }
    };
    const handleMouseUp = () => setIsDragging(false);

    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      window.addEventListener('touchmove', handleTouchMove);
      window.addEventListener('touchend', handleMouseUp);
    }

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [isDragging]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    const ms = Math.floor((secs % 1) * 10);
    return `${m}:${s < 10 ? '0' : ''}${s}.${ms}`;
  };

  return (
    <div className={`flex flex-col bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl ${className}`}>
      {/* Top Bar: View Mode Switcher */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-zinc-950/80 border-b border-zinc-800/80">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-zinc-300 uppercase tracking-wider font-mono">
            Preview Perbandingan Video
          </span>
          <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-amber-500/10 text-amber-400 border border-amber-500/20">
            Realtime Sync
          </span>
        </div>

        {/* View Mode Controls */}
        <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-lg p-0.5 text-xs">
          <button
            onClick={() => setViewMode('split')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition ${
              viewMode === 'split' ? 'bg-zinc-800 text-white font-medium shadow-sm' : 'text-zinc-400 hover:text-zinc-200'
            }`}
            title="Split Slider"
          >
            <SplitSquareVertical className="w-3.5 h-3.5" />
            <span className="text-[11px]">Split Slider</span>
          </button>
          <button
            onClick={() => setViewMode('side')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition ${
              viewMode === 'side' ? 'bg-zinc-800 text-white font-medium shadow-sm' : 'text-zinc-400 hover:text-zinc-200'
            }`}
            title="Side-by-side"
          >
            <Columns className="w-3.5 h-3.5" />
            <span className="text-[11px]">Side-by-Side</span>
          </button>
          <button
            onClick={() => setViewMode('toggle')}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md transition ${
              viewMode === 'toggle' ? 'bg-zinc-800 text-white font-medium shadow-sm' : 'text-zinc-400 hover:text-zinc-200'
            }`}
            title="Toggle Switch"
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="text-[11px]">Toggle</span>
          </button>
        </div>
      </div>

      {/* Video Viewport */}
      {viewMode === 'split' && (
        <div
          ref={containerRef}
          onMouseDown={handleMouseDown}
          onTouchStart={handleTouchStart}
          className="relative w-full aspect-video bg-black select-none cursor-ew-resize overflow-hidden group"
        >
          {/* Base Video: Original (Left side visually) */}
          <video
            ref={videoBeforeRef}
            src={videoUrl}
            loop
            muted={isMuted}
            playsInline
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
            className="absolute inset-0 w-full h-full object-contain pointer-events-none"
          />

          {/* Top Video: Processed / Graded (Right side visually, clipped with sliderPos) */}
          <div
            className="absolute inset-0 overflow-hidden pointer-events-none"
            style={{
              clipPath: `polygon(${sliderPos}% 0%, 100% 0%, 100% 100%, ${sliderPos}% 100%)`,
            }}
          >
            <video
              ref={videoAfterRef}
              src={videoUrl}
              loop
              muted={true}
              playsInline
              className="absolute inset-0 w-full h-full object-contain pointer-events-none"
              style={{
                filter: filterStyle,
              }}
            />

            {/* Subtle Vignette Overlay if defined */}
            {vignette > 0 && (
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: `radial-gradient(circle, transparent 60%, rgba(0,0,0,${vignette}) 100%)`,
                }}
              />
            )}
          </div>

          {/* Floating Badges */}
          <div className="absolute top-4 left-4 z-10 pointer-events-none bg-black/60 backdrop-blur-md px-2.5 py-1 rounded-md border border-white/10 text-[11px] font-mono font-medium text-zinc-300">
            {beforeLabel}
          </div>
          <div className="absolute top-4 right-4 z-10 pointer-events-none bg-amber-500/20 backdrop-blur-md px-2.5 py-1 rounded-md border border-amber-500/40 text-[11px] font-mono font-medium text-amber-300">
            {afterLabel}
          </div>

          {/* Split Handle Line */}
          <div
            className="absolute top-0 bottom-0 z-20 pointer-events-none w-0.5 bg-white shadow-[0_0_12px_rgba(255,255,255,0.8)]"
            style={{ left: `${sliderPos}%` }}
          >
            {/* Center Drag Handle Knob */}
            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white text-zinc-950 shadow-xl flex items-center justify-center border-2 border-zinc-950 text-[10px] font-bold font-mono">
              ↔
            </div>
          </div>
        </div>
      )}

      {viewMode === 'side' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-1 bg-zinc-950 p-2">
          <div className="relative aspect-video bg-black rounded-lg overflow-hidden border border-zinc-800">
            <div className="absolute top-2 left-2 z-10 bg-black/70 px-2 py-0.5 rounded text-[11px] font-mono text-zinc-300">
              {beforeLabel}
            </div>
            <video
              ref={videoBeforeRef}
              src={videoUrl}
              loop
              muted={isMuted}
              playsInline
              onTimeUpdate={handleTimeUpdate}
              onLoadedMetadata={handleLoadedMetadata}
              className="w-full h-full object-contain"
            />
          </div>

          <div className="relative aspect-video bg-black rounded-lg overflow-hidden border border-amber-500/30">
            <div className="absolute top-2 left-2 z-10 bg-amber-500/20 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded text-[11px] font-mono">
              {afterLabel}
            </div>
            <video
              ref={videoAfterRef}
              src={videoUrl}
              loop
              muted={true}
              playsInline
              className="w-full h-full object-contain"
              style={{ filter: filterStyle }}
            />
          </div>
        </div>
      )}

      {viewMode === 'toggle' && (
        <div className="relative w-full aspect-video bg-black overflow-hidden flex items-center justify-center">
          <video
            ref={videoBeforeRef}
            src={videoUrl}
            loop
            muted={isMuted}
            playsInline
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
            className="w-full h-full object-contain"
            style={{
              filter: toggleState === 'after' ? filterStyle : 'none',
            }}
          />

          <div className="absolute top-4 right-4 z-20 flex gap-2">
            <button
              onClick={() => setToggleState(toggleState === 'after' ? 'before' : 'after')}
              className="bg-zinc-900/90 backdrop-blur-md hover:bg-zinc-800 border border-zinc-700 px-3 py-1.5 rounded-lg text-xs font-mono font-medium text-white flex items-center gap-2 shadow-lg transition"
            >
              <span>Mode:</span>
              <span className={toggleState === 'after' ? 'text-amber-400 font-bold' : 'text-zinc-400 font-bold'}>
                {toggleState === 'after' ? afterLabel : beforeLabel}
              </span>
              <span className="text-[10px] text-zinc-500">(Klik toggle)</span>
            </button>
          </div>
        </div>
      )}

      {/* Bottom Transport Player Controls */}
      <div className="p-3 bg-zinc-950 border-t border-zinc-800 flex flex-col gap-2">
        {/* Timeline Scrubber */}
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono text-zinc-400 w-12 text-right">
            {formatTime(currentTime)}
          </span>
          <input
            type="range"
            min="0"
            max={duration || 100}
            step="0.05"
            value={currentTime}
            onChange={handleSeek}
            className="flex-1 h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-amber-500 focus:outline-none"
          />
          <span className="text-[11px] font-mono text-zinc-500 w-12">
            {formatTime(duration)}
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={togglePlay}
              className="p-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold transition flex items-center justify-center"
              title={isPlaying ? 'Pause' : 'Play'}
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current ml-0.5" />}
            </button>
            <button
              onClick={restartVideo}
              className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition"
              title="Restart Timeline"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition"
              title={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-zinc-500" /> : <Volume2 className="w-4 h-4 text-amber-400" />}
            </button>
          </div>

          <div className="text-xs font-mono text-zinc-400 hidden sm:block">
            {viewMode === 'split' && `Slider Split: ${Math.round(sliderPos)}% | Geser garis tengah untuk inspect`}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => {
                if (containerRef.current?.requestFullscreen) {
                  containerRef.current.requestFullscreen();
                }
              }}
              className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-zinc-200 transition"
              title="Fullscreen"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
