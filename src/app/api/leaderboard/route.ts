import { NextRequest, NextResponse } from 'next/server';
import {
  getLeaderboard,
  addToLeaderboard,
  isRedisConfigured,
} from '@/lib/leaderboard-server';

export async function GET() {
  if (!isRedisConfigured()) {
    return NextResponse.json({ entries: [], configured: false });
  }
  const entries = await getLeaderboard();
  return NextResponse.json({ entries, configured: true });
}

export async function POST(req: NextRequest) {
  if (!isRedisConfigured()) {
    return NextResponse.json({ ok: false, reason: 'Database not configured' }, { status: 503 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, reason: 'Invalid JSON' }, { status: 400 });
  }

  const { displayName, slug, headline, score, worth, band } = body as {
    displayName?: string;
    slug?: string;
    headline?: string;
    score?: number;
    worth?: number;
    band?: string;
  };

  if (!displayName || !slug || typeof score !== 'number' || typeof worth !== 'number' || !band) {
    return NextResponse.json({ ok: false, reason: 'Missing fields' }, { status: 400 });
  }

  if (typeof displayName !== 'string' || displayName.length > 100) {
    return NextResponse.json({ ok: false, reason: 'Invalid name' }, { status: 400 });
  }
  if (typeof slug !== 'string' || slug.length > 100) {
    return NextResponse.json({ ok: false, reason: 'Invalid slug' }, { status: 400 });
  }

  try {
    const entry = await addToLeaderboard({
      displayName: displayName.slice(0, 80),
      slug: slug.slice(0, 80),
      headline: (headline || '').slice(0, 200),
      score: Math.round(Math.min(100, Math.max(0, score))),
      worth: Math.round(Math.min(10_000_000, Math.max(0, worth))),
      band: band.slice(0, 30),
    });
    return NextResponse.json({ ok: true, entry });
  } catch {
    return NextResponse.json({ ok: false, reason: 'Failed to save' }, { status: 500 });
  }
}
