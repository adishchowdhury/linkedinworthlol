import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';

function bc(band: string): string {
  if (band === 'Golden Orbit') return '#F7DEA0';
  if (band === 'Blue Chip') return '#7F9DFF';
  if (band === 'Night Shift') return '#7F9DFF';
  if (band === 'Gold Spark') return '#C9A657';
  return '#A9B6D5';
}

export async function GET(req: NextRequest) {
  const p = req.nextUrl.searchParams;
  const name = (p.get('name') || 'Unknown').slice(0, 60);
  const worth = Math.max(0, parseInt(p.get('worth') || '0'));
  const score = Math.min(100, Math.max(0, parseInt(p.get('score') || '0')));
  const band = p.get('band') || 'First Light';
  const color = bc(band);

  const factors = [
    { label: 'Headline', value: Math.min(100, parseInt(p.get('h') || '0')) },
    { label: 'Experience', value: Math.min(100, parseInt(p.get('e') || '0')) },
    { label: 'Skills & Certs', value: Math.min(100, parseInt(p.get('s') || '0')) },
    { label: 'Education', value: Math.min(100, parseInt(p.get('ed') || '0')) },
    { label: 'Recognition', value: Math.min(100, parseInt(p.get('r') || '0')) },
  ];

  const worthStr = `$${worth.toLocaleString()}`;
  const worthSize = worthStr.length > 10 ? 48 : worthStr.length > 8 ? 56 : 68;
  const topPct = Math.max(1, 100 - score);

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          width: '100%',
          height: '100%',
          background: 'linear-gradient(145deg, #090F24 0%, #05070E 50%, #0A1A5E 100%)',
          padding: '44px 44px 36px',
          position: 'relative',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Gold border edges */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 3, background: 'linear-gradient(90deg, #C9A657, #F7DEA0, #765320)' }} />
        <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 3, background: 'linear-gradient(90deg, #C9A657, #F7DEA0, #765320)' }} />
        <div style={{ position: 'absolute', top: 0, left: 0, bottom: 0, width: 3, background: 'linear-gradient(180deg, #C9A657, #F7DEA0, #765320)' }} />
        <div style={{ position: 'absolute', top: 0, right: 0, bottom: 0, width: 3, background: 'linear-gradient(180deg, #C9A657, #F7DEA0, #765320)' }} />

        {/* Cobalt glow */}
        <div style={{ position: 'absolute', top: -60, right: -60, width: 200, height: 200, borderRadius: 100, background: 'radial-gradient(circle, rgba(36,91,255,0.25), transparent 70%)' }} />

        {/* Top pill */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '10px 24px',
            borderRadius: 999,
            background: 'rgba(255,255,255,0.06)',
            border: '1px solid rgba(255,255,255,0.1)',
            marginBottom: 24,
          }}
        >
          <span style={{ color: 'white', fontSize: 15, fontWeight: 700 }}>LinkedInWorth</span>
          <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: 11 }}>·</span>
          <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11, fontWeight: 600, letterSpacing: 2 }}>PROFILE SIGNAL</span>
        </div>

        {/* YOUR CARD IS READY */}
        <span style={{ color: '#F7DEA0', fontSize: 12, fontWeight: 600, letterSpacing: 4, marginBottom: 10 }}>YOUR CARD IS READY</span>

        {/* Title */}
        <span style={{ color: 'white', fontSize: 24, fontWeight: 700, marginBottom: 32, textAlign: 'center' }}>
          {name}{"'"}s Profile Signal
        </span>

        {/* Worth label */}
        <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11, fontWeight: 600, letterSpacing: 3, marginBottom: 6 }}>YOUR WORTH</span>

        {/* Worth amount */}
        <span style={{ color: '#F7DEA0', fontSize: worthSize, fontWeight: 700, lineHeight: 1, marginBottom: 6 }}>
          {worthStr}
        </span>
        <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: 13, marginBottom: 18 }}>{score}/100</span>

        {/* Band badges */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 28 }}>
          <span
            style={{
              padding: '6px 18px',
              borderRadius: 999,
              background: color + '22',
              border: `1px solid ${color}44`,
              color: color,
              fontSize: 14,
              fontWeight: 700,
            }}
          >
            {band}
          </span>
          <span
            style={{
              padding: '6px 16px',
              borderRadius: 999,
              border: '1px solid rgba(255,255,255,0.1)',
              color: 'rgba(255,255,255,0.6)',
              fontSize: 12,
              fontWeight: 600,
            }}
          >
            Top {topPct}% Signal
          </span>
        </div>

        {/* Profile name */}
        <span style={{ color: 'white', fontSize: 18, fontWeight: 700, marginBottom: 4 }}>{name}</span>
        <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: 11, marginBottom: 24 }}>
          PDF-verified analysis · LinkedInWorth
        </span>

        {/* Factor bars */}
        {factors.map((f) => (
          <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 12, width: '100%', marginBottom: 12 }}>
            <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12, fontWeight: 500, width: 110, flexShrink: 0 }}>
              {f.label}
            </span>
            <div
              style={{
                display: 'flex',
                flex: 1,
                height: 7,
                background: 'rgba(255,255,255,0.06)',
                borderRadius: 4,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${f.value}%`,
                  height: '100%',
                  background: 'linear-gradient(90deg, #C9A657, #F7DEA0)',
                  borderRadius: 4,
                }}
              />
            </div>
            <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, width: 46, textAlign: 'right' }}>
              {f.value}/100
            </span>
          </div>
        ))}

        {/* Spacer */}
        <div style={{ display: 'flex', flex: 1 }} />

        {/* Footer */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            width: '100%',
            paddingTop: 16,
            borderTop: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: 11 }}>linkedinworth.com</span>
          <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: 11 }}>Secure Score ✦</span>
        </div>
      </div>
    ),
    { width: 600, height: 860 },
  );
}
