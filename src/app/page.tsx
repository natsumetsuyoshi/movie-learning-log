'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

type Movie = {
  id: number;
  title: string;
  release_date?: string;
  overview?: string;
  vote_average?: number;
};

function useDebouncedValue<T>(value: T, delayMs: number) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(t);
  }, [value, delayMs]);
  return debounced;
}

export default function Home() {
  const [queryText, setQueryText] = useState('');
  const debouncedQuery = useDebouncedValue(queryText, 350);

  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSearch = useMemo(() => debouncedQuery.trim().length >= 2, [debouncedQuery]);

  useEffect(() => {
    let cancelled = false;

    async function run() {
      if (!canSearch) {
        setMovies([]);
        setError(null);
        return;
      }
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(`/api/tmdb/search?q=${encodeURIComponent(debouncedQuery)}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!cancelled) setMovies((data?.results ?? []) as Movie[]);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : 'Unknown error');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    run();
    return () => {
      cancelled = true;
    };
  }, [debouncedQuery, canSearch]);

  return (
    <main className="mx-auto max-w-3xl p-6 space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-bold">Movie Learning Log</h1>
        <p className="text-sm text-gray-600">
          TMDBで映画を検索して、学びログにつなげる（まずは検索UI）。
        </p>
      </header>

      <section className="space-y-3">
        <input
          value={queryText}
          onChange={(e) => setQueryText(e.target.value)}
          placeholder="映画タイトルで検索（2文字以上）"
          className="w-full rounded-md border p-3"
        />

        <div className="text-sm">
          {loading && <span>検索中…</span>}
          {!loading && error && <span className="text-red-600">エラー: {error}</span>}
          {!loading && !error && !canSearch && (
            <span className="text-gray-500">2文字以上で検索します</span>
          )}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">結果</h2>

        {!loading && canSearch && !error && movies.length === 0 && (
          <p className="text-gray-500">該当なし</p>
        )}

        <ul className="grid grid-cols-1 gap-3">
          {movies.map((movie) => (
            <li key={movie.id}>
              <Link
                href={`/movies/${movie.id}`}
                className="block rounded-lg border p-4 hover:bg-gray-50 transition"
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-semibold">{movie.title}</h3>
                  <div className="text-xs text-gray-500 flex gap-2">
                    <span>{movie.release_date?.slice(0, 4) ?? '----'}</span>
                    <span>★{(movie.vote_average ?? 0).toFixed(1)}</span>
                  </div>
                </div>

                {movie.overview && (
                  <p className="mt-2 text-sm text-gray-700 line-clamp-3">{movie.overview}</p>
                )}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
