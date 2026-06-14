import React from 'react';
import { Link } from 'react-router-dom';
import { useMusicContext } from '../context/MusicContext';
import TrackRow from './TrackRow';
import { HeartIcon, SearchIcon } from './Icons';

const LibraryPage = () => {
  const { liked, playTrack } = useMusicContext();

  return (
    <div className="px-6 py-6 max-w-[900px] mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center shadow-xl">
          <HeartIcon size={28} filled className="text-white" />
        </div>
        <div>
          <p className="text-xs text-zinc-400 uppercase font-semibold tracking-wider">Playlist</p>
          <h1 className="text-2xl font-bold text-white">Liked Songs</h1>
          <p className="text-zinc-400 text-sm">{liked.length} song{liked.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {liked.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">💿</div>
          <h2 className="text-white font-semibold text-lg mb-2">Songs you like will appear here</h2>
          <p className="text-zinc-500 text-sm mb-6">Save songs by tapping the heart icon</p>
          <Link
            to="/music/search"
            className="inline-flex items-center gap-2 bg-purple-500 hover:bg-purple-400 text-white px-5 py-2.5 rounded-full text-sm font-medium transition-colors"
          >
            <SearchIcon size={14} />
            Find music
          </Link>
        </div>
      ) : (
        <>
          {/* Play all button */}
          <div className="mb-6">
            <button
              onClick={() => playTrack(liked[0], liked)}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-400 hover:to-pink-400 text-white px-6 py-2.5 rounded-full text-sm font-semibold transition-all hover:scale-105 shadow-lg"
            >
              ▶ Play All
            </button>
          </div>

          {/* Column headers */}
          <div className="flex items-center gap-3 px-3 py-2 border-b border-zinc-800 mb-1">
            <div className="w-8 text-center text-xs text-zinc-500">#</div>
            <div className="w-10 flex-shrink-0" />
            <div className="flex-1 text-xs text-zinc-500">Title</div>
            <div className="hidden sm:block w-32 lg:w-48 text-xs text-zinc-500">Album</div>
            <div className="w-20 flex-shrink-0" />
            <div className="w-10 text-right text-xs text-zinc-500">Time</div>
          </div>

          {/* Track list */}
          <div className="flex flex-col">
            {liked.map((track, i) => (
              <TrackRow key={track.id} track={track} index={i} tracks={liked} />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

export default LibraryPage;
