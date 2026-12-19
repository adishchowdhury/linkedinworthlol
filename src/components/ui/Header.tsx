'use client';

import Link from 'next/link';
import Image from 'next/image';

export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-paper/90 backdrop-blur-md border-b border-line/50">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-20 flex items-center justify-between h-14 sm:h-16 lg:h-[72px]">
        <Link href="/" className="flex items-center gap-2.5" aria-label="LinkedInWorth home">
          <Image src="/art/gold-in-badge.webp" alt="" width={28} height={28} className="w-7 h-7 sm:w-8 sm:h-8" />
          <span className="text-lg sm:text-xl font-bold tracking-tight text-ink">
            Linked<span className="gold-gradient-text">In</span>Worth
          </span>
        </Link>

        <nav className="flex items-center gap-3 sm:gap-5" aria-label="Main">
          <Link href="/leaderboard" className="text-sm font-medium text-ink-soft hover:text-ink transition-colors">
            Leaderboard
          </Link>
          <Link href="/" className="btn-primary !py-2 !px-4 sm:!px-6 !text-sm !min-h-0 !rounded-full">
            Try it
          </Link>
        </nav>
      </div>
    </header>
  );
}
