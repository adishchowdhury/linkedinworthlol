import { LeaderboardEntry } from './types';

const STORAGE_KEY = 'linkedinworth-leaderboard-v2';

const SEED_ENTRIES: LeaderboardEntry[] = [
  { id: 's1', displayName: 'Priya Sharma', slug: 'priya-sharma', headline: 'SDE II at Microsoft', score: 89, band: 'Blue Chip', joinedAt: '2024-12-15T10:00:00Z' },
  { id: 's2', displayName: 'Alex Chen', slug: 'alex-chen', headline: 'Full Stack Developer', score: 82, band: 'Blue Chip', joinedAt: '2024-12-14T08:00:00Z' },
  { id: 's3', displayName: 'Jordan Taylor', slug: 'jordan-taylor', headline: 'Product Manager at Google', score: 91, band: 'Blue Chip', joinedAt: '2024-12-13T15:00:00Z' },
  { id: 's4', displayName: 'Riya Patel', slug: 'riya-patel', headline: 'Data Scientist', score: 76, band: 'Night Shift', joinedAt: '2024-12-12T12:00:00Z' },
  { id: 's5', displayName: 'Sam Rivera', slug: 'sam-rivera', headline: 'ML Engineer at Meta', score: 85, band: 'Blue Chip', joinedAt: '2024-12-11T09:00:00Z' },
  { id: 's6', displayName: 'Ananya Desai', slug: 'ananya-desai', headline: 'UX Designer', score: 68, band: 'Night Shift', joinedAt: '2024-12-10T14:00:00Z' },
  { id: 's7', displayName: 'Chris Wong', slug: 'chris-wong', headline: 'Backend Engineer at Stripe', score: 87, band: 'Blue Chip', joinedAt: '2024-12-09T11:00:00Z' },
  { id: 's8', displayName: 'Maya Johnson', slug: 'maya-johnson', headline: 'Frontend Developer', score: 72, band: 'Night Shift', joinedAt: '2024-12-08T16:00:00Z' },
  { id: 's9', displayName: 'Arjun Reddy', slug: 'arjun-reddy', headline: 'DevOps Engineer', score: 63, band: 'Night Shift', joinedAt: '2024-12-07T10:00:00Z' },
  { id: 's10', displayName: 'Taylor Kim', slug: 'taylor-kim', headline: 'iOS Developer at Apple', score: 95, band: 'Golden Orbit', joinedAt: '2024-12-06T08:00:00Z' },
];

function getEntries(): LeaderboardEntry[] {
  if (typeof window === 'undefined') return SEED_ENTRIES;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(SEED_ENTRIES));
      return SEED_ENTRIES;
    }
    return JSON.parse(raw);
  } catch {
    return SEED_ENTRIES;
  }
}

function saveEntries(entries: LeaderboardEntry[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

export function getLeaderboard(): LeaderboardEntry[] {
  return getEntries().sort((a, b) => b.score - a.score);
}

export function addToLeaderboard(entry: Omit<LeaderboardEntry, 'id' | 'joinedAt'>): LeaderboardEntry {
  const entries = getEntries();
  const existing = entries.find((e) => e.slug === entry.slug);
  if (existing) {
    existing.score = entry.score;
    existing.band = entry.band;
    existing.headline = entry.headline;
    saveEntries(entries);
    return existing;
  }
  const newEntry: LeaderboardEntry = {
    ...entry,
    id: `u-${Date.now()}`,
    joinedAt: new Date().toISOString(),
  };
  entries.push(newEntry);
  saveEntries(entries);
  return newEntry;
}

export function isOnLeaderboard(slug: string): boolean {
  return getEntries().some((e) => e.slug === slug);
}
