import { ScoreResult } from '../types';

function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash);
}

function seededRandom(seed: number, min: number, max: number): number {
  const x = Math.sin(seed) * 10000;
  const r = x - Math.floor(x);
  return Math.floor(r * (max - min + 1)) + min;
}

export function generateScore(slug: string): ScoreResult {
  const seed = hashCode(slug);

  const headline = seededRandom(seed + 1, 55, 95);
  const experience = seededRandom(seed + 2, 40, 95);
  const skills = seededRandom(seed + 3, 50, 95);
  const network = seededRandom(seed + 4, 30, 90);
  const activity = seededRandom(seed + 5, 35, 90);

  const overall = Math.round(
    headline * 0.2 +
    experience * 0.3 +
    skills * 0.25 +
    network * 0.15 +
    activity * 0.1
  );

  let band: string;
  let bandColor: string;
  if (overall >= 95) {
    band = 'Golden Orbit';
    bandColor = '#F7DEA0';
  } else if (overall >= 80) {
    band = 'Blue Chip';
    bandColor = '#245BFF';
  } else if (overall >= 60) {
    band = 'Night Shift';
    bandColor = '#7F9DFF';
  } else if (overall >= 40) {
    band = 'Gold Spark';
    bandColor = '#C9A657';
  } else {
    band = 'First Light';
    bandColor = '#A9B6D5';
  }

  const worth = overall * 1000;

  return {
    overall,
    worth,
    factors: { headline, experience, skills, network, activity },
    band,
    bandColor,
  };
}

export function extractSlug(url: string): string | null {
  try {
    let cleaned = url.trim();
    if ((cleaned.includes('linkedin.com/in/') || cleaned.includes('linkedin.com/posts/')) && !cleaned.startsWith('http')) {
      cleaned = 'https://' + cleaned;
    }
    if (!cleaned.startsWith('http')) {
      cleaned = 'https://www.linkedin.com/in/' + cleaned;
    }
    const parsed = new URL(cleaned);
    const validHosts = ['www.linkedin.com', 'linkedin.com', 'm.linkedin.com'];
    if (!validHosts.includes(parsed.hostname.toLowerCase())) return null;
    const path = parsed.pathname;

    // /in/john-doe or /in/john-doe/recent-activity/...
    const profileMatch = path.match(/^\/in\/([a-zA-Z0-9_-]+)/);
    if (profileMatch) return profileMatch[1].toLowerCase();

    // /posts/john-doe_topic-activity-123-abc → author slug is before the first _
    const postMatch = path.match(/^\/posts\/([a-zA-Z0-9-]+?)_/);
    if (postMatch) return postMatch[1].toLowerCase();

    // /pulse/article-title-john-doe-abc123 → try enrichment, slug unreliable
    // /feed/update/urn:li:... → no slug in URL

    return null;
  } catch {
    return null;
  }
}

export function generateDisplayName(slug: string): string {
  const parts = slug.split('-');
  const cleaned = parts.filter((p) => {
    if (/^\d+$/.test(p)) return false;
    if (/^[a-f0-9]{2,8}$/i.test(p) && /\d/.test(p) && /[a-f]/i.test(p)) return false;
    return true;
  });
  if (cleaned.length === 0) return slug.replace(/-/g, ' ');
  return cleaned
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}
