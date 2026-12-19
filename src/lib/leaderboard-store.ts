import { LeaderboardEntry } from './types';

const STORAGE_KEY = 'linkedinworth-leaderboard-v4';

function getEntries(): LeaderboardEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function saveEntries(entries: LeaderboardEntry[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

export function getLeaderboard(): LeaderboardEntry[] {
  return getEntries().sort((a, b) => b.worth - a.worth);
}

export function addToLeaderboard(entry: Omit<LeaderboardEntry, 'id' | 'joinedAt'>): LeaderboardEntry {
  const entries = getEntries();
  const existing = entries.find((e) => e.slug === entry.slug);
  if (existing) {
    existing.score = entry.score;
    existing.worth = entry.worth;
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
