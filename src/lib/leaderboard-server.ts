import { Redis } from '@upstash/redis';
import { LeaderboardEntry } from './types';

const KEY = 'linkedinworth:leaderboard:v1';

function getRedis(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

export async function getLeaderboard(): Promise<LeaderboardEntry[]> {
  const redis = getRedis();
  if (!redis) return [];
  const entries = await redis.get<LeaderboardEntry[]>(KEY);
  return (entries || []).sort((a, b) => b.worth - a.worth);
}

export async function addToLeaderboard(
  entry: Omit<LeaderboardEntry, 'id' | 'joinedAt'>,
): Promise<LeaderboardEntry> {
  const redis = getRedis();
  if (!redis) throw new Error('Database not configured');

  const entries = (await redis.get<LeaderboardEntry[]>(KEY)) || [];

  const existing = entries.find((e) => e.slug === entry.slug);
  if (existing) {
    existing.score = entry.score;
    existing.worth = entry.worth;
    existing.band = entry.band;
    existing.headline = entry.headline;
    existing.displayName = entry.displayName;
    await redis.set(KEY, entries);
    return existing;
  }

  const newEntry: LeaderboardEntry = {
    ...entry,
    id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    joinedAt: new Date().toISOString(),
  };
  entries.push(newEntry);
  await redis.set(KEY, entries);
  return newEntry;
}

export async function isOnLeaderboard(slug: string): Promise<boolean> {
  const redis = getRedis();
  if (!redis) return false;
  const entries = (await redis.get<LeaderboardEntry[]>(KEY)) || [];
  return entries.some((e) => e.slug === slug);
}

export function isRedisConfigured(): boolean {
  return !!(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
}
