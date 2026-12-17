import Image from 'next/image';
import Link from 'next/link';
import { PortableText } from '@portabletext/react';
import type { PortableTextBlock } from '@portabletext/types';
import type { PageSection } from '@/lib/types';
import { Rich } from './Rich';
import { Embed } from './Embed';
import { richTextComponents } from '@/components/richTextComponents'
import { Media } from './Media';


const isExternal = (href: string) => /^https?:\/\//i.test(href);

/** Renders the blocks of a page built in the Studio, in order. */
export function PageSections({ sections }: { sections: PageSection[] }) {
  // The first block becomes the page's <h1> when it's a hero; everything else uses <h2>
  return (
    <>
      {sections.map((s, index) => {
        switch (s.type) {
          case 'hero': {
            const split = Boolean(s.video);
            const media = (s.image || s.video) && (
              <div className="about-hero__photo">
                <Media
                  image={s.image?.url}
                  video={s.video}
                  alt={s.image?.alt ?? ''}
                  sizes={split ? '(max-width: 900px) 100vw, 50vw' : '100vw'}
                  priority={index === 0}
                />
              </div>
            );
            return (
              <section
                key={s.id}
                id={s.anchor}
                className={`about-hero page-hero${split ? ' page-hero--split' : ''}`}
              >
                <div className={`wrap${split ? ' page-hero__grid' : ''}`}>
                  <div className="page-hero__text">
                    {s.eyebrow && <p className="eyebrow eyebrow--lg">{s.eyebrow}</p>}
                    {index === 0 ? (
                      <h1 className="display about-hero__title">
                        <Rich text={s.headline} />
                      </h1>
                    ) : (
                      <h2 className="display about-hero__title">
                        <Rich text={s.headline} />
                      </h2>
                    )}
                    {s.body && (
                      <div className="page-hero__body">
                        <PortableText value={s.body as PortableTextBlock[]} components={richTextComponents} />
                      </div>
                    )}
                  </div>
                  {split && media}
                </div>
                {!split && media}
              </section>
            );
          }

          case 'text':
            return (
              <section key={s.id} id={s.anchor} className="section page-text">
                <div className="wrap page-text__inner">
                  {s.heading && (
                    <h2 className="display page-text__heading">
                      <Rich text={s.heading} />
                    </h2>
                  )}
                  <div className="page-text__body">
                    <PortableText value={s.body as PortableTextBlock[]} components={richTextComponents} />
                  </div>
                </div>
              </section>
            );

          case 'image':
            return (
              <figure key={s.id} id={s.anchor} className={`page-image page-image--${s.width}`}>
                <div className={s.width === 'full' ? undefined : 'wrap'}>
                  <div className="page-image__frame">
                    <Image src={s.url} alt={s.alt} width={2000} height={1200} sizes="100vw" />
                  </div>
                  {s.caption && <figcaption>{s.caption}</figcaption>}
                </div>
              </figure>
            );

          case 'media':
            return (
              <figure key={s.id} id={s.anchor} className={`page-image page-image--${s.width}`}>
                <div className={s.width === 'full' ? undefined : 'wrap'}>
                  <div className="page-image__frame">
                    {s.kind === 'video' ? (
                      <video src={s.url} poster={s.poster} controls playsInline preload="metadata" aria-label={s.alt || undefined} />
                    ) : (
                      <Image src={s.url} alt={s.alt} width={2000} height={1200} sizes="100vw" />
                    )}
                  </div>
                  {s.caption && <figcaption>{s.caption}</figcaption>}
                </div>
              </figure>
            );

          case 'gallery':
            return (
              <section key={s.id} id={s.anchor} className="section page-gallery">
                <div className="wrap">
                  {s.heading && (
                    <h2 className="display page-columns__heading">
                      <Rich text={s.heading} />
                    </h2>
                  )}
                  <ul className={`page-gallery__grid page-gallery__grid--${s.perRow}`}>
                    {s.items.map((item) => {
                      const tile = (
                        <>
                          <div className="page-gallery__frame">
                            {item.kind === 'video' ? (
                              <video src={item.url} poster={item.poster} controls playsInline preload="metadata" aria-label={item.alt || undefined} />
                            ) : (
                              <Image src={item.url} alt={item.alt} fill sizes="(max-width: 700px) 100vw, 33vw" />
                            )}
                          </div>
                          {item.caption && <p className="page-gallery__caption">{item.caption}</p>}
                        </>
                      );
                      return (
                        <li key={item.id}>
                          {item.link ? (
                            item.link.startsWith('/') ? (
                              <Link href={item.link} className="page-gallery__link">{tile}</Link>
                            ) : (
                              <a href={item.link} className="page-gallery__link" target="_blank" rel="noopener noreferrer">{tile}</a>
                            )
                          ) : (
                            tile
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </section>
            );

          case 'columns':
            return (
              <section key={s.id} id={s.anchor} className="section page-columns">
                <div className="wrap">
                  {s.heading && (
                    <h2 className="display page-columns__heading">
                      <Rich text={s.heading} />
                    </h2>
                  )}
                  <ul className={`page-columns__grid page-columns__grid--${s.items.length}`}>
                    {s.items.map((item) => (
                      <li key={item.id}>
                        <h3>{item.title}</h3>
                        <div className="page-columns__text">
                          <PortableText value={item.body as PortableTextBlock[]} components={richTextComponents} />
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            );

          case 'cta':
            return (
              <section key={s.id} id={s.anchor} className="cta cta--home">
                <div className="wrap">
                  <h2 className="display">
                    <Rich text={s.headline} />
                  </h2>
                  {isExternal(s.buttonHref) ? (
                    <a href={s.buttonHref} className="link-underline" target="_blank" rel="noreferrer">
                      {s.buttonLabel} →
                    </a>
                  ) : (
                    <Link href={s.buttonHref} className="link-underline">
                      {s.buttonLabel} →
                    </Link>
                  )}
                </div>
              </section>
            );
          case 'embed':
            return (
              <section key={s.id} id={s.anchor} className="section page-embed">
                <div className="wrap">
                  {s.heading && (
                    <h2 className="display page-columns__heading">
                      <Rich text={s.heading} />
                    </h2>
                  )}
                  <ul className={`embed-grid embed-grid--${s.perRow}`}>
                    {s.items.map((item) => (
                      <li key={item.id}>
                        <Embed url={item.url} />
                        {item.caption && <p className="page-gallery__caption">{item.caption}</p>}
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            );
        }
      })}
    </>
  );
}
