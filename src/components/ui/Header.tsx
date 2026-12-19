'use client';

import Link from 'next/link';

export default function Header() {
  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl" style={{ background: 'rgba(5,7,14,0.7)' }}>
      <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-20 flex items-center justify-between h-16 sm:h-[72px]">
        <Link href="/" className="flex items-center gap-2.5" aria-label="LinkedInWorth home">
          <img
            src="/logo.webp"
            alt=""
            width={34}
            height={34}
            className="w-[34px] h-[34px] rounded-lg object-contain"
            draggable={false}
          />
          <span className="text-lg font-bold tracking-tight text-white">
            Linked<span className="gold-gradient-text">In</span>Worth
          </span>
        </Link>

        <nav className="flex items-center gap-4 sm:gap-6" aria-label="Main">
          <Link href="/leaderboard" className="text-sm font-medium text-muted hover:text-white transition-colors hidden sm:block">
            Leaderboard
          </Link>
          <Link href="/" className="btn-primary !py-2 !px-5 !text-sm !min-h-0 !rounded-full">
            Try it
          </Link>
        </nav>
      </div>
    </header>
  );
}
