'use client';

import { useState } from 'react';
import { MOOD_LABEL, type Mood } from '@/lib/recommend';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Container from '@mui/material/Container';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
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
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Stack spacing={4}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2 }}>
          <Box>
            <Typography variant="h5" fontWeight="bold" gutterBottom>
              気分で映画をおすすめ
            </Typography>
            <Typography variant="body2" color="text.secondary">
              TMDBのデータをルールベースで並べ替えて推薦（理由 + 概要）。
            </Typography>
          </Box>
          <Button component={Link} href="/" variant="outlined" size="small" sx={{ flexShrink: 0, mt: 0.5 }}>
            検索に戻る
          </Button>
        </Box>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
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

          <Button
            variant="contained"
            onClick={run}
            disabled={loading}
            sx={{ ml: 'auto' }}
          >
            {loading ? '生成中…' : 'おすすめを見る'}
          </Button>
        </Box>

        {error && (
          <Typography variant="body2" color="error">
            エラー: {error}
          </Typography>
        )}

        <Stack spacing={2}>
          {items.map((x) => (
            <Card key={x.id} variant="outlined">
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 2 }}>
                  <Typography
                    fontWeight="bold"
                    component={Link}
                    href={`/movies/${x.id}`}
                    sx={{ textDecoration: 'none', color: 'inherit', '&:hover': { textDecoration: 'underline' } }}
                  >
                    {x.title}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 1, flexShrink: 0 }}>
                    <Typography variant="caption" color="text.secondary">{x.year}</Typography>
                    <Typography variant="caption" color="text.secondary">★{x.rating.toFixed(1)}</Typography>
                  </Box>
                </Box>

                <Typography variant="body2" sx={{ mt: 1 }}>
                  <strong>理由：</strong>{x.reason}
                </Typography>

                {x.overview && (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 1, display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
                  >
                    {x.overview}
                  </Typography>
                )}
              </CardContent>
            </Card>
          ))}
        </Stack>
      </Stack>
    </Container>
  );
}
