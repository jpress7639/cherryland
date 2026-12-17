import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { draftMode } from 'next/headers';
import type { CSSProperties } from 'react';
import { Rich } from '@/components/Rich';
import { getService, getServices } from '@/lib/content';
import { PageSections } from '@/components/PageSections';
import { PortableText } from '@portabletext/react';
import type { PortableTextBlock } from '@portabletext/types';
import { richTextComponents } from '@/components/richTextComponents';

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const services = await getServices();
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = await getService(slug);
  return service ? { title: service.name, description: service.lede } : {};
}

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const { isEnabled } = await draftMode();
  const [service, services] = await Promise.all([getService(slug, isEnabled), getServices(isEnabled)]);
  if (!service) notFound();

  const related = services.filter((s) => s.slug !== service.slug);

  const hasOverview = Boolean(service.overviewHeadline || service.overviewBody);
  const hasIncludes = service.includes.length > 0;

  return (
    <div style={{ '--accent': service.accent } as CSSProperties}>
      <section className="service-hero split-hero">
        <div className="wrap split-hero__grid">
          <div className="split-hero__copy">
            <h1 className="display service-hero__title">
              <Rich text={service.headline} />
            </h1>
            {service.ledeRich && service.ledeRich.length > 0 ? (
              <div className="lede lede--rich">
                <PortableText value={service.ledeRich as PortableTextBlock[]} components={richTextComponents} />
              </div>
            ) : (
              <p className="lede">{service.lede}</p>
            )}
          </div>
          <div className="feature-image split-hero__media">
            {service.featureImage && (
              <Image
                src={service.featureImage.url}
                alt={service.featureImage.alt ?? ''}
                fill
                priority
                sizes="(max-width: 900px) 100vw, 50vw"
              />
            )}
          </div>
        </div>
      </section>
      {(hasOverview || hasIncludes) && (
        <section className="section overview">
          <div className="wrap overview__inner">
            {hasOverview && (
              <div className="overview__intro">
                <p className="eyebrow">Overview</p>
                {service.overviewHeadline && (
                  <h2 className="display">
                    <Rich text={service.overviewHeadline} />
                  </h2>
                )}
                {service.overviewBody && <p>{service.overviewBody}</p>}
              </div>
            )}
            {hasIncludes && (
              <ul className="includes" data-count={service.includes.length}>
                {service.includes.map((item, i) => (
                  <li key={item.title}>
                    <span className="includes__num">{String(i + 1).padStart(2, '0')}</span>
                    <h3>{item.title}</h3>
                    {item.bodyRich?.length ? (
                      <div className="includes__body">
                        <PortableText value={item.bodyRich as PortableTextBlock[]} components={richTextComponents} />
                      </div>
                    ) : (
                      <p>{item.body}</p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}
      {service.samples.length > 0 && (
        <section className="section samples">
          <div className="wrap">
            {service.samplesHeadline && (
              <div className="section-head">
                <h2 className="display">{service.samplesHeadline}</h2>
              </div>
            )}
            <ul className="sample-grid">
              {service.samples.map((s) => (
                <li key={s.title} className="sample-tile" data-linked={s.link ? '' : undefined}>
                  <div className="sample-tile__art">
                    {s.image && <Image src={s.image} alt="" fill sizes="(max-width: 900px) 100vw, 33vw" />}
                  </div>
                  {s.hoverText && (
                    <div className="sample-tile__hover">
                      <p>{s.hoverText}</p>
                    </div>
                  )}
                  <div className="sample-tile__caption">
                    <h3>{s.title}</h3>
                    <span>{s.label}</span>
                  </div>
                  {s.link &&
                    (s.link.startsWith('/') ? (
                      <Link href={s.link} className="sample-tile__link" aria-label={`${s.title}, ${s.label}`} />
                    ) : (
                      <a href={s.link} className="sample-tile__link" target="_blank" rel="noopener noreferrer" aria-label={`${s.title}, ${s.label} (opens in a new tab)`} />
                    ))}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
      {service.steps.length > 0 && (
        <section className="section process">
          <div className="wrap">
            <h2 className="eyebrow eyebrow--lg">How it runs</h2>
            <ol className="steps">
              {service.steps.map((step, i) => (
                <li key={step.title}>
                  <span className="steps__num">{String(i + 1).padStart(2, '0')}</span>
                  <h3>{step.title}</h3>
                  <p>{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <PageSections sections={service.sections ?? []} />

      <section className="section related">
        <div className="wrap">
          <h2 className="eyebrow eyebrow--lg">Pairs well with</h2>
          <ul className="related__list">
            {related.map((s) => (
              <li key={s.slug}>
                <Link href={`/services/${s.slug}`}>
                  {s.name}
                  <span>{s.number}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="cta cta--home">
        <div className="wrap">
          <h2 className="display">
            <Rich text={service.ctaHeadline} />
          </h2>
          <Link href="/contact" className="link-underline link-underline--light">
            Start a project →
          </Link>
        </div>
      </section>
    </div>
  );
}
