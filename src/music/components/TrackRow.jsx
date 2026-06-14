import React, { useState } from 'react';
import { useMusicContext } from '../context/MusicContext';
import { PlayIcon, PauseIcon, HeartIcon, PlusIcon, LoadingSpinner } from './Icons';

const formatTime = (secs) => {
  if (!secs || isNaN(secs)) return '--:--';
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
};

const TrackRow = ({ track, index, tracks, showIndex = true, compact = false }) => {
  const { playTrack, currentTrack, isPlaying, isLoading, toggleLike, isLiked, addToQueue, togglePlay } = useMusicContext();
  const [hovered, setHovered] = useState(false);

  const isActive = currentTrack?.id === track.id;
  const liked = isLiked(track.id);

  const handlePlay = (e) => {
    e.stopPropagation();
    if (isActive) {
      togglePlay();
    } else {
      playTrack(track, tracks);
    }
  };

  const handleLike = (e) => {
    e.stopPropagation();
    toggleLike(track);
  };

  const handleAddToQueue = (e) => {
    e.stopPropagation();
    addToQueue(track);
  };

  return (
    <div
      className={`group flex items-center gap-3 px-3 py-2 rounded-lg cursor-pointer transition-all duration-150
        ${isActive ? 'bg-white/10' : 'hover:bg-white/5'}
        ${compact ? 'py-1.5' : 'py-2.5'}
      `}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={handlePlay}
    >
      {/* Index / Play indicator */}
      {showIndex && (
        <div className="w-8 flex-shrink-0 flex items-center justify-center">
          {isActive && isLoading ? (
            <LoadingSpinner size={14} className="text-purple-400" />
          ) : hovered || (isActive) ? (
            <button
              onClick={handlePlay}
              className="text-white hover:scale-110 transition-transform"
            >
              {isActive && isPlaying ? <PauseIcon size={14} /> : <PlayIcon size={14} />}
            </button>
          ) : (
            <span className={`text-sm ${isActive ? 'text-purple-400 font-bold' : 'text-zinc-500'}`}>
              {index + 1}
            </span>
          )}
        </div>
      )}

      {/* Artwork */}
      <div className={`flex-shrink-0 rounded overflow-hidden bg-zinc-800 ${compact ? 'w-8 h-8' : 'w-10 h-10'}`}>
        {track.artworkSmall ? (
          <img
            src={track.artworkSmall}
            alt={track.album}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-zinc-600">♪</div>
        )}
      </div>

      {/* Title + Artist */}
      <div className="flex-1 min-w-0">
        <p className={`font-medium truncate text-sm ${isActive ? 'text-purple-300' : 'text-white'}`}>
          {track.title}
          {track.explicit && <span className="ml-1.5 text-[9px] bg-zinc-600 text-zinc-300 px-1 py-0.5 rounded uppercase font-bold align-middle">E</span>}
        </p>
        <p className="text-xs text-zinc-400 truncate">{track.artist}</p>
      </div>

      {/* Album (hidden on small) */}
      {!compact && (
        <p className="hidden sm:block flex-shrink-0 w-32 lg:w-48 text-xs text-zinc-500 truncate">{track.album}</p>
      )}

      {/* Actions */}
      <div className={`flex items-center gap-1 flex-shrink-0 transition-opacity ${hovered || liked ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
        <button
          onClick={handleLike}
          className={`p-1.5 rounded-full hover:scale-110 transition-all ${liked ? 'text-pink-500' : 'text-zinc-400 hover:text-white'}`}
          title={liked ? 'Unlike' : 'Like'}
        >
          <HeartIcon size={14} filled={liked} />
        </button>
        <button
          onClick={handleAddToQueue}
          className="p-1.5 rounded-full text-zinc-400 hover:text-white hover:scale-110 transition-all"
          title="Add to queue"
        >
          <PlusIcon size={14} />
        </button>
      </div>

      {/* Duration */}
      <span className="flex-shrink-0 w-10 text-right text-xs text-zinc-500">{formatTime(track.duration)}</span>
    </div>
  );
};

export default TrackRow;
