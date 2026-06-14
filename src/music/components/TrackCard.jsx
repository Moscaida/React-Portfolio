import React, { useState } from 'react';
import { useMusicContext } from '../context/MusicContext';
import { PlayIcon, PauseIcon, HeartIcon, LoadingSpinner } from './Icons';

const TrackCard = ({ track, tracks }) => {
  const { playTrack, currentTrack, isPlaying, isLoading, toggleLike, isLiked, togglePlay } = useMusicContext();
  const [hovered, setHovered] = useState(false);

  const isActive = currentTrack?.id === track.id;
  const liked = isLiked(track.id);

  const handlePlay = (e) => {
    e.stopPropagation();
    if (isActive) togglePlay();
    else playTrack(track, tracks);
  };

  const handleLike = (e) => {
    e.stopPropagation();
    toggleLike(track);
  };

  return (
    <div
      className="group relative bg-zinc-900 hover:bg-zinc-800 rounded-xl p-3 cursor-pointer transition-all duration-200"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={handlePlay}
    >
      {/* Artwork */}
      <div className="relative aspect-square rounded-lg overflow-hidden bg-zinc-800 mb-3 shadow-lg">
        {track.artwork ? (
          <img
            src={track.artwork}
            alt={track.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl text-zinc-700">♪</div>
        )}

        {/* Overlay */}
        <div className={`absolute inset-0 bg-black/40 flex items-center justify-center transition-opacity duration-200 ${hovered || isActive ? 'opacity-100' : 'opacity-0'}`}>
          <button
            onClick={handlePlay}
            className="bg-purple-500 hover:bg-purple-400 text-white rounded-full p-3 shadow-xl hover:scale-110 transition-all"
          >
            {isActive && isLoading ? (
              <LoadingSpinner size={18} />
            ) : isActive && isPlaying ? (
              <PauseIcon size={18} />
            ) : (
              <PlayIcon size={18} />
            )}
          </button>
        </div>

        {/* Like button */}
        <button
          onClick={handleLike}
          className={`absolute top-2 right-2 p-1.5 rounded-full transition-all ${liked ? 'opacity-100 text-pink-500' : 'opacity-0 group-hover:opacity-100 text-white hover:text-pink-400'}`}
        >
          <HeartIcon size={14} filled={liked} />
        </button>

        {/* Playing indicator */}
        {isActive && !hovered && (
          <div className="absolute bottom-2 right-2 flex gap-0.5 items-end">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className={`w-1 bg-purple-400 rounded-sm ${isPlaying ? 'animate-music-bar' : ''}`}
                style={{
                  height: `${8 + i * 4}px`,
                  animationDelay: `${i * 0.15}s`,
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Info */}
      <p className={`font-semibold text-sm truncate ${isActive ? 'text-purple-300' : 'text-white'}`}>
        {track.title}
      </p>
      <p className="text-xs text-zinc-400 truncate mt-0.5">{track.artist}</p>
    </div>
  );
};

export default TrackCard;
