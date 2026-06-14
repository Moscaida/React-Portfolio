import React from 'react';
import { NavLink } from 'react-router-dom';
import { useMusicContext } from '../context/MusicContext';
import { HomeIcon, SearchIcon, LibraryIcon, HeartIcon, MusicNoteIcon, ExternalLinkIcon } from './Icons';

const NavItem = ({ to, icon: Icon, label }) => (
  <NavLink
    to={to}
    end={to === '/music'}
    className={({ isActive }) =>
      `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
        isActive
          ? 'bg-white/10 text-white'
          : 'text-zinc-400 hover:text-white hover:bg-white/5'
      }`
    }
  >
    <Icon size={18} />
    <span>{label}</span>
  </NavLink>
);

const Sidebar = () => {
  const { liked, currentTrack, playTrack } = useMusicContext();

  return (
    <aside className="hidden md:flex flex-col w-56 bg-zinc-950 border-r border-zinc-800 flex-shrink-0 py-4">
      {/* Logo */}
      <div className="px-5 mb-6">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
            <MusicNoteIcon size={14} className="text-white" />
          </div>
          <span className="font-bold text-white text-lg tracking-tight">Veezee</span>
        </div>
      </div>

      {/* Main nav */}
      <nav className="flex flex-col gap-1 px-2">
        <NavItem to="/music" icon={HomeIcon} label="Home" />
        <NavItem to="/music/search" icon={SearchIcon} label="Search" />
        <NavItem to="/music/library" icon={LibraryIcon} label="Your Library" />
      </nav>

      <div className="mt-4 px-4 border-t border-zinc-800 pt-4">
        <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-3">Liked Songs</p>
        {liked.length === 0 ? (
          <p className="text-xs text-zinc-600">No liked songs yet</p>
        ) : (
          <div className="flex flex-col gap-1">
            {liked.slice(0, 6).map((track) => (
              <button
                key={track.id}
                onClick={() => playTrack(track, liked)}
                className={`flex items-center gap-2 p-1.5 rounded-lg hover:bg-white/5 transition-colors text-left w-full ${
                  currentTrack?.id === track.id ? 'text-purple-300' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {track.artworkSmall ? (
                  <img src={track.artworkSmall} alt="" className="w-7 h-7 rounded object-cover flex-shrink-0" />
                ) : (
                  <div className="w-7 h-7 rounded bg-zinc-800 flex items-center justify-center flex-shrink-0">
                    <HeartIcon size={10} />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-xs font-medium truncate">{track.title}</p>
                  <p className="text-[10px] text-zinc-600 truncate">{track.artist}</p>
                </div>
              </button>
            ))}
            {liked.length > 6 && (
              <NavLink to="/music/library" className="text-xs text-zinc-500 hover:text-purple-400 transition-colors mt-1 px-1.5">
                +{liked.length - 6} more
              </NavLink>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-auto px-4 pt-4 border-t border-zinc-800">
        <a
          href="/"
          className="flex items-center gap-2 text-xs text-zinc-600 hover:text-zinc-400 transition-colors"
        >
          <ExternalLinkIcon size={12} />
          Back to Portfolio
        </a>
      </div>
    </aside>
  );
};

export default Sidebar;
