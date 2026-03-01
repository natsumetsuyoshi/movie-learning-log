import { NextResponse } from 'next/server';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = process.env.TMDB_READ_ACCESS_TOKEN;
  const baseUrl = process.env.TMDB_BASE_URL;

  if (!token || !baseUrl) {
    return NextResponse.json({ error: 'Missing TMDB config' }, { status: 500 });
  }

  const url = new URL(`${baseUrl}/movie/${id}`);
  url.searchParams.set('language', 'ja-JP');

  const res = await fetch(url.toString(), {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
    cache: 'no-store',
  });

  if (!res.ok) {
    return NextResponse.json({ error: `TMDB failed: ${res.status}` }, { status: res.status });
  }

  const data = await res.json();
  return NextResponse.json(data);
}
