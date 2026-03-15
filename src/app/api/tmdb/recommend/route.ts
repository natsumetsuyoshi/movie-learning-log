import { NextResponse } from 'next/server';
import { recommendByMood, type Mood } from '@/lib/recommend';

export async function POST(req: Request) {
  const { mood } = (await req.json()) as { mood: Mood };

  try {
    const data = await recommendByMood(mood);
    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : 'Unknown error' },
      { status: 500 },
    );
  }
}
