'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/ui/Header';
import Footer from '@/components/ui/Footer';
import AnimatedCrowd from '@/components/ui/animated-crowd';
import { useApp } from '@/lib/store';
import { extractSlug, generateScore, generateDisplayName } from '@/lib/scoring/calculate';

const THINGS = ['profile score', 'career signal', 'collectible card', 'leaderboard rank', 'bragging rights'];

function TypingWord() {
  const [text, setText] = useState(THINGS[0]);
  const idxRef = useRef(0);
  const charRef = useRef(THINGS[0].length);
  const deletingRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    const interval = setInterval(() => {
      const word = THINGS[idxRef.current];
      if (!deletingRef.current) {
        charRef.current++;
        if (charRef.current > word.length) {
          deletingRef.current = true;
          charRef.current = word.length + 10;
        }
      } else {
        charRef.current--;
        if (charRef.current < 0) {
          deletingRef.current = false;
          idxRef.current = (idxRef.current + 1) % THINGS.length;
          charRef.current = 0;
        }
      }
      setText(word.slice(0, Math.max(0, Math.min(charRef.current, word.length))));
    }, 70);

    return () => clearInterval(interval);
  }, []);

  return (
    <span className="relative">
      <span className="font-bold text-white">{text}</span>
      <span className="inline-block w-0.5 h-[1em] bg-cobalt align-[-3px] ml-0.5 animate-caret-blink" />
    </span>
  );
}

