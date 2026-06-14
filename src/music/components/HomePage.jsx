import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getFeaturedSections, GENRES, getByGenre } from '../services/itunesApi';
import TrackCard from './TrackCard';
import TrackRow from './TrackRow';
import { SearchIcon, LoadingSpinner } from './Icons';

const SectionRow = ({ label, tracks }) => {
  if (!tracks?.length) return null;
  return (
    <section className="mb-8">
      <h2 className="text-lg font-bold text-white mb-4">{label}</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
        {tracks.map((track) => (
          <TrackCard key={track.id} track={track} tracks={tracks} />
        ))}
      </div>
    </section>
  );
};

const GenreGrid = () => (
  <section className="mb-8">
    <h2 className="text-lg font-bold text-white mb-4">Browse by Genre</h2>
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
      {GENRES.map((g) => (
        <Link
          key={g.id}
          to={`/music/search?genre=${g.id}`}
          className="relative rounded-xl overflow-hidden h-24 flex items-end p-3 font-bold text-white text-sm shadow-lg hover:scale-105 transition-transform"
          style={{ background: `linear-gradient(135deg, ${g.color}cc, ${g.color}44)`, backgroundColor: g.color }}
        >
          <span className="z-10 drop-shadow">{g.label}</span>
          <span className="absolute top-2 right-3 text-3xl opacity-60">{g.emoji}</span>
        </Link>
      ))}
    </div>
  </section>
);

const Greeting = () => {
  const hour = new Date().getHours();
  const label = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  return <h1 className="text-2xl font-bold text-white mb-6">{label}</h1>;
};

const HomePage = () => {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getFeaturedSections()
      .then((data) => { if (!cancelled) setSections(data); })
      .catch((e) => { if (!cancelled) setError(e.message); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="px-6 py-6 max-w-[1400px] mx-auto">
      {/* Mobile search shortcut */}
      <div className="md:hidden mb-4">
        <Link
          to="/music/search"
          className="flex items-center gap-3 bg-zinc-800 rounded-xl px-4 py-3 text-zinc-400"
        >
          <SearchIcon size={16} />
          <span className="text-sm">Search for songs, artists…</span>
        </Link>
      </div>

      <Greeting />

      {loading && (
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <LoadingSpinner size={32} className="text-purple-400" />
            <p className="text-zinc-400 text-sm">Loading music…</p>
          </div>
        </div>
      )}

      {error && (
        <div className="text-center py-20">
          <p className="text-zinc-500 mb-2">Failed to load music</p>
          <p className="text-zinc-600 text-sm">{error}</p>
        </div>
      )}

      {!loading && !error && (
        <>
          {sections.map((section) => (
            <SectionRow key={section.id} label={section.label} tracks={section.tracks} />
          ))}
          <GenreGrid />
        </>
      )}
    </div>
  );
};

export default HomePage;
