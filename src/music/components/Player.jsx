import React, { useCallback, useRef } from 'react';
import { useMusicContext } from '../context/MusicContext';
import {
  PlayIcon, PauseIcon, SkipNextIcon, SkipPrevIcon,
  ShuffleIcon, RepeatIcon, RepeatOneIcon, VolumeIcon,
  HeartIcon, QueueIcon, LoadingSpinner,
} from './Icons';

const formatTime = (secs) => {
  if (!secs || isNaN(secs)) return '0:00';
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
};

const ProgressBar = ({ currentTime, duration, seek }) => {
  const barRef = useRef(null);

  const handleClick = useCallback((e) => {
    if (!barRef.current || !duration) return;
    const rect = barRef.current.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    seek(ratio * duration);
  }, [duration, seek]);

  const handleDrag = useCallback((e) => {
    if (e.buttons !== 1) return;
    handleClick(e);
  }, [handleClick]);

  const pct = duration ? (currentTime / duration) * 100 : 0;

  return (
    <div className="flex items-center gap-2 w-full">
      <span className="text-xs text-zinc-400 w-8 text-right flex-shrink-0">{formatTime(currentTime)}</span>
      <div
        ref={barRef}
        className="relative flex-1 h-1 bg-zinc-700 rounded-full cursor-pointer group"
        onClick={handleClick}
        onMouseMove={handleDrag}
      >
        <div
          className="absolute left-0 top-0 h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-100"
          style={{ width: `${pct}%` }}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity -ml-1.5"
          style={{ left: `${pct}%` }}
        />
      </div>
      <span className="text-xs text-zinc-400 w-8 flex-shrink-0">{formatTime(duration)}</span>
    </div>
  );
};

const VolumeControl = ({ volume, isMuted, setVolume, toggleMute }) => {
  const level = isMuted ? 0 : volume;
  return (
    <div className="flex items-center gap-2">
      <button onClick={toggleMute} className="text-zinc-400 hover:text-white transition-colors">
        <VolumeIcon level={level} size={16} />
      </button>
      <div className="relative w-20 h-1 bg-zinc-700 rounded-full cursor-pointer group"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const vol = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          setVolume(vol);
        }}
        onMouseMove={(e) => {
          if (e.buttons !== 1) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const vol = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          setVolume(vol);
        }}
      >
        <div
          className="absolute left-0 top-0 h-full bg-zinc-400 group-hover:bg-purple-400 rounded-full transition-colors"
          style={{ width: `${level * 100}%` }}
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-2.5 h-2.5 bg-white rounded-full shadow opacity-0 group-hover:opacity-100 -ml-1.5"
          style={{ left: `${level * 100}%` }}
        />
      </div>
    </div>
  );
};

const Player = () => {
  const {
    currentTrack, isPlaying, isLoading, currentTime, duration,
    volume, isMuted, shuffle, repeat,
    togglePlay, next, prev, seek, setVolume, toggleMute,
    setShuffle, cycleRepeat, toggleLike, isLiked,
    showQueue, setShowQueue,
  } = useMusicContext();

  const liked = currentTrack ? isLiked(currentTrack.id) : false;

  if (!currentTrack) {
    return (
      <div className="h-[90px] border-t border-zinc-800 bg-zinc-950 flex items-center justify-center">
        <p className="text-zinc-600 text-sm">Select a track to start playing</p>
      </div>
    );
  }

  return (
    <div className="h-[90px] border-t border-zinc-800 bg-zinc-950/95 backdrop-blur-md flex items-center px-4 gap-4 flex-shrink-0">
      {/* Track info */}
      <div className="flex items-center gap-3 w-[220px] flex-shrink-0">
        <div className="w-12 h-12 rounded-lg overflow-hidden bg-zinc-800 flex-shrink-0 shadow-lg">
          {currentTrack.artworkSmall ? (
            <img src={currentTrack.artworkSmall} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-zinc-600">♪</div>
          )}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium text-white truncate">{currentTrack.title}</p>
          <p className="text-xs text-zinc-400 truncate">{currentTrack.artist}</p>
        </div>
        <button
          onClick={() => toggleLike(currentTrack)}
          className={`flex-shrink-0 p-1 rounded-full transition-all hover:scale-110 ${liked ? 'text-pink-500' : 'text-zinc-500 hover:text-white'}`}
        >
          <HeartIcon size={14} filled={liked} />
        </button>
      </div>

      {/* Center controls */}
      <div className="flex-1 flex flex-col items-center gap-2 min-w-0">
        {/* Buttons */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setShuffle((s) => !s)}
            className={`transition-all hover:scale-110 ${shuffle ? 'text-purple-400' : 'text-zinc-400 hover:text-white'}`}
            title="Shuffle"
          >
            <ShuffleIcon size={16} />
          </button>
          <button
            onClick={prev}
            className="text-zinc-300 hover:text-white hover:scale-110 transition-all"
          >
            <SkipPrevIcon size={20} />
          </button>
          <button
            onClick={togglePlay}
            className="bg-white text-black rounded-full p-2.5 hover:scale-105 transition-all shadow-lg"
          >
            {isLoading ? (
              <LoadingSpinner size={18} className="text-black" />
            ) : isPlaying ? (
              <PauseIcon size={18} />
            ) : (
              <PlayIcon size={18} />
            )}
          </button>
          <button
            onClick={next}
            className="text-zinc-300 hover:text-white hover:scale-110 transition-all"
          >
            <SkipNextIcon size={20} />
          </button>
          <button
            onClick={cycleRepeat}
            className={`transition-all hover:scale-110 ${repeat !== 'none' ? 'text-purple-400' : 'text-zinc-400 hover:text-white'}`}
            title={`Repeat: ${repeat}`}
          >
            {repeat === 'one' ? <RepeatOneIcon size={16} /> : <RepeatIcon size={16} />}
          </button>
        </div>

        {/* Progress */}
        <ProgressBar currentTime={currentTime} duration={duration} seek={seek} />
      </div>

      {/* Right controls */}
      <div className="flex items-center gap-3 w-[220px] justify-end flex-shrink-0">
        <VolumeControl volume={volume} isMuted={isMuted} setVolume={setVolume} toggleMute={toggleMute} />
        <button
          onClick={() => setShowQueue((q) => !q)}
          className={`p-1.5 rounded transition-all hover:scale-110 ${showQueue ? 'text-purple-400' : 'text-zinc-400 hover:text-white'}`}
          title="Queue"
        >
          <QueueIcon size={16} />
        </button>
      </div>
    </div>
  );
};

export default Player;
