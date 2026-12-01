'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import type { HeroSlide } from '@/lib/types';

const INTERVAL_MS = 5500;
// Shown until photos or videos are added in the Studio: the brand accents, so the fade is visible from day one
const FALLBACK_COLORS = ['#f2bbc5', '#f8e784', '#438f5b', '#f3a978', '#90babf'];

/**
 * Right half of the home header. Slides sit on top of each other and cross-fade (CSS opacity).
 * No arrows, dots, or other controls. Videos are muted and play only while visible.
 */
export function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const count = slides.length || FALLBACK_COLORS.length;
  const [active, setActive] = useState(0);
  const videos = useRef<(HTMLVideoElement | null)[]>([]);

  useEffect(() => {
    if (count < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setActive((i) => (i + 1) % count), INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [count]);

  useEffect(() => {
    videos.current.forEach((video, i) => {
      if (!video) return;
      if (i === active) {
        video.currentTime = 0;
        void video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
  }, [active]);

  return (
    <div className="hero-slider" role="group" aria-label="Featured work">
      {slides.length === 0
        ? FALLBACK_COLORS.map((color, i) => (
            <div
              key={color}
              className="hero-slider__slide"
              data-active={i === active}
              style={{ background: color }}
              aria-hidden="true"
            />
          ))
        : slides.map((slide, i) => (
            <div key={slide.id} className="hero-slider__slide" data-active={i === active} aria-hidden={i !== active}>
              {slide.kind === 'video' ? (
                <video
                  ref={(el) => {
                    videos.current[i] = el;
                  }}
                  src={slide.url}
                  poster={slide.poster}
                  muted
                  loop
                  playsInline
                  preload={i === 0 ? 'auto' : 'metadata'}
                  autoPlay={i === 0}
                  aria-label={slide.alt || undefined}
                />
              ) : (
                <Image
                  src={slide.url}
                  alt={slide.alt ?? ''}
                  fill
                  priority={i === 0}
                  sizes="(max-width: 900px) 100vw, 50vw"
                />
              )}
            </div>
          ))}
    </div>
  );
}
