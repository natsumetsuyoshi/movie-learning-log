import { NextResponse } from 'next/server';
import { getMovie } from '@/lib/tmdb';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const data = await getMovie(id);
    return NextResponse.json(data);
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Unknown error';
    const status = message.includes('TMDB failed: 404') ? 404 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
