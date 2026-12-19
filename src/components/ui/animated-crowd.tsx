'use client';

export default function AnimatedCrowd() {
  return (
    <div
      className="pointer-events-none absolute bottom-0 left-0 right-0 overflow-hidden"
      style={{ zIndex: 3, height: '180px' }}
      aria-hidden="true"
    >
      {/* Fade-out gradient at top so it blends into the page */}
      <div
        className="absolute top-0 left-0 right-0 h-16 z-10"
        style={{ background: 'linear-gradient(to bottom, rgba(5,7,14,1) 0%, transparent 100%)' }}
      />

      {/* Infinite scroll strip — enough copies to always fill the screen */}
      <div
        className="flex items-end h-full animate-crowd-scroll"
        style={{ width: 'max-content' }}
      >
        {Array.from({ length: 6 }).map((_, i) => (
          <img
            key={i}
            src="/crowd.webp"
            alt=""
            className="h-[170px] w-auto max-w-none shrink-0 block"
            draggable={false}
          />
        ))}
      </div>
    </div>
  );
}
