'use client';

import { useRef, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/ui/Header';
import Footer from '@/components/ui/Footer';
import { useApp } from '@/lib/store';

function ScoreGauge({ score, worth, animate }: { score: number; worth: number; animate: boolean }) {
  const radius = 90;
  const stroke = 8;
  const circumference = 2 * Math.PI * radius;
  const arcLength = circumference * 0.75;
  const progress = animate ? (score / 100) * arcLength : 0;
  const offset = arcLength - progress;

  return (
    <div className="relative w-[220px] h-[220px] mx-auto">
      <svg viewBox="0 0 200 200" className="w-full h-full -rotate-[135deg]">
        {/* Background arc */}
        <circle
          cx="100" cy="100" r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.06)"
          strokeWidth={stroke}
          strokeDasharray={`${arcLength} ${circumference}`}
          strokeLinecap="round"
        />
        {/* Gold arc */}
        <circle
          cx="100" cy="100" r={radius}
          fill="none"
          stroke="url(#gauge-gradient)"
          strokeWidth={stroke}
          strokeDasharray={`${arcLength} ${circumference}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-[1.2s] ease-out"
        />
        {/* Outer glow ring */}
        <circle
          cx="100" cy="100" r={radius + 6}
          fill="none"
          stroke="url(#gauge-gradient)"
          strokeWidth={1.5}
          strokeDasharray={`${2 * Math.PI * (radius + 6) * 0.75} ${2 * Math.PI * (radius + 6)}`}
          opacity={0.3}
          strokeLinecap="round"
        />
        <defs>
          <linearGradient id="gauge-gradient" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#C9A657" />
            <stop offset="50%" stopColor="#F7DEA0" />
            <stop offset="100%" stopColor="#765320" />
          </linearGradient>
        </defs>
      </svg>
      {/* Worth text centered */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          className={`text-[11px] font-semibold tracking-[0.2em] uppercase text-muted/50 mb-1 transition-all duration-700 ${animate ? 'opacity-100' : 'opacity-0'}`}
        >
          Your worth
        </span>
        <span
          className={`font-bold leading-none gold-gradient-text transition-all duration-700 ${animate ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'} ${worth >= 1000000 ? 'text-[28px]' : worth >= 100000 ? 'text-[34px]' : 'text-[42px]'}`}
          style={{ fontFamily: 'var(--font-display)', fontVariantNumeric: 'tabular-nums' }}
        >
          ${animate ? worth.toLocaleString() : '0'}
        </span>
        <span className="text-xs text-muted/40 font-medium mt-1">{score}/100</span>
      </div>
    </div>
  );
}

export default function ResultPage() {
  const router = useRouter();
  const { profile } = useApp();
  const cardRef = useRef<HTMLDivElement>(null);
  const [onBoard, setOnBoard] = useState(false);
  const [showJoinToast, setShowJoinToast] = useState(false);
  const [animateScore, setAnimateScore] = useState(false);
  const [displayScore, setDisplayScore] = useState(0);
  const [displayWorth, setDisplayWorth] = useState(0);

  useEffect(() => {
    if (!profile) { router.push('/'); return; }
    fetch('/api/leaderboard')
      .then((r) => r.json())
      .then((data) => {
        const entries = data.entries || [];
        setOnBoard(entries.some((e: { slug: string }) => e.slug === profile.slug));
      })
      .catch(() => {});
    setTimeout(() => setAnimateScore(true), 300);
    const target = profile.score.overall;
    const targetWorth = profile.score.worth;
    const duration = 1000;
    const start = Date.now();
    const animate = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(eased * target));
      setDisplayWorth(Math.round(eased * targetWorth));
      if (progress < 1) requestAnimationFrame(animate);
    };
    setTimeout(animate, 500);
  }, [profile, router]);

  if (!profile) return null;
  const { score } = profile;

  const topPercent = Math.max(1, 100 - score.overall);

  const [joining, setJoining] = useState(false);

  const handleJoinLeaderboard = async () => {
    if (joining) return;
    setJoining(true);
    try {
      const res = await fetch('/api/leaderboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          displayName: profile.displayName,
          slug: profile.slug,
          headline: profile.headline,
          score: score.overall,
          worth: score.worth,
          band: score.band,
        }),
      });
      const data = await res.json();
      if (data.ok) {
        setOnBoard(true);
        setShowJoinToast(true);
        setTimeout(() => setShowJoinToast(false), 3000);
      }
    } catch { /* silently fail */ }
    setJoining(false);
  };

  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    if (!cardRef.current || downloading) return;
    setDownloading(true);
    try {
      const { default: html2canvas } = await import('html2canvas');
      const canvas = await html2canvas(cardRef.current, {
        scale: 2,
        backgroundColor: '#05070E',
        useCORS: true,
        allowTaint: false,
        logging: false,
        foreignObjectRendering: false,
        imageTimeout: 5000,
        onclone: (doc: Document) => {
          const svgs = doc.querySelectorAll('svg');
          svgs.forEach((svg) => {
            svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
          });
        },
      });

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Empty'))), 'image/png');
      });

      const fileName = `linkedinworth-${profile!.slug}.png`;

      if (typeof navigator.canShare === 'function') {
        const shareFile = new File([blob], fileName, { type: 'image/png' });
        if (navigator.canShare({ files: [shareFile] })) {
          try {
            await navigator.share({ files: [shareFile], title: 'LinkedInWorth Card' });
            setDownloading(false);
            return;
          } catch { /* user cancelled share, fall through */ }
        }
      }

      const dataUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = fileName;
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        document.body.removeChild(a);
      }, 300);
    } catch {
      alert('Download failed. Try taking a screenshot instead!');
    }
    setDownloading(false);
  };

  const handleShare = async () => {
    const worthStr = `$${score.worth.toLocaleString()}`;
    const text = `My LinkedIn is worth ${worthStr} — scored ${score.overall}/100 (${score.band}). Try yours:`;
    if (navigator.share) {
      try {
        await navigator.share({ title: `LinkedInWorth: ${worthStr}`, text, url: window.location.origin });
      } catch { /* cancelled */ }
    } else {
      await navigator.clipboard.writeText(`${text} ${window.location.origin}`);
      alert('Copied to clipboard!');
    }
  };

  const isPdf = profile.source === 'pdf';
  const factors = [
    { label: 'Headline', value: score.factors.headline, weight: '15%' },
    { label: 'Experience', value: score.factors.experience, weight: '30%' },
    { label: isPdf ? 'Skills & Certs' : 'Skills', value: score.factors.skills, weight: '20%' },
    { label: isPdf ? 'Education' : 'Network', value: score.factors.network, weight: '20%' },
    { label: isPdf ? 'Recognition' : 'Activity', value: score.factors.activity, weight: '15%' },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-1 max-w-[1240px] mx-auto px-5 sm:px-8 lg:px-20 py-8 sm:py-12 lg:py-16 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Card */}
          <div className="lg:col-span-7 flex justify-center animate-rise animate-rise-delay-1">
            <div className="w-full max-w-[440px]">
              <div
                ref={cardRef}
                className="relative rounded-3xl p-8 sm:p-10 overflow-hidden"
                style={{
                  background: 'linear-gradient(145deg, #090F24 0%, #05070E 50%, #0D2A86 150%)',
                  boxShadow: '0 20px 60px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.08), inset 0 1px 0 rgba(255,255,255,0.05)',
                }}
              >
                {/* Gold foil edges */}
                <div className="absolute top-0 left-0 right-0 h-[2px] gold-gradient-bg opacity-60" />
                <div className="absolute bottom-0 left-0 right-0 h-[2px] gold-gradient-bg opacity-40" />
                <div className="absolute top-0 bottom-0 left-0 w-[2px] gold-gradient-bg opacity-40" />
                <div className="absolute top-0 bottom-0 right-0 w-[2px] gold-gradient-bg opacity-40" />

                {/* Concentric orbit engraving */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
                  {[120, 180, 250, 330].map((r, i) => (
                    <div key={i} className="absolute rounded-full border border-white/[0.03]"
                      style={{ width: r, height: r, top: '50%', left: '50%', transform: 'translate(-50%,-50%)' }} />
                  ))}
                </div>

                {/* Cobalt glow */}
                <div className="absolute -top-20 -right-20 w-60 h-60 rounded-full opacity-20 pointer-events-none"
                  style={{ background: 'radial-gradient(circle, #245BFF, transparent 70%)' }} aria-hidden="true" />

                {/* Top pill */}
                <div className="flex justify-center mb-6">
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full"
                    style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <img src="/logo.webp" alt="" width={20} height={20} className="w-5 h-5 rounded object-contain" draggable={false} />
                    <span className="text-white text-xs font-bold">LinkedInWorth</span>
                    <span className="text-muted/40 text-[10px]">&middot;</span>
                    <span className="text-muted/60 text-[10px] font-semibold tracking-[0.15em] uppercase">Profile Signal</span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-status/15 text-status">
                      <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M20 6L9 17l-5-5"/></svg>
                      Verified
                    </span>
                  </div>
                </div>

                {/* YOUR CARD IS READY */}
                <p className="text-center text-[11px] font-semibold tracking-[0.25em] uppercase mb-2 gold-gradient-text">
                  Your Card is Ready
                </p>

                {/* Title */}
                <h1 className="text-center text-xl sm:text-2xl font-bold text-white mb-6">
                  {profile.displayName}&apos;s Profile Signal
                </h1>

                {/* Score gauge */}
                <div className="mb-4">
                  <ScoreGauge score={displayScore} worth={displayWorth} animate={animateScore} />
                </div>

                {/* Band badges */}
                <div className="flex items-center justify-center gap-2 mb-5">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-bold"
                    style={{ backgroundColor: score.bandColor + '22', border: `1px solid ${score.bandColor}44`, color: score.bandColor === '#245BFF' ? '#7F9DFF' : score.bandColor }}>
                    {score.band === 'Night Shift' && <span>&#127769;</span>}
                    {score.band === 'Golden Orbit' && <span>&#10024;</span>}
                    {score.band === 'Blue Chip' && <span>&#128142;</span>}
                    {score.band === 'Gold Spark' && <span>&#9889;</span>}
                    {score.band === 'First Light' && <span>&#127748;</span>}
                    {score.band}
                  </span>
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-semibold border border-white/10 text-muted/70">
                    Top {topPercent}% Signal
                  </span>
                </div>

                {/* Profile name */}
                <div className="text-center space-y-1 mb-6">
                  <p className="text-white text-lg font-bold">{profile.displayName}</p>
                  <p className="text-muted/50 text-xs">{isPdf ? 'PDF-verified analysis' : 'Profile-data heuristic'} &middot; LinkedInWorth</p>
                </div>

                {/* Factor bars */}
                <div className="space-y-3 mb-6">
                  {factors.map((f) => (
                    <div key={f.label} className="flex items-center gap-3">
                      <span className="text-muted/70 text-[12px] font-medium w-[100px] shrink-0">{f.label}</span>
                      <div className="flex-1 h-[6px] rounded-full bg-white/[0.06] overflow-hidden">
                        <div className="h-full rounded-full transition-all duration-1000 ease-out"
                          style={{ width: animateScore ? `${f.value}%` : '0%', background: 'var(--gold-gradient)' }} />
                      </div>
                      <span className="text-muted/60 text-[12px] w-[42px] text-right tabular-nums font-medium">{f.value}/100</span>
                    </div>
                  ))}
                </div>

                {/* Card footer */}
                <div className="flex items-center justify-between pt-4 border-t border-white/[0.06]">
                  <p className="text-white/40 text-[10px]">linkedinworth.com</p>
                  <div className="flex items-center gap-2">
                    <p className="text-white/40 text-[10px]">
                      Generated {new Date(profile.generatedAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })} &middot; Secure Score
                    </p>
                    {/* Sparkle */}
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" className="text-white/30">
                      <path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z" fill="currentColor"/>
                    </svg>
                  </div>
                </div>
              </div>

              {/* Actions below card */}
              <div className="flex flex-col sm:flex-row gap-3 mt-6">
                <button onClick={handleDownload} disabled={downloading} className="btn-primary flex-1 !rounded-full disabled:opacity-60">
                  {downloading ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="animate-spin"><circle cx="12" cy="12" r="10" strokeDasharray="32" strokeDashoffset="12"/></svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
                  )}
                  {downloading ? 'Saving...' : 'Save PNG'}
                </button>
                <button onClick={handleShare} className="btn-secondary flex-1 !rounded-full">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
                  Share card
                </button>
              </div>
            </div>
          </div>

          {/* Right sidebar */}
          <div className="lg:col-span-5 space-y-6 animate-rise animate-rise-delay-2">
            {/* Score breakdown */}
            <div className="card-midnight p-6 sm:p-8">
              <h2 className="text-lg font-bold text-white mb-5">Score breakdown</h2>
              <div className="space-y-4">
                {factors.map((f) => (
                  <div key={f.label}>
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-sm font-medium text-muted">{f.label}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-muted/40">{f.weight}</span>
                        <span className="text-sm font-bold text-white tabular-nums">{f.value}/100</span>
                      </div>
                    </div>
                    <div className="score-bar">
                      <div className="score-bar-fill" style={{ width: `${f.value}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-4 border-t border-line/50">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-muted">Your Worth</span>
                  <span className="text-2xl font-bold gold-gradient-text" style={{ fontFamily: 'var(--font-display)' }}>
                    ${score.worth.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between items-center mt-1">
                  <span className="text-xs text-muted/40">Score</span>
                  <span className="text-xs text-muted/50">{score.overall}/100</span>
                </div>
              </div>
            </div>

            {/* PDF parsed stats */}
            {isPdf && profile.pdfStats && (
              <div className="card-midnight p-6 sm:p-8">
                <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#F7DEA0" strokeWidth="2"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                  What we found
                </h2>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'Positions', value: profile.pdfStats.positions },
                    { label: 'Education', value: profile.pdfStats.education },
                    { label: 'Skills', value: profile.pdfStats.skills },
                    { label: 'Certs', value: profile.pdfStats.certifications },
                    { label: 'Awards', value: profile.pdfStats.awards },
                    { label: 'Languages', value: profile.pdfStats.languages },
                  ].map((s) => (
                    <div key={s.label} className="text-center rounded-xl py-3 px-2" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <div className="text-xl font-bold text-white tabular-nums" style={{ fontFamily: 'var(--font-display)' }}>{s.value}</div>
                      <div className="text-[11px] text-muted/50 font-medium mt-0.5">{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Join leaderboard */}
            <div className="card-midnight p-6 sm:p-8 relative overflow-hidden">
              <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full opacity-15 pointer-events-none"
                style={{ background: 'radial-gradient(circle, #245BFF, transparent 70%)' }} aria-hidden="true" />
              <div className="relative z-10">
                <h2 className="text-lg font-bold text-white mb-2">Join the leaderboard</h2>
                <p className="text-muted text-sm mb-5">
                  Opt in to show your score. Completely voluntary.
                </p>
                {onBoard ? (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2 text-status text-sm font-semibold">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M20 6L9 17l-5-5"/></svg>
                      You&apos;re on the leaderboard!
                    </div>
                    <Link href="/leaderboard" className="btn-primary !rounded-full !py-2.5 w-full">
                      View leaderboard
                    </Link>
                  </div>
                ) : (
                  <button onClick={handleJoinLeaderboard} disabled={joining} className="btn-primary !rounded-full !py-2.5 w-full disabled:opacity-60">
                    {joining ? 'Joining...' : 'Join leaderboard'}
                  </button>
                )}
              </div>
            </div>

            <div className="text-center">
              <Link href="/" className="text-sm font-medium text-muted hover:text-white underline underline-offset-4 transition-colors">
                Try another profile
              </Link>
            </div>
          </div>
        </div>
      </main>

      {showJoinToast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 card-midnight px-6 py-3 rounded-full flex items-center gap-2 text-sm font-medium text-white">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#90DEBD" strokeWidth="2.5"><path d="M20 6L9 17l-5-5"/></svg>
          Added to leaderboard!
        </div>
      )}

      <Footer />
    </div>
  );
}
