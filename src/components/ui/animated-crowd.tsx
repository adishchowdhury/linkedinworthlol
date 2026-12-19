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

      {/* Scrolling crowd strip — two copies side by side for seamless loop */}
      <div className="flex animate-crowd-scroll h-full items-end">
        <img
          src="/crowd.webp"
          alt=""
          className="h-[200px] w-auto max-w-none shrink-0 object-cover object-bottom"
          draggable={false}
        />
        <img
          src="/crowd.webp"
          alt=""
          className="h-[200px] w-auto max-w-none shrink-0 object-cover object-bottom"
          draggable={false}
        />
        <img
          src="/crowd.webp"
          alt=""
          className="h-[200px] w-auto max-w-none shrink-0 object-cover object-bottom"
          draggable={false}
        />
      </div>
    </div>
  );
}
