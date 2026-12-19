import { NextRequest, NextResponse } from 'next/server';
import { parseLinkedInPDF, extractSlugFromPDF } from '@/lib/pdf-parser';
import { generateScoreFromPDF } from '@/lib/scoring/pdf-score';

async function extractTextFromPDF(buffer: ArrayBuffer): Promise<string> {
  const { extractText, getDocumentProxy } = await import('unpdf');
  const pdf = await getDocumentProxy(new Uint8Array(buffer));
  const { text } = await extractText(pdf, { mergePages: true });
  return text;
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('pdf') as File | null;
    if (!file) {
      return NextResponse.json({ ok: false, reason: 'No file uploaded' }, { status: 400 });
    }

    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ ok: false, reason: 'File too large (max 5MB)' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const text = await extractTextFromPDF(arrayBuffer);

    if (!text || text.length < 50) {
      return NextResponse.json({ ok: false, reason: 'Could not read PDF content' }, { status: 400 });
    }

    const profile = parseLinkedInPDF(text);
    const slug = extractSlugFromPDF(text) || profile.name.toLowerCase().replace(/\s+/g, '-');
    const score = generateScoreFromPDF(profile);

    return NextResponse.json({
      ok: true,
      name: profile.name,
      headline: profile.headline,
      location: profile.location,
      slug,
      score,
      stats: {
        positions: profile.experience.length,
        education: profile.education.length,
        skills: profile.skills.length,
        certifications: profile.certifications.length,
        awards: profile.awards.length,
        languages: profile.languages.length,
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    console.error('PDF parse error:', msg);
    return NextResponse.json({ ok: false, reason: 'Failed to parse PDF' }, { status: 500 });
  }
}
