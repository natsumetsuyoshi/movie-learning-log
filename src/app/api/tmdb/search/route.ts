import { NextResponse } from 'next/server';
import { searchMovies } from '@/lib/tmdb';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const queryText = searchParams.get('q') ?? '';

  try {
    const data = await searchMovies(queryText);
    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Unknown error' },
      { status: 500 },
    );
  }
}
