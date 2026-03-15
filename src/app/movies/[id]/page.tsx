import { getMovie } from '@/lib/tmdb';
import { notFound } from 'next/navigation';
import LogForm from './LogForm';
import BackButton from './BackButton';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';

export default async function MovieDetailPage({ params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const movie = await getMovie(id);

    return (
      <Container maxWidth="md" sx={{ py: 6 }}>
        <Stack spacing={3}>
          <BackButton />
          <Typography variant="h5" fontWeight="bold">
            {movie.title}
          </Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Typography variant="body2" color="text.secondary">
              {movie.release_date?.slice(0, 4)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              ★{movie.vote_average?.toFixed(1)}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {movie.runtime}分
            </Typography>
          </Box>
          <Typography variant="body1" color="text.secondary">
            {movie.overview}
          </Typography>
          <LogForm movieId={movie.id} movieTitle={movie.title} />
        </Stack>
      </Container>
    );
  } catch {
    notFound();
  }
}
