import React from 'react';
import { useMusicContext } from '../context/MusicContext';
import { XIcon, PlayIcon, PauseIcon } from './Icons';

const QueuePanel = () => {
  const { queue, queueIndex, currentTrack, isPlaying, setShowQueue, playFromQueue, removeFromQueue } = useMusicContext();

  const upcoming = queue.slice(queueIndex + 1);

  return (
    <div className="w-72 bg-zinc-950 border-l border-zinc-800 flex flex-col flex-shrink-0">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-zinc-800">
        <h3 className="font-semibold text-white text-sm">Queue</h3>
        <button
          onClick={() => setShowQueue(false)}
          className="text-zinc-400 hover:text-white transition-colors"
        >
          <XIcon size={16} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Now playing */}
        {currentTrack && (
          <div className="px-4 py-3">
            <p className="text-xs text-zinc-500 uppercase font-semibold tracking-wider mb-2">Now Playing</p>
            <div className="flex items-center gap-3 bg-white/5 rounded-lg p-2">
              {currentTrack.artworkSmall ? (
                <img src={currentTrack.artworkSmall} alt="" className="w-9 h-9 rounded object-cover flex-shrink-0" />
              ) : (
                <div className="w-9 h-9 rounded bg-zinc-800 flex-shrink-0" />
              )}
              <div className="min-w-0">
                <p className="text-sm font-medium text-purple-300 truncate">{currentTrack.title}</p>
                <p className="text-xs text-zinc-400 truncate">{currentTrack.artist}</p>
              </div>
            </div>
          </div>
        )}

        {/* Upcoming */}
        {upcoming.length > 0 && (
          <div className="px-4 pb-4">
            <p className="text-xs text-zinc-500 uppercase font-semibold tracking-wider mb-2">Next Up</p>
            <div className="flex flex-col gap-1">
              {upcoming.map((track, i) => {
                const realIdx = queueIndex + 1 + i;
                return (
                  <div
                    key={`${track.id}-${realIdx}`}
                    className="group flex items-center gap-2.5 p-2 rounded-lg hover:bg-white/5 cursor-pointer"
                    onClick={() => playFromQueue(realIdx)}
                  >
                    {track.artworkSmall ? (
                      <img src={track.artworkSmall} alt="" className="w-8 h-8 rounded object-cover flex-shrink-0" />
                    ) : (
                      <div className="w-8 h-8 rounded bg-zinc-800 flex-shrink-0" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-medium text-white truncate">{track.title}</p>
                      <p className="text-[10px] text-zinc-400 truncate">{track.artist}</p>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); removeFromQueue(realIdx); }}
                      className="opacity-0 group-hover:opacity-100 text-zinc-500 hover:text-white transition-all p-1"
                    >
                      <XIcon size={12} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {upcoming.length === 0 && !currentTrack && (
          <div className="px-4 py-8 text-center">
            <p className="text-zinc-500 text-sm">Queue is empty</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default QueuePanel;
