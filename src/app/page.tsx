'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useDebouncedValue } from '@/lib/hooks';
import { type MovieSummary } from '@/lib/tmdb';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import CircularProgress from '@mui/material/CircularProgress';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';

export default function Home() {
  const [queryText, setQueryText] = useState('');
  const debouncedQuery = useDebouncedValue(queryText, 350);

  const [movies, setMovies] = useState<MovieSummary[]>([]);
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
        if (!cancelled) setMovies((data?.results ?? []) as MovieSummary[]);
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
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Stack spacing={4}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 2 }}>
          <Box>
            <Typography variant="h5" fontWeight="bold" gutterBottom>
              Movie Learning Log
            </Typography>
            <Typography variant="body2" color="text.secondary">
              TMDBで映画を検索して、学びログにつなげる（まずは検索UI）。
            </Typography>
          </Box>
          <Button component={Link} href="/recommend" variant="outlined" size="small" sx={{ flexShrink: 0, mt: 0.5 }}>
            気分でおすすめ
          </Button>
        </Box>

        <Stack spacing={1}>
          <TextField
            fullWidth
            value={queryText}
            onChange={(e) => setQueryText(e.target.value)}
            placeholder="映画タイトルで検索（2文字以上）"
            size="small"
          />
          <Box sx={{ minHeight: 20 }}>
            {loading && <CircularProgress size={16} />}
            {!loading && error && (
              <Typography variant="caption" color="error">
                エラー: {error}
              </Typography>
            )}
            {!loading && !error && !canSearch && (
              <Typography variant="caption" color="text.secondary">
                2文字以上で検索します
              </Typography>
            )}
          </Box>
        </Stack>

        <Stack spacing={2}>
          <Typography variant="h6" fontWeight="semibold">
            結果
          </Typography>

          {!loading && canSearch && !error && movies.length === 0 && (
            <Typography variant="body2" color="text.secondary">
              該当なし
            </Typography>
          )}

          {movies.map((movie) => (
            <Card key={movie.id} variant="outlined">
              <CardActionArea component={Link} href={`/movies/${movie.id}`}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 2 }}>
                    <Typography fontWeight="bold">{movie.title}</Typography>
                    <Box sx={{ display: 'flex', gap: 1, flexShrink: 0 }}>
                      <Typography variant="caption" color="text.secondary">
                        {movie.release_date?.slice(0, 4) ?? '----'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        ★{(movie.vote_average ?? 0).toFixed(1)}
                      </Typography>
                    </Box>
                  </Box>
                  {movie.overview && (
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mt: 1, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
                    >
                      {movie.overview}
                    </Typography>
                  )}
                </CardContent>
              </CardActionArea>
            </Card>
          ))}
        </Stack>
      </Stack>
    </Container>
  );
}
