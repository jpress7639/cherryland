import Image from 'next/image';
import Link from 'next/link';
import { PortableText } from '@portabletext/react';
import type { PortableTextBlock } from '@portabletext/types';
import type { CaseStudy } from '@/lib/types';
import { Rich } from './Rich';
import { PageSections } from './PageSections';
import { richTextComponents } from '@/components/richTextComponents'

export function CaseStudyView({
  study,
  serviceNames,
}: {
  study: CaseStudy;
  /** service slug -> display name */
  serviceNames: Record<string, string>;
}) {
  const meta = [
    { label: 'Client', value: study.client },
    { label: 'Services', value: study.services?.map((slug) => serviceNames[slug] ?? slug).join(', ') },
    { label: 'Year', value: study.year },
    { label: 'Location', value: study.location },
  ].filter((m) => m.value);

  const team = study.credits?.filter((c) => c.group === 'team') ?? [];
  const details = study.credits?.filter((c) => c.group === 'details') ?? [];

  return (
    <>
      <section className="case-hero split-hero">
        <div className="wrap split-hero__grid">
          <div className="split-hero__copy">
            <nav className="breadcrumb" aria-label="Breadcrumb">
              <Link href="/work">Work</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{study.title}</span>
            </nav>
            {study.eyebrow && <p className="eyebrow eyebrow--lg">{study.eyebrow}</p>}
            <h1 className="display case-hero__title">
              <Rich text={study.headline ?? study.title} />
            </h1>
            {study.tagline && <p className="lede">{study.tagline}</p>}

            {meta.length > 0 && (
              <dl className="meta-row">
                {meta.map((m) => (
                  <div key={m.label}>
                    <dt className="label">{m.label}</dt>
                    <dd>{m.value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>

          <div className="video-header split-hero__media">
            {study.videoUrl ? (
              <video
                controls
                playsInline
                preload="metadata"
                poster={study.poster}
                src={study.videoUrl}
                aria-label={`${study.title} film`}
              />
            ) : study.poster ? (
              <Image
                src={study.poster}
                alt={study.title}
                fill
                priority
                sizes="(max-width: 900px) 100vw, 50vw"
                className="video-header__image"
                style={{ objectFit: 'cover', objectPosition: 'center' }}
              />
            ) : (
              <div className="video-header__empty">
                <span>Upload a film or a cover image in Sanity to show it here.</span>
              </div>
            )}
            {study.duration && <span className="video-header__duration">{study.duration}</span>}
          </div>
        </div>
      </section>

      {study.story && study.story.length > 0 && (
        <section className="section storyline">
          <div className="wrap storyline__inner">
            <div>
              <h2 className="display">The Story</h2>
            </div>
            <div className="storyline__body">
              {/* Generated block types (markDefs: null) are narrower than PortableTextBlock; the shapes are compatible at runtime */}
              <PortableText value={study.story as PortableTextBlock[]} components={richTextComponents} />
            </div>
          </div>
        </section>
      )}

      {study.sections && study.sections.length > 0 && (
        <PageSections sections={study.sections} />
      )}

      {study.gallery && study.gallery.length > 0 && (
        <section className="section gallery">
          <div className="wrap">
            <h2 className="display">Selected frames from the campaign.</h2>
            <div className="gal-grid">
              {study.gallery.map((img, i) => (
                <figure key={img.url + i} className={`gtile gtile--${img.size}`}>
                  <Image
                    src={img.url}
                    alt={img.alt}
                    fill
                    sizes={img.size === 'full' ? '100vw' : img.size === 'half' ? '50vw' : '33vw'}
                  />
                  {img.caption && <figcaption>{img.caption}</figcaption>}
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {(team.length > 0 || details.length > 0) && (
        <section className="section credits">
          <div className="wrap credits__inner">
            {[
              { title: 'Cherryland team', rows: team },
              { title: 'Project details', rows: details },
            ]
              .filter((g) => g.rows.length > 0)
              .map((g) => (
                <div key={g.title}>
                  <h2 className="label">{g.title}</h2>
                  <dl>
                    {g.rows.map((r) => (
                      <div key={r.label} className="credit-row">
                        <dt>{r.label}</dt>
                        <dd>{r.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
          </div>
        </section>
      )}

      {study.next && (
        <section className="cta">
          <div className="wrap">
            <p className="label">Next case study</p>
            <h2 className="display">
              <Rich text={`*${study.next.title}*`} />
            </h2>
            {study.next.tagline && <p className="cta__sub">{study.next.tagline}</p>}
            <Link href={`/work/${study.next.slug}`} className="link-underline link-underline--light">
              View case study
            </Link>
          </div>
        </section>
      )}
    </>
  );
}
