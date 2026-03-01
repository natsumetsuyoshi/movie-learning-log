import { getMovie } from '@/lib/tmdb';
import { notFound } from 'next/navigation';
import LogForm from './LogForm';

export default async function MovieDetailPage({ params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const movie = await getMovie(id);

    return (
      <main className="mx-auto max-w-3xl p-6 space-y-4">
        <h1 className="text-2xl font-bold">{movie.title}</h1>
        <div className="text-sm text-gray-500 flex gap-3">
          <span>{movie.release_date?.slice(0, 4)}</span>
          <span>★{movie.vote_average?.toFixed(1)}</span>
          <span>{movie.runtime}分</span>
        </div>
        <p className="text-gray-700">{movie.overview}</p>
        <LogForm movieId={movie.id} movieTitle={movie.title} />
      </main>
    );
  } catch {
    notFound();
  }
}
