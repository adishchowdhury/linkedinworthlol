'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/ui/Header';
import Footer from '@/components/ui/Footer';
import AnimatedCrowd from '@/components/ui/animated-crowd';
import { useApp } from '@/lib/store';

const THINGS = ['profile worth', 'career signal', 'collectible card', 'leaderboard rank', 'bragging rights'];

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
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [fileName, setFileName] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const handlePDFUpload = async (file: File) => {
    if (!file.name.toLowerCase().endsWith('.pdf')) {
      setError('Please upload a PDF file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('File too large (max 5MB)');
      return;
    }

    setError('');
    setFileName(file.name);
    setLoading(true);

    try {
      const form = new FormData();
      form.append('pdf', file);
      const res = await fetch('/api/parse-pdf', { method: 'POST', body: form });
      const data = await res.json();

      if (!data.ok) {
        setError(data.reason || 'Failed to parse PDF');
        setLoading(false);
        setFileName('');
        return;
      }

      setProfile({
        url: `linkedin.com/in/${data.slug}`,
        slug: data.slug,
        displayName: data.name || 'Unknown',
        headline: data.headline || 'Professional',
        estimatedStage: data.score.overall >= 80 ? 'senior' : data.score.overall >= 60 ? 'mid' : 'entry',
        score: data.score,
        generatedAt: new Date().toISOString(),
        source: 'pdf',
        pdfStats: data.stats,
      });

      router.push('/result');
    } catch {
      setError('Failed to process PDF. Try again.');
      setLoading(false);
      setFileName('');
    }
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handlePDFUpload(file);
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handlePDFUpload(file);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      {/* Hero */}
      <section className="relative flex-1 flex items-center overflow-hidden">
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
              One PDF. One <TypingWord />
            </p>

            <p className="animate-rise animate-rise-delay-1 text-sm text-muted/70 max-w-md mb-8 mx-auto lg:mx-0">
              Upload your LinkedIn profile PDF &mdash; we&apos;ll read your real experience, skills &amp; education to generate your worth.
            </p>

            {/* PDF Upload Zone */}
            <div className="animate-rise animate-rise-delay-2 max-w-lg mx-auto lg:mx-0">
              <input
                ref={fileRef}
                type="file"
                accept=".pdf"
                onChange={onFileChange}
                className="hidden"
                disabled={loading}
              />

              <div
                onClick={() => !loading && fileRef.current?.click()}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={onDrop}
                className={`relative rounded-2xl p-6 sm:p-8 text-center cursor-pointer transition-all duration-300 ${
                  dragOver ? 'scale-[1.02]' : ''
                }`}
                style={{
                  background: dragOver ? 'rgba(36,91,255,0.15)' : 'rgba(9,15,36,0.85)',
                  boxShadow: dragOver
                    ? '0 20px 60px -16px rgba(36,91,255,0.4), 0 0 0 2px rgba(36,91,255,0.5)'
                    : '0 20px 60px -16px rgba(0,0,0,0.9), 0 0 0 1px rgba(255,255,255,0.08)',
                }}
              >
                {loading ? (
                  <div className="flex flex-col items-center gap-3 py-2">
                    <svg className="animate-spin w-8 h-8 text-cobalt" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    <p className="text-white font-semibold">Analyzing {fileName}...</p>
                    <p className="text-muted/60 text-sm">Reading your experience, skills &amp; education</p>
                  </div>
                ) : (
                  <>
                    {/* Upload icon */}
                    <div className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center"
                      style={{ background: 'linear-gradient(145deg, rgba(36,91,255,0.2), rgba(36,91,255,0.05))', border: '1px solid rgba(36,91,255,0.2)' }}>
                      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#7F9DFF" strokeWidth="1.5">
                        <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                      </svg>
                    </div>

                    <p className="text-white font-bold text-lg mb-1">
                      Drop your LinkedIn PDF here
                    </p>
                    <p className="text-muted/60 text-sm mb-4">
                      or <span className="text-cobalt font-semibold underline underline-offset-2">click to browse</span>
                    </p>

                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium"
                      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#90DEBD" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                      <span className="text-white/60">Your PDF is processed in memory &amp; never stored</span>
                    </div>
                  </>
                )}
              </div>

              {error && (
                <p className="text-sm text-error mt-3 font-medium text-center" role="alert">{error}</p>
              )}

              {/* How to get your PDF - step by step */}
              <div className="mt-6 rounded-xl p-4 sm:p-5"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <p className="text-white/80 text-sm font-semibold mb-3 flex items-center gap-2">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#F7DEA0" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
                  How to get your LinkedIn PDF
                </p>
                <div className="space-y-2.5 text-sm text-muted/70">
                  <div className="flex items-start gap-3">
                    <span className="shrink-0 w-5 h-5 rounded-full bg-white/8 text-white/50 flex items-center justify-center text-[10px] font-bold mt-0.5">1</span>
                    <span>Open your LinkedIn profile</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="shrink-0 w-5 h-5 rounded-full bg-white/8 text-white/50 flex items-center justify-center text-[10px] font-bold mt-0.5">2</span>
                    <span>Click <span className="text-white/90 font-medium">&quot;More&quot;</span> button (next to &quot;Open to&quot;)</span>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="shrink-0 w-5 h-5 rounded-full bg-white/8 text-white/50 flex items-center justify-center text-[10px] font-bold mt-0.5">3</span>
                    <span>Click <span className="text-white/90 font-medium">&quot;Save to PDF&quot;</span></span>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="shrink-0 w-5 h-5 rounded-full bg-white/8 text-white/50 flex items-center justify-center text-[10px] font-bold mt-0.5">4</span>
                    <span>Upload the downloaded PDF here</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick steps */}
            <div className="animate-rise animate-rise-delay-3 flex flex-wrap justify-center lg:justify-start gap-6 mt-10 text-sm text-white/40">
              <span className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-white/10 text-white/60 flex items-center justify-center text-[10px] font-bold">1</span>
                Save PDF from LinkedIn
              </span>
              <span className="text-white/20">&#8594;</span>
              <span className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-white/10 text-white/60 flex items-center justify-center text-[10px] font-bold">2</span>
                Upload here
              </span>
              <span className="text-white/20">&#8594;</span>
              <span className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-white/10 text-white/60 flex items-center justify-center text-[10px] font-bold">3</span>
                Get your card
              </span>
            </div>
          </div>
        </div>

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
