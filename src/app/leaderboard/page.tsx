'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Header from '@/components/ui/Header';
import Footer from '@/components/ui/Footer';
import { getLeaderboard } from '@/lib/leaderboard-store';
import { LeaderboardEntry } from '@/lib/types';

function getRankEmoji(index: number): string {
  if (index === 0) return '🥇';
  if (index === 1) return '🥈';
  if (index === 2) return '🥉';
  return `#${index + 1}`;
}

function getBandStyle(band: string) {
  switch (band) {
    case 'Outstanding':
      return 'bg-[#38614C]/10 text-[#38614C] border-[#38614C]/20';
    case 'Strong':
      return 'bg-gold-pale/40 text-gold-ink border-gold-mid/20';
    case 'Growing':
      return 'bg-[#815523]/10 text-[#815523] border-[#815523]/20';
    default:
      return 'bg-parchment text-ink-muted border-line';
  }
}

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setEntries(getLeaderboard());
    setLoaded(true);
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1 max-w-[900px] mx-auto px-5 sm:px-8 py-8 sm:py-12 lg:py-16 w-full">
        {/* Header */}
        <div className="text-center mb-10 sm:mb-14">
          <Image src="/art/gold-in-badge.webp" alt="" width={48} height={48} className="mx-auto mb-4 drop-shadow-lg" />
          <h1 className="text-3xl sm:text-4xl font-extrabold text-ink mb-2">Leaderboard</h1>
          <p className="text-ink-soft text-sm sm:text-base max-w-md mx-auto">
            Brave souls who shared their LinkedIn and got rated. Want in?
          </p>
          <Link href="/" className="inline-flex items-center gap-2 mt-4 btn-primary !rounded-full !py-2.5 !px-6 !text-sm">
            Get your score
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </Link>
        </div>

        {/* Leaderboard table */}
        {loaded && (
          <div className="space-y-3">
            {/* Top 3 — special cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              {entries.slice(0, 3).map((entry, i) => (
                <div
                  key={entry.id}
                  className={`relative rounded-2xl p-5 sm:p-6 card-shadow overflow-hidden text-center ${
                    i === 0
                      ? 'bg-obsidian text-dark-text sm:order-2 sm:scale-105 sm:z-10'
                      : i === 1
                      ? 'bg-paper-raised border border-line sm:order-1'
                      : 'bg-paper-raised border border-line sm:order-3'
                  }`}
                >
                  {i === 0 && (
                    <div className="absolute top-0 right-0 w-24 h-24 overflow-hidden rounded-tr-2xl" aria-hidden="true">
                      <div className="w-full h-full gold-gradient-bg opacity-15 transform rotate-45 translate-x-6 -translate-y-6" />
                    </div>
                  )}
                  <div className="text-2xl mb-2">{getRankEmoji(i)}</div>
                  <div
                    className={`text-[42px] sm:text-[48px] font-bold leading-none mb-1 ${i === 0 ? 'gold-gradient-text' : 'text-ink'}`}
                    style={{ fontFamily: 'var(--font-serif)', fontVariantNumeric: 'tabular-nums' }}
                  >
                    {entry.score}
                  </div>
                  <p className={`text-sm font-semibold mb-0.5 ${i === 0 ? 'text-dark-text' : 'text-ink'}`}>
                    {entry.displayName}
                  </p>
                  <p className={`text-xs mb-2 ${i === 0 ? 'text-dark-muted' : 'text-ink-muted'}`}>
                    {entry.headline}
                  </p>
                  <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${getBandStyle(entry.band)}`}>
                    {entry.band}
                  </span>
                </div>
              ))}
            </div>

            {/* Rest of the list */}
            <div className="bg-paper-raised border border-line rounded-2xl overflow-hidden">
              <div className="hidden sm:grid grid-cols-12 gap-4 px-5 py-3 border-b border-line text-xs font-semibold text-ink-muted uppercase tracking-wide">
                <div className="col-span-1">Rank</div>
                <div className="col-span-4">Name</div>
                <div className="col-span-4">Headline</div>
                <div className="col-span-1 text-right">Score</div>
                <div className="col-span-2 text-right">Band</div>
              </div>

              {entries.slice(3).map((entry, i) => (
                <div
                  key={entry.id}
                  className="grid grid-cols-12 gap-2 sm:gap-4 items-center px-5 py-3.5 border-b border-line/50 last:border-b-0 hover:bg-parchment/30 transition-colors"
                >
                  <div className="col-span-2 sm:col-span-1 text-sm font-semibold text-ink-muted">
                    #{i + 4}
                  </div>
                  <div className="col-span-10 sm:col-span-4">
                    <p className="text-sm font-semibold text-ink truncate">{entry.displayName}</p>
                    <p className="text-xs text-ink-muted sm:hidden truncate">{entry.headline}</p>
                  </div>
                  <div className="hidden sm:block sm:col-span-4">
                    <p className="text-sm text-ink-soft truncate">{entry.headline}</p>
                  </div>
                  <div className="col-span-6 sm:col-span-1 text-right">
                    <span className="text-lg font-bold text-ink tabular-nums" style={{ fontFamily: 'var(--font-serif)' }}>
                      {entry.score}
                    </span>
                  </div>
                  <div className="col-span-6 sm:col-span-2 text-right">
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${getBandStyle(entry.band)}`}>
                      {entry.band}
                    </span>
                  </div>
                </div>
              ))}

              {entries.length === 0 && (
                <div className="p-12 text-center">
                  <p className="text-ink-muted">No entries yet. Be the first!</p>
                </div>
              )}
            </div>
          </div>
        )}

        {!loaded && (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-gold-mid border-t-transparent rounded-full animate-spin" />
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
