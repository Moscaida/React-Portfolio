import React from 'react';
import { NavLink } from 'react-router-dom';
import { HomeIcon, SearchIcon, LibraryIcon } from './Icons';

const BottomNav = () => (
  <nav className="md:hidden fixed bottom-[90px] left-0 right-0 z-10 bg-zinc-950 border-t border-zinc-800 flex">
    {[
      { to: '/music', icon: HomeIcon, label: 'Home' },
      { to: '/music/search', icon: SearchIcon, label: 'Search' },
      { to: '/music/library', icon: LibraryIcon, label: 'Library' },
    ].map(({ to, icon: Icon, label }) => (
      <NavLink
        key={to}
        to={to}
        end={to === '/music'}
        className={({ isActive }) =>
          `flex-1 flex flex-col items-center gap-1 py-2.5 text-xs font-medium transition-colors ${
            isActive ? 'text-purple-400' : 'text-zinc-500'
          }`
        }
      >
        <Icon size={20} />
        <span>{label}</span>
      </NavLink>
    ))}
  </nav>
);

export default BottomNav;
