import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { MusicProvider } from '../context/MusicContext';
import Sidebar from './Sidebar';
import Player from './Player';
import BottomNav from './BottomNav';
import HomePage from './HomePage';
import SearchPage from './SearchPage';
import LibraryPage from './LibraryPage';
import QueuePanel from './QueuePanel';
import { useMusicContext } from '../context/MusicContext';

const MusicLayout = () => {
  const { showQueue } = useMusicContext();

  return (
    <div className="flex h-screen bg-[#0d0d0d] text-white overflow-hidden">
      {/* Sidebar */}
      <Sidebar />

      {/* Main + player column */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Scrollable content */}
        <main className="flex-1 overflow-y-auto pb-4 scrollbar-thin">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/library" element={<LibraryPage />} />
          </Routes>
        </main>

        {/* Fixed bottom player */}
        <Player />
      </div>

      {/* Queue panel */}
      {showQueue && <QueuePanel />}

      {/* Mobile bottom nav */}
      <BottomNav />
    </div>
  );
};

const MusicApp = () => (
  <MusicProvider>
    <MusicLayout />
  </MusicProvider>
);

export default MusicApp;
