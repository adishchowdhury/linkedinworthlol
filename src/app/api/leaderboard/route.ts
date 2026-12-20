import { NextRequest, NextResponse } from 'next/server';
import {
  getLeaderboard,
  addToLeaderboard,
  isRedisConfigured,
} from '@/lib/leaderboard-server';

export async function GET() {
  if (!isRedisConfigured()) {
    return NextResponse.json({
      entries: [],
      configured: false,
      error: 'UPSTASH_REDIS_REST_URL or UPSTASH_REDIS_REST_TOKEN not set',
    });
  }
  try {
    const entries = await getLeaderboard();
    return NextResponse.json({ entries, configured: true });
  } catch (err) {
    return NextResponse.json({
      entries: [],
      configured: true,
      error: err instanceof Error ? err.message : 'Redis connection failed',
    });
  }
}

export async function POST(req: NextRequest) {
  if (!isRedisConfigured()) {
    return NextResponse.json(
      { ok: false, reason: 'Database not configured — add UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN env vars' },
      { status: 503 },
    );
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
  } catch (err) {
    return NextResponse.json(
      { ok: false, reason: err instanceof Error ? err.message : 'Failed to save' },
      { status: 500 },
    );
  }
}
