'use client';

import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="relative z-10 border-t border-line/30" style={{ background: 'rgba(5,7,14,0.85)' }}>
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-20 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
        <p className="text-xs text-muted text-center sm:text-left">
          An independent career-insight tool. Not affiliated with or endorsed by LinkedIn.
        </p>
        <nav className="flex gap-4 text-xs text-muted">
          <Link href="/leaderboard" className="hover:text-white transition-colors">Leaderboard</Link>
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
        </nav>
      </div>
    </footer>
  );
}
