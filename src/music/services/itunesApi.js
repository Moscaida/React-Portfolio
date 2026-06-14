const BASE = 'https://itunes.apple.com';

const normalizeTrack = (item) => ({
  id: item.trackId,
  title: item.trackName || 'Unknown Track',
  artist: item.artistName || 'Unknown Artist',
  album: item.collectionName || 'Unknown Album',
  artwork: (item.artworkUrl100 || '').replace('100x100bb', '600x600bb'),
  artworkSmall: (item.artworkUrl100 || '').replace('100x100bb', '200x200bb'),
  preview: item.previewUrl || null,
  duration: Math.round((item.trackTimeMillis || 0) / 1000),
  genre: item.primaryGenreName || 'Unknown',
  releaseDate: item.releaseDate || '',
  explicit: item.trackExplicitness === 'explicit',
});

export const searchTracks = async (query, limit = 25) => {
  const url = `${BASE}/search?term=${encodeURIComponent(query)}&media=music&entity=song&limit=${limit}&country=US`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Search failed');
  const data = await res.json();
  return data.results.filter((r) => r.previewUrl && r.trackId).map(normalizeTrack);
};

const GENRE_TERMS = {
  pop: 'top pop hits 2024',
  rock: 'best rock classics',
  hiphop: 'hip hop rap',
  electronic: 'electronic dance EDM',
  rnb: 'r&b soul',
  country: 'country music',
  jazz: 'jazz',
  classical: 'classical orchestra',
  latin: 'latin reggaeton',
  indie: 'indie alternative',
  metal: 'metal rock',
  reggae: 'reggae',
};

export const getByGenre = async (genre, limit = 12) =>
  searchTracks(GENRE_TERMS[genre] || genre, limit);

export const getFeaturedSections = async () => {
  const sections = [
    { id: 'trending', label: 'Trending Now', query: 'top hits 2024' },
    { id: 'pop', label: 'Pop Hits', query: 'pop songs 2024' },
    { id: 'hiphop', label: 'Hip-Hop & Rap', query: 'hip hop rap drake' },
    { id: 'electronic', label: 'Electronic', query: 'electronic house music' },
    { id: 'rnb', label: 'R&B Soul', query: 'rnb soul music' },
  ];

  const results = await Promise.allSettled(
    sections.map((s) => searchTracks(s.query, 10))
  );

  return sections.map((s, i) => ({
    ...s,
    tracks:
      results[i].status === 'fulfilled' ? results[i].value : [],
  }));
};

export const GENRES = [
  { id: 'pop', label: 'Pop', color: '#e91e63', emoji: '🎵' },
  { id: 'rock', label: 'Rock', color: '#f44336', emoji: '🎸' },
  { id: 'hiphop', label: 'Hip-Hop', color: '#9c27b0', emoji: '🎤' },
  { id: 'electronic', label: 'Electronic', color: '#00bcd4', emoji: '🎧' },
  { id: 'rnb', label: 'R&B', color: '#ff9800', emoji: '🎶' },
  { id: 'country', label: 'Country', color: '#8bc34a', emoji: '🤠' },
  { id: 'jazz', label: 'Jazz', color: '#3f51b5', emoji: '🎷' },
  { id: 'classical', label: 'Classical', color: '#795548', emoji: '🎻' },
  { id: 'latin', label: 'Latin', color: '#ff5722', emoji: '💃' },
  { id: 'indie', label: 'Indie', color: '#607d8b', emoji: '🌿' },
];
