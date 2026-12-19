import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get('slug');
  if (!slug || !/^[a-zA-Z0-9_-]+$/.test(slug)) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const url = `https://www.linkedin.com/in/${slug}/`;

  try {
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; LinkedInWorth/1.0)',
        'Accept': 'text/html',
        'Accept-Language': 'en-US,en;q=0.9',
      },
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) {
      return NextResponse.json({ ok: false, reason: 'not_found' });
    }

    const html = await res.text();

    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
    const ogTitleMatch = html.match(/<meta[^>]+property="og:title"[^>]+content="([^"]+)"/i)
      || html.match(/<meta[^>]+content="([^"]+)"[^>]+property="og:title"/i);
    const ogDescMatch = html.match(/<meta[^>]+property="og:description"[^>]+content="([^"]+)"/i)
      || html.match(/<meta[^>]+content="([^"]+)"[^>]+property="og:description"/i);

    const rawTitle = ogTitleMatch?.[1] || titleMatch?.[1] || '';
    const rawDesc = ogDescMatch?.[1] || '';

    const nameParts = rawTitle.replace(/\s*[\|–-]\s*LinkedIn.*$/i, '').trim();
    const headline = rawDesc
      .replace(/^View\s+\w+.*?profile on LinkedIn/i, '')
      .replace(/^[^.]+\.\s*/, '')
      .trim()
      .slice(0, 120);

    if (!nameParts || nameParts.length < 2) {
      return NextResponse.json({ ok: false, reason: 'parse_failed' });
    }

    return NextResponse.json({
      ok: true,
      name: nameParts,
      headline: headline || 'Professional',
    });
  } catch {
    return NextResponse.json({ ok: false, reason: 'fetch_failed' });
  }
}
