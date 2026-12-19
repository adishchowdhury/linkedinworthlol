'use client';

import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-line/50 bg-paper">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-20 py-6 sm:py-8 flex flex-col sm:flex-row items-center justify-between gap-3">
        <p className="text-xs text-ink-muted text-center sm:text-left">
          An independent career-insight tool. Not affiliated with or endorsed by LinkedIn.
        </p>
        <nav className="flex gap-4 text-xs text-ink-muted">
          <Link href="/leaderboard" className="hover:text-ink transition-colors">Leaderboard</Link>
          <Link href="/" className="hover:text-ink transition-colors">Home</Link>
        </nav>
      </div>
    </footer>
  );
}
