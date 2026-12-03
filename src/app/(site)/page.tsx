import Image from 'next/image';
import Link from 'next/link';
import { draftMode } from 'next/headers';
import { HeroSlider } from '@/components/HeroSlider';
import { Rich } from '@/components/Rich';
import { getCaseStudies, getHome } from '@/lib/content';
import { fallbackArtists, recentWorkSlots } from '@/lib/fallback';

export default async function HomePage() {
  const { isEnabled } = await draftMode();
  const [home, cases] = await Promise.all([getHome(isEnabled), getCaseStudies(isEnabled)]);

  const projects = home.selectedProjects?.length
    ? home.selectedProjects
    : fallbackArtists.map((name) => ({ id: name, name, href: undefined as string | undefined }));

  return (
    <>
      <section className="hero hero--split" id="services">
        <div className="wrap hero__grid">
          <div className="hero__copy">
            <p className="hero__eyebrow">{home.eyebrow}</p>
            <h1 className="display hero__title">
              <Rich text={home.headline} />
            </h1>
            <p className="hero__lede">{home.intro}</p>
            <ul className="hero__topics" aria-label="Explore">
              {home.topics.map((t) => (
                <li key={t.id}>
                  <Link href={t.href}>{t.label}</Link>
                </li>
              ))}
            </ul>
          </div>
          <HeroSlider slides={home.slides} />
        </div>
      </section>

      <section className="artists" aria-label="Selected projects">
        <ul className="wrap artists__list">
          <li className="artists__lead">Selected Projects</li>
          {projects.map((p) => (
            <li key={p.id}>
              <span className="artists__sep" aria-hidden="true" />
              {p.href ? <Link href={p.href}>{p.name}</Link> : p.name}
            </li>
          ))}
        </ul>
      </section>

      <section className="recent">
        <div className="wrap">
          <h2 className="display recent__title">
            <Rich text={'Recent work, made for\nrooms that get loud.'} />
          </h2>
          <ul className="recent__grid">
            {recentWorkSlots.map((slot, i) => {
              const study = cases[i];
              const image = study?.poster ?? slot.image;
              const title = study?.title ?? slot.title;
              const label = study?.client ?? slot.label;
              const art = (
                <>
                  {image && <Image src={image} alt="" fill sizes="(max-width: 900px) 100vw, 66vw" />}
                  <span className="recent__caption">
                    <strong>{title}</strong>
                    <small>{label}</small>
                  </span>
                </>
              );
              return (
                <li key={slot.title} className="recent__tile" data-size={slot.size}>
                  {study ? (
                    <Link href={`/work/${study.slug}`} aria-label={`${study.title}, case study`}>
                      {art}
                    </Link>
                  ) : (
                    <div>{art}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="statement">
        <p className="statement__text">
          <Rich text="At Cherryland *we focus on telling stories,* not just making more content. We care about long-term, meaningful growth where your mission statement and core values are the focus, instead of just throwing a bunch of content at the wall & seeing what sticks." />
        </p>
      </section>

      <section className="cta cta--home">
        <div className="wrap">
          <h2 className="display">
            <Rich text={'Got a story worth\n*building a world around?*'} />
          </h2>
          <Link href="/contact" className="link-underline link-underline--light">
            Start a project →
          </Link>
        </div>
      </section>
    </>
  );
}