export default function LandingPage() {
  const router = useRouter();
  const { setProfile } = useApp();
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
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

    let realName: string | null = null;
    let realHeadline = 'Professional';

    try {
      const res = await fetch(`/api/enrich?slug=${encodeURIComponent(slug)}`);
      const data = await res.json();
      if (data.ok) {
        realName = data.name;
        realHeadline = data.headline || 'Professional';
      }
    } catch { /* fall through to slug-based */ }

    const score = generateScore(slug);
    const displayName = realName || generateDisplayName(slug);

    setProfile({
      url: url.trim(),
      slug,
      displayName,
      headline: realHeadline,
      estimatedStage: score.overall >= 80 ? 'senior' : score.overall >= 60 ? 'mid' : 'entry',
      score,
      generatedAt: new Date().toISOString(),
    });

    router.push('/result');
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      {/* Hero */}
      <section className="relative flex-1 flex items-center overflow-hidden">
        {/* Gradient overlay for readability */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true"
          style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 30%, rgba(13,42,134,0.25) 0%, transparent 70%)' }} />

        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-20 pt-16 pb-52 sm:pt-20 sm:pb-56 lg:pt-28 lg:pb-60 w-full relative z-[5]">
          <div className="max-w-2xl mx-auto text-center lg:text-left lg:mx-0">
            <h1 className="animate-rise text-[clamp(42px,6vw,82px)] font-bold leading-[0.98] tracking-[-3px] text-white mb-6">
              What&apos;s your{' '}
              <span className="relative inline-block">
                <span className="gold-gradient-text">profile</span>
                <svg viewBox="0 0 320 16" preserveAspectRatio="none"
                  className="absolute -bottom-2 left-[-2%] h-3 w-[104%] overflow-visible">
                  <defs>
                    <linearGradient id="ug" x1="0" x2="1">
                      <stop stopColor="#C9A657" />
                      <stop offset=".5" stopColor="#F7DEA0" />
                      <stop offset="1" stopColor="#765320" />
                    </linearGradient>
                  </defs>
                  <path pathLength="1" d="M4 10C80 3 200 3 316 9"
                    className="fill-none stroke-[3] [stroke:url(#ug)] [stroke-linecap:round] [stroke-dasharray:1] [stroke-dashoffset:1] animate-underline-draw" />
                </svg>
              </span>
              {' '}worth?
            </h1>

            <p className="animate-rise animate-rise-delay-1 text-lg sm:text-xl text-muted max-w-lg mb-4 leading-relaxed mx-auto lg:mx-0">
              One link. One <TypingWord />
            </p>

            <p className="animate-rise animate-rise-delay-1 text-sm text-muted/70 max-w-md mb-8 mx-auto lg:mx-0">
              Paste your own LinkedIn profile URL. We generate a career signal score and a collectible card you can share.
            </p>

            <form onSubmit={handleSubmit} className="animate-rise animate-rise-delay-2 max-w-lg mx-auto lg:mx-0">
              <div className="relative rounded-2xl p-3 pl-5 text-left"
                style={{ background: 'rgba(9,15,36,0.85)', boxShadow: '0 20px 60px -16px rgba(0,0,0,0.9), 0 0 0 1px rgba(255,255,255,0.08)' }}>
                <div className="flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <input
                      type="text"
                      className="w-full bg-transparent border-none outline-none text-[17px] text-white placeholder-muted py-2"
                      placeholder="linkedin.com/in/your-name"
                      value={url}
                      onChange={(e) => { setUrl(e.target.value); setError(''); }}
                      maxLength={512}
                      disabled={loading}
                      autoFocus
                      aria-label="LinkedIn profile URL"
                      style={{ fontSize: '17px' }}
                    />
                  </div>
                  <button
                    type="submit"
                    className="shrink-0 inline-flex h-[46px] items-center gap-2 rounded-xl px-5 text-[15px] font-bold text-white transition relative overflow-hidden"
                    style={{ background: 'linear-gradient(to bottom, #6b7ef9, #4c60ef)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,.35), 0 0 0 1px rgba(91,112,247,.6), 0 12px 32px -8px rgba(91,112,247,.7)' }}
                    disabled={loading}
                  >
                    {!loading && (
                      <span className="absolute inset-y-0 -left-[60%] w-[40%] skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/40 to-transparent animate-sweep" />
                    )}
                    <span className="relative">
                      {loading ? (
                        <span className="flex items-center gap-2">
                          <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                          </svg>
                          Analyzing
                        </span>
                      ) : (
                        'Reveal my card'
                      )}
                    </span>
                    {!loading && (
                      <span className="relative transition-transform group-hover:translate-x-[3px]">
                        <svg viewBox="0 0 24 24" className="h-[16px] w-[16px]">
                          <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                    )}
                  </button>
                </div>
              </div>
              {error && (
                <p className="text-sm text-error mt-3 font-medium" role="alert">{error}</p>
              )}
            </form>

            {/* Quick steps */}
            <div className="animate-rise animate-rise-delay-3 flex flex-wrap justify-center lg:justify-start gap-6 mt-10 text-sm text-white/40">
              <span className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-white/10 text-white/60 flex items-center justify-center text-[10px] font-bold">1</span>
                Drop link
              </span>
              <span className="text-white/20">&#8594;</span>
              <span className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-white/10 text-white/60 flex items-center justify-center text-[10px] font-bold">2</span>
                Get rated
              </span>
              <span className="text-white/20">&#8594;</span>
              <span className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-white/10 text-white/60 flex items-center justify-center text-[10px] font-bold">3</span>
                Share your card
              </span>
            </div>
          </div>
        </div>

        {/* Animated walking crowd at bottom */}
        <AnimatedCrowd />
      </section>

      {/* Leaderboard teaser */}
      <section className="relative z-10 border-t border-line/30" style={{ background: 'rgba(5,7,14,0.8)' }}>
        <div className="max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-20 py-14 lg:py-20 text-center">
          <img src="/logo.webp" alt="" width={40} height={40} className="w-10 h-10 rounded-xl mx-auto mb-5 object-contain" draggable={false} />
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">See who&apos;s tried it</h2>
          <p className="text-muted max-w-sm mx-auto mb-6 text-sm leading-relaxed">
            Brave souls who shared their LinkedIn and got rated. Join them on the leaderboard.
          </p>
          <Link href="/leaderboard" className="btn-primary !rounded-full" style={{ background: 'linear-gradient(to bottom, #6b7ef9, #4c60ef)' }}>
            View leaderboard
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
          </Link>
        </div>
      </section>

      <Footer />
    </div>
  );
}
