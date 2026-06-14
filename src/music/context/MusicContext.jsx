import React, {
  createContext,
  useContext,
  useState,
  useRef,
  useCallback,
  useEffect,
} from 'react';

const MusicContext = createContext(null);

export const useMusicContext = () => {
  const ctx = useContext(MusicContext);
  if (!ctx) throw new Error('useMusicContext must be within MusicProvider');
  return ctx;
};

export const MusicProvider = ({ children }) => {
  const [queue, setQueue] = useState([]);
  const [queueIndex, setQueueIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState('none'); // 'none' | 'all' | 'one'
  const [isLoading, setIsLoading] = useState(false);
  const [showQueue, setShowQueue] = useState(false);
  const [liked, setLiked] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('veezee_liked') || '[]');
    } catch {
      return [];
    }
  });

  const audioRef = useRef(null);
  const shuffleHistoryRef = useRef([]);

  useEffect(() => {
    const audio = new Audio();
    audio.volume = 0.7;
    audioRef.current = audio;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime);
    const onDuration = () => setDuration(isNaN(audio.duration) ? 0 : audio.duration);
    const onCanPlay = () => setIsLoading(false);
    const onWaiting = () => setIsLoading(true);
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => advanceNext();

    audio.addEventListener('timeupdate', onTimeUpdate);
    audio.addEventListener('durationchange', onDuration);
    audio.addEventListener('canplay', onCanPlay);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('play', onPlay);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnded);

    return () => {
      audio.pause();
      audio.src = '';
      audio.removeEventListener('timeupdate', onTimeUpdate);
      audio.removeEventListener('durationchange', onDuration);
      audio.removeEventListener('canplay', onCanPlay);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('play', onPlay);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnded);
    };
  }, []);

  const currentTrack = queue[queueIndex] || null;

  const advanceNext = useCallback(() => {
    setQueue((q) => {
      setRepeat((r) => {
        if (r === 'one') {
          audioRef.current.currentTime = 0;
          audioRef.current.play().catch(() => {});
          return r;
        }
        setQueueIndex((idx) => {
          setShuffle((sh) => {
            let nextIdx;
            if (sh) {
              nextIdx = Math.floor(Math.random() * q.length);
            } else {
              nextIdx = idx + 1;
              if (nextIdx >= q.length) {
                if (r === 'all') nextIdx = 0;
                else {
                  setIsPlaying(false);
                  return idx;
                }
              }
            }
            if (q[nextIdx]?.preview) {
              audioRef.current.src = q[nextIdx].preview;
              audioRef.current.play().catch(() => {});
            }
            return nextIdx;
          });
          return idx;
        });
        return r;
      });
      return q;
    });
  }, []);

  const playTrack = useCallback((track, tracks = null) => {
    if (!track?.preview) return;
    const list = tracks?.length ? tracks : [track];
    const idx = Math.max(0, list.findIndex((t) => t.id === track.id));

    setQueue(list);
    setQueueIndex(idx);
    setIsLoading(true);

    const audio = audioRef.current;
    audio.src = track.preview;
    audio.play().catch(() => setIsLoading(false));
  }, []);

  const playFromQueue = useCallback((idx) => {
    setQueue((q) => {
      if (!q[idx]?.preview) return q;
      setQueueIndex(idx);
      audioRef.current.src = q[idx].preview;
      audioRef.current.play().catch(() => {});
      return q;
    });
  }, []);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!currentTrack) return;
    if (isPlaying) audio.pause();
    else audio.play().catch(() => {});
  }, [isPlaying, currentTrack]);

  const next = useCallback(() => {
    setQueue((q) => {
      if (!q.length) return q;
      setShuffle((sh) => {
        setQueueIndex((idx) => {
          let nextIdx = sh
            ? Math.floor(Math.random() * q.length)
            : (idx + 1) % q.length;
          if (q[nextIdx]?.preview) {
            audioRef.current.src = q[nextIdx].preview;
            audioRef.current.play().catch(() => {});
          }
          return nextIdx;
        });
        return sh;
      });
      return q;
    });
  }, []);

  const prev = useCallback(() => {
    if (audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
      return;
    }
    setQueue((q) => {
      setQueueIndex((idx) => {
        const prevIdx = Math.max(0, idx - 1);
        if (q[prevIdx]?.preview) {
          audioRef.current.src = q[prevIdx].preview;
          audioRef.current.play().catch(() => {});
        }
        return prevIdx;
      });
      return q;
    });
  }, []);

  const seek = useCallback((time) => {
    audioRef.current.currentTime = time;
    setCurrentTime(time);
  }, []);

  const setVolume = useCallback((vol) => {
    const clamped = Math.max(0, Math.min(1, vol));
    setVolumeState(clamped);
    audioRef.current.volume = clamped;
    if (clamped > 0) setIsMuted(false);
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((m) => {
      audioRef.current.volume = m ? volume : 0;
      return !m;
    });
  }, [volume]);

  const cycleRepeat = useCallback(() => {
    setRepeat((r) => (r === 'none' ? 'all' : r === 'all' ? 'one' : 'none'));
  }, []);

  const addToQueue = useCallback((track) => {
    setQueue((prev) => [...prev, track]);
  }, []);

  const removeFromQueue = useCallback((idx) => {
    setQueue((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      setQueueIndex((qi) => (idx < qi ? qi - 1 : qi));
      return next;
    });
  }, []);

  const toggleLike = useCallback((track) => {
    setLiked((prev) => {
      const exists = prev.find((t) => t.id === track.id);
      const next = exists
        ? prev.filter((t) => t.id !== track.id)
        : [...prev, track];
      localStorage.setItem('veezee_liked', JSON.stringify(next));
      return next;
    });
  }, []);

  const isLiked = useCallback(
    (trackId) => liked.some((t) => t.id === trackId),
    [liked]
  );

  const value = {
    queue,
    queueIndex,
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    shuffle,
    repeat,
    isLoading,
    showQueue,
    liked,
    setShowQueue,
    playTrack,
    playFromQueue,
    togglePlay,
    next,
    prev,
    seek,
    setVolume,
    toggleMute,
    setShuffle,
    cycleRepeat,
    addToQueue,
    removeFromQueue,
    toggleLike,
    isLiked,
  };

  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>;
};
