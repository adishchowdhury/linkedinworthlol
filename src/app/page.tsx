'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import Header from '@/components/ui/Header';
import Footer from '@/components/ui/Footer';
import { useApp } from '@/lib/store';
import { extractSlug, generateScore, generateDisplayName } from '@/lib/scoring/calculate';

export default function LandingPage() {
  const router = useRouter();
  const { setProfile } = useApp();
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) {
      setError('Paste your LinkedIn profile URL');
      return;
    }

    const slug = extractSlug(url.trim());
    if (!slug) {
      setError('Enter a valid LinkedIn URL (linkedin.com/in/your-name)');
      return;
    }

    setError('');
    setLoading(true);

    // Simulate brief analysis
    setTimeout(() => {
      const score = generateScore(slug);
      const displayName = generateDisplayName(slug);

      setProfile({
        url: url.trim(),
        slug,
        displayName,
        headline: 'LinkedIn Professional',
        estimatedStage: score.overall >= 80 ? 'senior' : score.overall >= 60 ? 'mid' : 'entry',
        score,
        generatedAt: new Date().toISOString(),
      });

      router.push('/result');
    }, 1800);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      {/* Hero */}
      <section className="relative flex-1 flex items-center overflow-hidden">
        {/* Background gold ribbon art */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute top-0 right-0 w-2/3 sm:w-1/2 h-full opacity-[0.08]">
            <Image src="/art/1.png" alt="" fill className="object-cover object-left" priority />
          </div>
        </div>

        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-20 py-12 sm:py-16 lg:py-24 w-full relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
            {/* Left — text and input */}
            <div className="lg:col-span-7">
              <div className="flex items-center gap-3 mb-6">
                <Image src="/art/gold-in-badge.webp" alt="" width={40} height={40} className="w-10 h-10 drop-shadow-lg" />
                <span className="text-xs font-semibold text-ink-muted uppercase tracking-widest">Career Signal</span>
              </div>

              <h1 className="text-[40px] sm:text-[52px] lg:text-[68px] xl:text-[80px] font-extrabold leading-[0.95] tracking-[-0.04em] text-ink mb-5">
                What&apos;s your<br />
                <span style={{ fontFamily: 'var(--font-serif)', fontStyle: 'italic', color: 'var(--gold-ink)' }}>
                  LinkedIn
                </span>{' '}
                worth?
              </h1>

              <p className="text-base sm:text-lg text-ink-soft max-w-md mb-8 leading-relaxed">
                Paste your LinkedIn profile URL. We&apos;ll generate your career signal score, a beautiful shareable card, and you can join the leaderboard.
              </p>

              <form onSubmit={handleSubmit} className="max-w-lg">
                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      className="input-field !pr-10 w-full"
                      placeholder="linkedin.com/in/your-name"
                      value={url}
                      onChange={(e) => { setUrl(e.target.value); setError(''); }}
                      maxLength={512}
                      disabled={loading}
                      autoFocus
                      aria-label="LinkedIn profile URL"
                    />
                    <svg className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                    </svg>
                  </div>
                  <button
                    type="submit"
                    className="btn-primary whitespace-nowrap !rounded-full"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                        </svg>
                        Analyzing...
                      </>
                    ) : (
                      <>
                        Rate me
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
                      </>
                    )}
                  </button>
                </div>
                {error && (
                  <p className="text-sm text-danger mt-2 font-medium" role="alert">{error}</p>
                )}
                <p className="text-[11px] text-ink-muted mt-3">
                  We generate a fun score based on your profile URL. No scraping, no data stored.
                </p>
              </form>
            </div>

            {/* Right — example card */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[340px]">
                {/* Decorative gold badge */}
                <div className="absolute -top-5 -left-5 z-20 w-14 h-14 sm:w-16 sm:h-16 drop-shadow-xl" aria-hidden="true">
                  <Image src="/art/gold-in-badge.webp" alt="" width={64} height={64} className="w-full h-full" />
                </div>

                {/* Gold ribbon behind */}
                <div className="absolute -top-8 -right-6 w-[260px] h-[360px] opacity-20 pointer-events-none z-0" aria-hidden="true">
                  <Image src="/art/1.png" alt="" fill className="object-contain" />
                </div>

                {/* Card */}
                <div className="relative bg-obsidian rounded-3xl p-7 sm:p-9 card-shadow z-10 overflow-hidden transform lg:rotate-[2deg] hover:rotate-0 transition-transform duration-700">
                  <div className="absolute top-0 right-0 w-36 h-36 overflow-hidden rounded-tr-3xl" aria-hidden="true">
                    <div className="w-full h-full gold-gradient-bg opacity-15 transform rotate-45 translate-x-10 -translate-y-10" />
                  </div>
                  <p className="text-dark-muted text-[10px] font-semibold tracking-[0.2em] uppercase mb-5">Career Readiness</p>
                  <div className="flex items-baseline gap-1.5 mb-1.5">
                    <span className="text-[72px] sm:text-[84px] font-bold text-dark-text leading-none" style={{ fontFamily: 'var(--font-serif)', fontVariantNumeric: 'tabular-nums' }}>
                      78
                    </span>
                    <span className="text-xl text-dark-muted font-medium">/100</span>
                  </div>
                  <p className="text-gold-bright text-sm font-semibold mb-5">Strong</p>
                  <div className="space-y-1.5 mb-5">
                    <p className="text-dark-text text-sm font-medium">Software Engineer</p>
                    <p className="text-dark-muted text-xs">linkedin.com/in/example</p>
                  </div>
                  <div className="pt-4 border-t border-white/10">
                    <p className="text-dark-muted text-[9px] tracking-wide">
                      linkedinworth.com · Profile-based heuristic
                    </p>
                  </div>
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-[-25deg] text-[40px] font-black text-white/[0.06] pointer-events-none whitespace-nowrap">
                    EXAMPLE
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works — 3 simple steps */}
      <section className="border-t border-line bg-paper-raised/50">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-20 py-14 lg:py-20">
          <h2 className="text-2xl sm:text-3xl font-bold text-ink mb-10 text-center">
            Three seconds. That&apos;s it.
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 lg:gap-10">
            {[
              { icon: '1', title: 'Paste your URL', desc: 'Drop your LinkedIn profile link. That\'s the only thing you need to do.' },
              { icon: '2', title: 'Get your score', desc: 'We instantly generate your career signal score with a beautiful shareable card.' },
              { icon: '3', title: 'Join the board', desc: 'Optionally join the leaderboard and flex on your friends.' },
            ].map((item) => (
              <div key={item.icon} className="text-center sm:text-left">
                <div className="w-10 h-10 rounded-full gold-gradient-bg flex items-center justify-center text-ink text-sm font-bold mb-4 mx-auto sm:mx-0">
                  {item.icon}
                </div>
                <h3 className="text-lg font-semibold text-ink mb-1.5">{item.title}</h3>
                <p className="text-ink-soft text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dark showcase */}
      <section className="bg-obsidian text-dark-text relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.06] pointer-events-none" aria-hidden="true">
          <Image src="/art/1.png" alt="" fill className="object-cover" />
        </div>
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-20 py-14 lg:py-20 relative z-10 text-center">
          <Image src="/art/gold-in-badge.webp" alt="" width={56} height={56} className="mx-auto mb-5 drop-shadow-lg" />
          <h2 className="text-2xl sm:text-3xl font-bold mb-3">See who&apos;s tried it</h2>
          <p className="text-dark-muted max-w-sm mx-auto mb-6 text-sm leading-relaxed">
            Brave souls who shared their LinkedIn and got rated. Join them on the leaderboard.
          </p>
          <Link href="/leaderboard" className="btn-primary !bg-gold-mid !text-ink hover:!bg-gold-bright !rounded-full">
            View leaderboard
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
