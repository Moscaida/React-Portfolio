import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { searchTracks, getByGenre, GENRES } from '../services/itunesApi';
import TrackRow from './TrackRow';
import { SearchIcon, LoadingSpinner, XIcon } from './Icons';
import { Link } from 'react-router-dom';

const useDebounce = (value, delay) => {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
};

const SearchPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initQuery = searchParams.get('q') || '';
  const initGenre = searchParams.get('genre') || '';

  const [query, setQuery] = useState(initQuery);
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [activeGenre, setActiveGenre] = useState(initGenre);
  const inputRef = useRef(null);

  const debouncedQuery = useDebounce(query, 400);

  const doSearch = useCallback(async (term, genre) => {
    if (!term && !genre) { setTracks([]); return; }
    setLoading(true);
    setError(null);
    try {
      const results = genre ? await getByGenre(genre, 30) : await searchTracks(term, 30);
      setTracks(results);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    doSearch(debouncedQuery, activeGenre);
  }, [debouncedQuery, activeGenre, doSearch]);

  useEffect(() => {
    const params = {};
    if (debouncedQuery) params.q = debouncedQuery;
    if (activeGenre) params.genre = activeGenre;
    setSearchParams(params, { replace: true });
  }, [debouncedQuery, activeGenre, setSearchParams]);

  useEffect(() => {
    if (!initGenre) inputRef.current?.focus();
    if (initGenre) doSearch('', initGenre);
  }, []);

  const handleGenre = (genreId) => {
    setActiveGenre(genreId === activeGenre ? '' : genreId);
    setQuery('');
  };

  const clearSearch = () => {
    setQuery('');
    setActiveGenre('');
    setTracks([]);
    inputRef.current?.focus();
  };

  const showBrowse = !query && !activeGenre;

  return (
    <div className="px-6 py-6 max-w-[900px] mx-auto">
      {/* Search bar */}
      <div className="relative mb-6">
        <SearchIcon size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setActiveGenre(''); }}
          placeholder="Search songs, artists, albums…"
          className="w-full bg-zinc-800 text-white placeholder-zinc-500 rounded-xl pl-11 pr-11 py-3.5 text-sm outline-none focus:ring-2 focus:ring-purple-500/50 transition-all"
        />
        {(query || activeGenre) && (
          <button
            onClick={clearSearch}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white p-1 transition-colors"
          >
            <XIcon size={16} />
          </button>
        )}
      </div>

      {/* Genre chips */}
      <div className="flex flex-wrap gap-2 mb-6">
        {GENRES.map((g) => (
          <button
            key={g.id}
            onClick={() => handleGenre(g.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              activeGenre === g.id
                ? 'bg-purple-500 text-white'
                : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
            }`}
          >
            {g.emoji} {g.label}
          </button>
        ))}
      </div>

      {/* Browse / empty state */}
      {showBrowse && (
        <div>
          <h2 className="text-lg font-bold text-white mb-4">Browse All Genres</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {GENRES.map((g) => (
              <button
                key={g.id}
                onClick={() => handleGenre(g.id)}
                className="relative rounded-xl overflow-hidden h-24 flex items-end p-3 font-bold text-white text-sm shadow-lg hover:scale-105 transition-transform text-left"
                style={{ background: `linear-gradient(135deg, ${g.color}cc, ${g.color}44)`, backgroundColor: g.color }}
              >
                <span className="z-10 drop-shadow">{g.label}</span>
                <span className="absolute top-2 right-3 text-3xl opacity-60">{g.emoji}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-20">
          <LoadingSpinner size={28} className="text-purple-400" />
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="text-center py-16">
          <p className="text-zinc-500">Something went wrong. Try again.</p>
        </div>
      )}

      {/* No results */}
      {!loading && !error && !showBrowse && tracks.length === 0 && (query || activeGenre) && (
        <div className="text-center py-16">
          <p className="text-4xl mb-3">🔍</p>
          <p className="text-zinc-400 font-medium">No results found</p>
          <p className="text-zinc-600 text-sm mt-1">Try a different search term</p>
        </div>
      )}

      {/* Results */}
      {!loading && tracks.length > 0 && (
        <div>
          <p className="text-zinc-500 text-xs mb-3">
            {activeGenre ? GENRES.find(g => g.id === activeGenre)?.label : `Results for "${query}"`}
            {' '}· {tracks.length} songs
          </p>
          <div className="flex flex-col">
            {tracks.map((track, i) => (
              <TrackRow key={track.id} track={track} index={i} tracks={tracks} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchPage;
