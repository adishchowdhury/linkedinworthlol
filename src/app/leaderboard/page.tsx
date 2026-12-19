'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Header from '@/components/ui/Header';
import Footer from '@/components/ui/Footer';
import { LeaderboardEntry } from '@/lib/types';

function getRankDisplay(index: number): string {
  if (index === 0) return '1st';
  if (index === 1) return '2nd';
  if (index === 2) return '3rd';
  return `#${index + 1}`;
}

function getBandStyle(band: string) {
  switch (band) {
    case 'Golden Orbit':
      return 'bg-[#F7DEA0]/10 text-[#F7DEA0] border-[#F7DEA0]/20';
    case 'Blue Chip':
      return 'bg-cobalt/10 text-focus border-cobalt/20';
    case 'Night Shift':
      return 'bg-[#7F9DFF]/10 text-[#7F9DFF] border-[#7F9DFF]/20';
    case 'Gold Spark':
      return 'bg-[#C9A657]/10 text-[#C9A657] border-[#C9A657]/20';
    default:
      return 'bg-white/5 text-muted border-line';
  }
}

function worthFontSize(worth: number): string {
  const str = worth.toLocaleString();
  if (str.length > 7) return 'text-[28px] sm:text-[34px]';
  return 'text-[36px] sm:text-[42px]';
}

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch('/api/leaderboard')
      .then((r) => r.json())
      .then((data) => {
        setEntries(data.entries || []);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1 max-w-[900px] mx-auto px-5 sm:px-8 py-8 sm:py-12 lg:py-16 w-full">
        <div className="text-center mb-10 sm:mb-14 animate-rise">
          <img src="/logo.webp" alt="" width={48} height={48} className="w-12 h-12 rounded-xl mx-auto mb-5 object-contain" draggable={false} />
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">Leaderboard</h1>
          <p className="text-muted text-sm sm:text-base max-w-md mx-auto">
            Brave souls who shared their LinkedIn and got rated.
          </p>
          <Link href="/"
            className="inline-flex items-center gap-2 mt-4 btn-primary !rounded-full !py-2.5 !px-6 !text-sm">
            Get your score
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </Link>
        </div>

        {loaded && (
          <div className="space-y-3 animate-rise animate-rise-delay-1">
            {entries.length >= 3 && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                {entries.slice(0, 3).map((entry, i) => (
                  <div
                    key={entry.id}
                    className={`relative rounded-2xl p-5 sm:p-6 overflow-hidden text-center ${
                      i === 0
                        ? 'sm:order-2 sm:scale-105 sm:z-10'
                        : i === 1
                        ? 'sm:order-1'
                        : 'sm:order-3'
                    }`}
                    style={{
                      background: i === 0
                        ? 'linear-gradient(145deg, #090F24, #0D2A86 180%)'
                        : 'rgba(9,15,36,0.8)',
                      boxShadow: i === 0
                        ? '0 12px 48px rgba(0,0,0,0.5), 0 0 0 1px rgba(36,91,255,0.2), inset 0 1px 0 rgba(255,255,255,0.05)'
                        : '0 8px 32px rgba(0,0,0,0.3), 0 0 0 1px rgba(255,255,255,0.06)',
                    }}
                  >
                    {i === 0 && (
                      <div className="absolute top-0 left-0 right-0 h-[2px] gold-gradient-bg opacity-50" />
                    )}
                    <div className="text-sm font-bold text-muted/50 mb-2">{getRankDisplay(i)}</div>
                    <div
                      className={`font-bold leading-none mb-1 ${i === 0 ? 'gold-gradient-text' : 'text-white'} ${worthFontSize(entry.worth)}`}
                      style={{ fontFamily: 'var(--font-display)', fontVariantNumeric: 'tabular-nums' }}
                    >
                      ${entry.worth.toLocaleString()}
                    </div>
                    <p className="text-sm font-semibold text-white mb-0.5">{entry.displayName}</p>
                    <p className="text-xs text-muted mb-2">{entry.headline}</p>
                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${getBandStyle(entry.band)}`}>
                      {entry.band}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="card-midnight overflow-hidden">
              <div className="hidden sm:grid grid-cols-12 gap-4 px-5 py-3 border-b border-line/50 text-xs font-semibold text-muted/50 uppercase tracking-wide">
                <div className="col-span-1">Rank</div>
                <div className="col-span-4">Name</div>
                <div className="col-span-4">Headline</div>
                <div className="col-span-1 text-right">Worth</div>
                <div className="col-span-2 text-right">Edition</div>
              </div>

              {entries.slice(entries.length >= 3 ? 3 : 0).map((entry, i) => (
                <div
                  key={entry.id}
                  className="grid grid-cols-12 gap-2 sm:gap-4 items-center px-5 py-3.5 border-b border-line/20 last:border-b-0 hover:bg-white/[0.02] transition-colors"
                >
                  <div className="col-span-2 sm:col-span-1 text-sm font-semibold text-muted/40">
                    #{(entries.length >= 3 ? i + 4 : i + 1)}
                  </div>
                  <div className="col-span-10 sm:col-span-4">
                    <p className="text-sm font-semibold text-white truncate">{entry.displayName}</p>
                    <p className="text-xs text-muted/50 sm:hidden truncate">{entry.headline}</p>
                  </div>
                  <div className="hidden sm:block sm:col-span-4">
                    <p className="text-sm text-muted truncate">{entry.headline}</p>
                  </div>
                  <div className="col-span-6 sm:col-span-1 text-right">
                    <span className="text-sm font-bold text-white tabular-nums" style={{ fontFamily: 'var(--font-display)' }}>
                      ${entry.worth.toLocaleString()}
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
                  <p className="text-lg font-semibold text-white mb-2">No one here yet</p>
                  <p className="text-muted text-sm">Be the first to get your score and join the leaderboard.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {!loaded && (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-cobalt border-t-transparent rounded-full animate-spin" />
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
