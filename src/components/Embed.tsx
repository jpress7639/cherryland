'use client';

import { url } from 'inspector/promises';
import Script from 'next/script';
import { useEffect, useRef } from 'react';

function TikTokPost({ id, url }: { id: string; url?: string }) {
  useEffect(() => {
    const s = document.createElement('script');
    s.src = 'https://www.tiktok.com/embed.js';
    s.async = true;
    document.body.appendChild(s);
    return () => { s.remove(); };
  }, []);

  return (
    <blockquote className="tiktok-embed" cite={url} data-video-id={id}>
      <section />
    </blockquote>
  );
}

type Win = Window & {
  instgrm?: { Embeds: { process: () => void } };
  twttr?: { widgets: { load: (el?: HTMLElement) => void } };
};

function parse(raw: string): { kind: 'youtube' | 'vimeo' | 'instagram' | 'x' | 'tiktok' | 'tiktok-post' | 'link'; id?: string } {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return { kind: 'link' };
  }
  const host = u.hostname.replace(/^www\./, '');
  const parts = u.pathname.split('/').filter(Boolean);

  if (host === 'youtu.be' && parts[0]) return { kind: 'youtube', id: parts[0] };
  if (host === 'youtube.com' || host === 'm.youtube.com') {
    const v = u.searchParams.get('v');
    if (v) return { kind: 'youtube', id: v };
    if (['shorts', 'embed', 'live'].includes(parts[0]) && parts[1]) return { kind: 'youtube', id: parts[1] };
  }
  if (host === 'vimeo.com' && /^\d+$/.test(parts[0] ?? '')) return { kind: 'vimeo', id: parts[0] };
  if (host === 'instagram.com' && ['p', 'reel', 'reels', 'tv'].includes(parts[0]) && parts[1]) {
    return { kind: 'instagram', id: parts[1] };
  }
  if ((host === 'x.com' || host === 'twitter.com') && parts.includes('status')) return { kind: 'x' };
  if ((host === 'tiktok.com' || host === 'm.tiktok.com') && parts[1] === 'video' && /^\d+$/.test(parts[2] ?? '')) {
    return { kind: 'tiktok', id: parts[2] };
  }
  if ((host === 'tiktok.com' || host === 'm.tiktok.com') && parts[1] === 'photo' && /^\d+$/.test(parts[2])) {
    return { kind: 'tiktok-post', id: parts[2] };
  }
  return { kind: 'link' };
}

export function Embed({ url }: { url: string }) {
  const p = parse(url);
  const ref = useRef<HTMLDivElement>(null);

  // The scripts only scan the page once on load, so ask them to scan again after client-side navigation
  useEffect(() => {
    const w = window as Win;
    if (p.kind === 'instagram') w.instgrm?.Embeds.process();
    if (p.kind === 'x' && ref.current) w.twttr?.widgets.load(ref.current);
  }, [p.kind, url]);

  if (p.kind === 'youtube')
    return (
      <div className="embed-video">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${p.id}`}
          title="YouTube video"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      </div>
    );

  if (p.kind === 'vimeo')
    return (
      <div className="embed-video">
        <iframe src={`https://player.vimeo.com/video/${p.id}?dnt=1`} title="Vimeo video" loading="lazy" allow="fullscreen; picture-in-picture" allowFullScreen />
      </div>
    );

  if (p.kind === 'tiktok')
    return (
      <div className="embed-tiktok">
        <iframe
          src={`https://www.tiktok.com/player/v1/${p.id}?embed_from=webapp_share&music_info=1&description=1`}
          title="TikTok video"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
    );

  if (p.kind === 'tiktok-post') {
    return (
      <a className="embed-tile" href={url} target="_blank" rel="noopener noreferrer">
        <span className="embed-tile__brand">Gallery on TikTok</span>
        <span className="embed-tile__title"><img src="/brand/cherry.png" alt="Cherry" /></span>
        <span className="embed-tile__cta">View on TikTok →</span>
      </a>
    );
  }

  if (p.kind === 'instagram')
    return (
      <div className="embed-social" ref={ref}>
        <blockquote className="instagram-media" data-instgrm-permalink={url} data-instgrm-version="14" />
        <Script src="https://www.instagram.com/embed.js" strategy="lazyOnload" onLoad={() => (window as Win).instgrm?.Embeds.process()} />
      </div>
    );

  if (p.kind === 'x')
    return (
      <div className="embed-social" ref={ref}>
        <blockquote className="twitter-tweet">
          <a href={url}>{url}</a>
        </blockquote>
        <Script src="https://platform.twitter.com/widgets.js" strategy="lazyOnload" onLoad={() => ref.current && (window as Win).twttr?.widgets.load(ref.current)} />
      </div>
    );

  // Unrecognised link: show it as a plain link instead of breaking the page
  return (
    <p>
      <a href={url} target="_blank" rel="noopener noreferrer">{url}</a>
    </p>
  );
}