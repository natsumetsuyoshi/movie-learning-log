'use client';

import { useState } from 'react';
import { MOOD_LABEL, type Mood } from '@/lib/recommend';
import Button from '@mui/material/Button';
import Link from 'next/link';

type RecItem = {
  id: number;
  title: string;
  overview: string;
  year: string;
  rating: number;
  reason: string;
};

export default function RecommendPage() {
  const [mood, setMood] = useState<Mood>('light');
  const [loading, setLoading] = useState(false);
  const [items, setItems] = useState<RecItem[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function run() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/tmdb/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mood }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setItems((data?.results ?? []) as RecItem[]);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl p-6 space-y-6">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold">気分で映画をおすすめ</h1>
        <p className="text-sm text-gray-600">
          TMDBのデータをルールベースで並べ替えて推薦（理由 + 概要）。
        </p>
      </header>

      <section className="flex flex-wrap gap-2 items-center">
        {(Object.keys(MOOD_LABEL) as Mood[]).map((key) => (
          <Button
            key={key}
            onClick={() => setMood(key)}
            variant="outlined"
            aria-pressed={mood === key}
            sx={{
              borderRadius: '9999px',
              borderColor: mood === key ? '#2563eb' : '#d1d5db',
              color: mood === key ? '#ffffff' : '#111827',
              backgroundColor: mood === key ? '#2563eb' : '#ffffff',
              px: 1.5,
              py: 1,
              fontSize: '0.875rem',
              fontWeight: 500,
              lineHeight: 1.25,
              minWidth: 'auto',
              textTransform: 'none',
              transition: 'background-color 150ms ease, border-color 150ms ease, color 150ms ease',
              '&:hover': {
                borderColor: '#2563eb',
                backgroundColor: '#2563eb',
                color: '#ffffff',
              },
            }}
          >
            {MOOD_LABEL[key]}
          </Button>
        ))}

        <button
          onClick={run}
          className="ml-auto rounded-md bg-black text-white px-4 py-2"
          disabled={loading}
        >
          {loading ? '生成中…' : 'おすすめを見る'}
        </button>
      </section>

      {error && <p className="text-sm text-red-600">エラー: {error}</p>}

      <section className="space-y-3">
        {items.map((x) => (
          <div key={x.id} className="rounded-lg border p-4 space-y-2">
            <div className="flex items-baseline justify-between gap-3">
              <Link href={`/movies/${x.id}`} className="font-semibold hover:underline">
                {x.title}
              </Link>
              <div className="text-xs text-gray-500 flex gap-2">
                <span>{x.year}</span>
                <span>★{x.rating.toFixed(1)}</span>
              </div>
            </div>

            <p className="text-sm">
              <span className="font-semibold">理由：</span>
              {x.reason}
            </p>

            {x.overview && <p className="text-sm text-gray-700 line-clamp-4">{x.overview}</p>}
          </div>
        ))}
      </section>
    </main>
  );
}
