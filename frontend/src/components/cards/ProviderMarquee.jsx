import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ProviderCard from './ProviderCard';

export default function ProviderMarquee({ providers }) {
  const trackRef = useRef(null);
  const [paused, setPaused] = useState(false);

  // Repeat items so the marquee track always overflows cleanly for seamless looping
  const repeatCount = providers.length > 0 && providers.length < 5 ? 3 : 2;
  const loopItems = Array.from({ length: repeatCount }, (_, setIdx) =>
    providers.map((provider) => ({
      ...provider,
      _key: `${provider.id}-set-${setIdx}`,
    }))
  ).flat();

  useEffect(() => {
    const el = trackRef.current;
    if (!el || providers.length <= 1) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    let rafId;
    let lastTime = 0;
    const speedPxPerSec = 42;

    const step = (timestamp) => {
      if (lastTime && !paused) {
        const delta = (timestamp - lastTime) / 1000;
        el.scrollLeft += speedPxPerSec * delta;
        const resetPoint = el.scrollWidth / repeatCount;
        if (resetPoint > 0 && el.scrollLeft >= resetPoint) {
          el.scrollLeft -= resetPoint;
        }
      }
      lastTime = timestamp;
      rafId = window.requestAnimationFrame(step);
    };

    const startTimer = window.setTimeout(() => {
      rafId = window.requestAnimationFrame(step);
    }, 900);

    return () => {
      window.clearTimeout(startTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [paused, providers.length, repeatCount]);

  const scrollByCard = (direction) => {
    const el = trackRef.current;
    if (!el) return;
    const stepAmount = 304;
    const resetPoint = el.scrollWidth / repeatCount;

    if (direction < 0 && el.scrollLeft <= 10 && resetPoint > 0) {
      el.scrollLeft += resetPoint;
    }
    el.scrollBy({ left: direction * stepAmount, behavior: 'smooth' });
  };

  if (!providers || providers.length === 0) return null;

  return (
    <div
      className="provider-marquee"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="marquee-controls">
        <button
          type="button"
          className="marquee-arrow"
          aria-label="Previous providers"
          onClick={() => scrollByCard(-1)}
        >
          <ChevronLeft size={20} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="marquee-arrow"
          aria-label="Next providers"
          onClick={() => scrollByCard(1)}
        >
          <ChevronRight size={20} aria-hidden="true" />
        </button>
      </div>

      <div
        ref={trackRef}
        className="provider-marquee-track"
        role="region"
        aria-label="Location providers carousel"
      >
        {loopItems.map((provider) => (
          <div key={provider._key} className="provider-marquee-item">
            <ProviderCard provider={provider} />
          </div>
        ))}
      </div>
    </div>
  );
}
