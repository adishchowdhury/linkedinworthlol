'use client';

import { useRef, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import Header from '@/components/ui/Header';
import Footer from '@/components/ui/Footer';
import { useApp } from '@/lib/store';
import { addToLeaderboard, isOnLeaderboard } from '@/lib/leaderboard-store';

export default function ResultPage() {
  const router = useRouter();
  const { profile } = useApp();
  const cardRef = useRef<HTMLDivElement>(null);
  const [onBoard, setOnBoard] = useState(false);
  const [showJoinToast, setShowJoinToast] = useState(false);
  const [animateScore, setAnimateScore] = useState(false);
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    if (!profile) {
      router.push('/');
      return;
    }
    setOnBoard(isOnLeaderboard(profile.slug));

    // Animate the score number
    setTimeout(() => setAnimateScore(true), 300);

    const target = profile.score.overall;
    const duration = 1200;
    const start = Date.now();
    const animate = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(eased * target));
      if (progress < 1) requestAnimationFrame(animate);
    };
    setTimeout(animate, 500);
  }, [profile, router]);

  if (!profile) return null;

  const { score } = profile;

  const handleJoinLeaderboard = () => {
    addToLeaderboard({
      displayName: profile.displayName,
      slug: profile.slug,
      headline: profile.headline,
      score: score.overall,
      band: score.band,
    });
    setOnBoard(true);
    setShowJoinToast(true);
    setTimeout(() => setShowJoinToast(false), 3000);
  };

  const handleDownload = async () => {
    if (!cardRef.current) return;
    try {
      const { default: html2canvas } = await import('html2canvas');
      const canvas = await html2canvas(cardRef.current, {
        scale: 2,
        backgroundColor: null,
        useCORS: true,
        logging: false,
      });
      const link = document.createElement('a');
      link.download = `linkedinworth-${profile.slug}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch {
      alert('Download failed. Try taking a screenshot instead!');
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `My LinkedInWorth Score: ${score.overall}/100`,
          text: `I scored ${score.overall}/100 (${score.band}) on LinkedInWorth! Check yours:`,
          url: window.location.origin,
        });
      } catch { /* user cancelled */ }
    } else {
      await navigator.clipboard.writeText(
        `I scored ${score.overall}/100 (${score.band}) on LinkedInWorth! Check yours: ${window.location.origin}`
      );
      alert('Copied to clipboard!');
    }
  };

  const factors = [
    { label: 'Headline', value: score.factors.headline, icon: '✦' },
    { label: 'Experience', value: score.factors.experience, icon: '◈' },
    { label: 'Skills', value: score.factors.skills, icon: '◇' },
    { label: 'Network', value: score.factors.network, icon: '○' },
    { label: 'Activity', value: score.factors.activity, icon: '△' },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1 max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-20 py-8 sm:py-12 lg:py-16 w-full">
        {/* Top section */}
        <div className="text-center mb-8 sm:mb-12">
          <p className="text-xs font-semibold text-ink-muted uppercase tracking-widest mb-2">Your Career Signal</p>
          <h1 className="text-2xl sm:text-3xl font-bold text-ink">
            {profile.displayName}&apos;s Score
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Card */}
          <div className="lg:col-span-7 flex justify-center">
            <div className="w-full max-w-[420px]">
              {/* The actual card for export */}
              <div
                ref={cardRef}
                className="relative bg-obsidian rounded-3xl p-8 sm:p-10 overflow-hidden card-shadow"
              >
                {/* Gold foil corner */}
                <div className="absolute top-0 right-0 w-40 h-40" aria-hidden="true">
                  <div className="w-full h-full gold-gradient-bg opacity-20 transform rotate-45 translate-x-14 -translate-y-14" />
                </div>

                {/* Gold ribbon art */}
                <div className="absolute bottom-0 right-0 w-48 h-48 opacity-10 pointer-events-none" aria-hidden="true">
                  <Image src="/art/1.png" alt="" fill className="object-contain object-bottom-right" />
                </div>

                {/* Badge */}
                <div className="flex items-center gap-2.5 mb-6">
                  <Image src="/art/gold-in-badge.webp" alt="" width={28} height={28} />
                  <span className="text-dark-muted text-[10px] font-semibold tracking-[0.2em] uppercase">
                    LinkedInWorth
                  </span>
                </div>

                {/* Score */}
                <div className="mb-2">
                  <div className="flex items-baseline gap-2">
                    <span
                      className={`text-[80px] sm:text-[100px] font-bold text-dark-text leading-none transition-all duration-700 ${
                        animateScore ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                      }`}
                      style={{ fontFamily: 'var(--font-serif)', fontVariantNumeric: 'tabular-nums' }}
                    >
                      {displayScore}
                    </span>
                    <span className="text-2xl text-dark-muted font-medium">/100</span>
                  </div>
                </div>

                {/* Band */}
                <div className="inline-block px-3 py-1 rounded-full mb-6" style={{ backgroundColor: score.bandColor + '22', color: score.bandColor === '#38614C' ? '#7dd3a8' : '#D9B76D' }}>
                  <span className="text-sm font-semibold">{score.band}</span>
                </div>

                {/* Profile info */}
                <div className="space-y-1 mb-6">
                  <p className="text-dark-text text-base font-semibold">{profile.displayName}</p>
                  <p className="text-dark-muted text-sm">{profile.headline}</p>
                  <p className="text-dark-muted text-xs opacity-70">linkedin.com/in/{profile.slug}</p>
                </div>

                {/* Mini factor bars */}
                <div className="space-y-2.5 mb-6">
                  {factors.map((f) => (
                    <div key={f.label} className="flex items-center gap-3">
                      <span className="text-dark-muted text-xs w-20 shrink-0">{f.label}</span>
                      <div className="flex-1 h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full gold-gradient-bg transition-all duration-1000 ease-out"
                          style={{ width: animateScore ? `${f.value}%` : '0%' }}
                        />
                      </div>
                      <span className="text-dark-muted text-xs w-8 text-right tabular-nums">{f.value}</span>
                    </div>
                  ))}
                </div>

                {/* Footer */}
                <div className="pt-4 border-t border-white/10">
                  <p className="text-dark-muted text-[9px] tracking-wide">
                    linkedinworth.com · Profile-based heuristic · {new Date(profile.generatedAt).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {/* Action buttons below card */}
              <div className="flex flex-col sm:flex-row gap-3 mt-6">
                <button onClick={handleDownload} className="btn-primary flex-1 !rounded-full">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
                  Download PNG
                </button>
                <button onClick={handleShare} className="btn-secondary flex-1 !rounded-full">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
                  Share
                </button>
              </div>
            </div>
          </div>

          {/* Right side — breakdown + leaderboard join */}
          <div className="lg:col-span-5 space-y-6">
            {/* Score breakdown */}
            <div className="bg-paper-raised border border-line rounded-2xl p-6 sm:p-8">
              <h2 className="text-lg font-bold text-ink mb-5">Score breakdown</h2>
              <div className="space-y-4">
                {factors.map((f) => (
                  <div key={f.label}>
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-sm font-medium text-ink">{f.icon} {f.label}</span>
                      <span className="text-sm font-semibold text-ink tabular-nums">{f.value}/100</span>
                    </div>
                    <div className="score-bar">
                      <div className="score-bar-fill" style={{ width: `${f.value}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-line">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-ink">Overall</span>
                  <span className="text-2xl font-bold gold-gradient-text" style={{ fontFamily: 'var(--font-serif)' }}>
                    {score.overall}/100
                  </span>
                </div>
              </div>
            </div>

            {/* Leaderboard join */}
            <div className="bg-obsidian rounded-2xl p-6 sm:p-8 card-shadow relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 opacity-10 pointer-events-none" aria-hidden="true">
                <Image src="/art/gold-in-badge.webp" alt="" fill className="object-contain" />
              </div>
              <div className="relative z-10">
                <h2 className="text-lg font-bold text-dark-text mb-2">Join the leaderboard</h2>
                <p className="text-dark-muted text-sm mb-5">
                  Show the world you tried it. Completely voluntary — your name and score will be visible.
                </p>
                {onBoard ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-gold-bright text-sm font-semibold">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                      You&apos;re on the leaderboard!
                    </div>
                    <Link href="/leaderboard" className="btn-primary !bg-gold-mid !text-ink hover:!bg-gold-bright !rounded-full !py-2.5 w-full">
                      View leaderboard
                    </Link>
                  </div>
                ) : (
                  <button onClick={handleJoinLeaderboard} className="btn-primary !bg-gold-mid !text-ink hover:!bg-gold-bright !rounded-full !py-2.5 w-full">
                    Join leaderboard
                  </button>
                )}
              </div>
            </div>

            {/* Try another */}
            <div className="text-center">
              <Link href="/" className="text-sm font-medium text-ink-soft hover:text-ink underline underline-offset-4 transition-colors">
                Try another profile
              </Link>
            </div>
          </div>
        </div>
      </main>

      {/* Join toast */}
      {showJoinToast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-obsidian text-dark-text px-6 py-3 rounded-full card-shadow flex items-center gap-2 text-sm font-medium animate-bounce">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D9B76D" strokeWidth="2.5"><path d="M20 6L9 17l-5-5"/></svg>
          Added to leaderboard!
        </div>
      )}

      <Footer />
    </div>
  );
}
