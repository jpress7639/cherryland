'use client';

import Image from 'next/image';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { AboutPage } from '@/lib/types';

type Member = AboutPage['crew'][number];

/** Swipeable, snap-scrolling row of team members with previous/next arrows (arrows hide if everyone already fits). */
export function CrewSlider({ crew }: { crew: Member[] }) {
  const track = useRef<HTMLUListElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [overflows, setOverflows] = useState(false);

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setOverflows(el.scrollWidth > el.clientWidth + 2);
    setCanPrev(el.scrollLeft > 2);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 2);
  }, []);

  useEffect(() => {
    update();
    const el = track.current;
    if (!el) return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [update, crew.length]);

  const scrollByCard = (dir: 1 | -1) => {
    const el = track.current;
    const card = el?.querySelector('li');
    if (!el || !card) return;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    el.scrollBy({ left: dir * (card.getBoundingClientRect().width + gap), behavior: 'smooth' });
  };

  return (
    <div className="crew-slider">
      {overflows && (
        <div className="crew-slider__nav">
          <button type="button" onClick={() => scrollByCard(-1)} disabled={!canPrev} aria-label="Previous team member">
            ←
          </button>
          <button type="button" onClick={() => scrollByCard(1)} disabled={!canNext} aria-label="Next team member">
            →
          </button>
        </div>
      )}
      <ul
        ref={track}
        className="crew-slider__track"
        onScroll={update}
        tabIndex={0}
        aria-label="Team members. Scroll sideways to see more."
      >
        {crew.map((c) => (
          <li key={c.id} className="crew__member">
            <div className="crew__photo">
              {c.photo && <Image src={c.photo} alt={c.name} fill sizes="(max-width: 700px) 78vw, 33vw" />}
            </div>
            <h3>{c.name}</h3>
            {c.role && <p className="crew__role">{c.role}</p>}
            {c.bio && <p className="crew__bio">{c.bio}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
