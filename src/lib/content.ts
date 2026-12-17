import { cache } from 'react';
import type { CASE_STUDY_QUERY_RESULT, PAGE_QUERY_RESULT } from '../../sanity.types';
import { fallbackAbout, fallbackHome, fallbackServices, fallbackStops } from './fallback';
import {
  ABOUT_QUERY,
  CASE_STUDIES_QUERY,
  CASE_STUDY_QUERY,
  HOME_QUERY,
  PAGE_QUERY,
  ROAD_MAP_QUERY,
  SERVICES_QUERY,
} from './queries';
import { fetchOptions, getClient } from './sanity';
import { sampleCaseStudy } from './sampleCaseStudy';
import type {
  AboutPage,
  CaseStudy,
  CaseStudyCard,
  CustomPage,
  HeroSlide,
  HomeContent,
  MapStop,
  PageSection,
  Service,
} from './types';

/**
 * Content access layer. Every page reads through here.
 * - With a Sanity project configured: GROQ queries (result types come from `sanity.types.ts`).
 * - Without one: the fallback content in `fallback.ts`, so the site runs out of the box.
 * Cache tags ('service', 'roadMap', 'caseStudy', 'caseStudy:<slug>') are what the webhook revalidates.
 */

const pad = (n: number) => String(n).padStart(2, '0');
const orUndefined = <T>(value: T | null | undefined) => value ?? undefined;

const withNumbers = (list: Omit<Service, 'number'>[]): Service[] =>
  list.map((s, i) => ({ ...s, number: pad(i + 1) }));

// ---------- page blocks (shared by custom pages and services) ----------

type SectionRow = NonNullable<NonNullable<PAGE_QUERY_RESULT>['sections']>[number];

function mapSections(rows: SectionRow[] | null | undefined): PageSection[] {
  const built = (rows ?? []).flatMap((s): PageSection[] => {
    switch (s._type) {
      case 'heroSection':
        return [
          {
            id: s._key,
            type: 'hero',
            eyebrow: orUndefined(s.eyebrow),
            headline: s.headline,
            body: orUndefined(s.body),
            image: s.image?.url ? { url: s.image.url, alt: orUndefined(s.image.alt) } : undefined,
            video: orUndefined(s.video),
          },
        ];
      case 'textSection':
        return [{ id: s._key, type: 'text', heading: orUndefined(s.heading), body: s.body }];
      case 'imageSection':
        return s.src
          ? [{ id: s._key, type: 'image', url: s.src, alt: s.alt, caption: orUndefined(s.caption), width: s.width ?? 'contained' }]
          : [];
      case 'mediaSection': {
        const m = s.media;
        const url = m?.kind === 'video' ? m.video : m?.image;
        if (!m || !url) return [];
        return [
          {
            id: s._key,
            type: 'media',
            kind: m.kind === 'video' ? 'video' : 'photo',
            url,
            poster: orUndefined(m.poster),
            alt: m.alt ?? '',
            caption: orUndefined(s.caption ?? m.caption),
            width: s.width ?? 'contained',
          },
        ];
      }
      case 'gallerySection': {
        const items = (s.gallery ?? []).flatMap((m) => {
          if (!m) return []; // deleted or unpublished item
          const url = m.kind === 'video' ? m.video : m.image;
          if (!url) return [];
          return [
            {
              id: m._id,
              kind: (m.kind === 'video' ? 'video' : 'photo') as 'photo' | 'video',
              url,
              poster: orUndefined(m.poster),
              alt: m.alt ?? '',
              caption: orUndefined(m.caption),
              link: orUndefined(m.link),
            },
          ];
        });
        return items.length
          ? [{ id: s._key, type: 'gallery', heading: orUndefined(s.heading), perRow: (s.perRow ?? 3) as 2 | 3 | 4, items }]
          : [];
      }
      case 'embedSection': {
        const items = (s.links ?? []).flatMap((l) =>
          l.url ? [{ id: l._key, url: l.url, caption: orUndefined(l.caption) }] : [],
        );
        return items.length
          ? [{ id: s._key, type: 'embed', heading: orUndefined(s.heading), perRow: (s.perRow ?? 3) as 1 | 2 | 3, items }]
          : [];
      }
      case 'columnsSection':
        return [
          {
            id: s._key,
            type: 'columns',
            heading: orUndefined(s.heading),
            items: s.items.map((i) => ({ id: i._key, title: i.title, body: i.body })),
          },
        ];
      case 'ctaSection':
        return [
          {
            id: s._key,
            type: 'cta',
            headline: s.headline,
            buttonLabel: s.buttonLabel ?? 'Start a project',
            buttonHref: s.buttonHref ?? '/contact',
          },
        ];
      default:
        return [];
    }
  });
  const anchors = new Map((rows ?? []).map((s) => [s._key, s.anchor] as const));
  return built.map((sec) => ({ ...sec, anchor: orUndefined(anchors.get(sec.id)) }));
}

// ---------- services ----------

export const getServices = cache(async (preview = false): Promise<Service[]> => {
  const client = getClient(preview);
  if (!client) return withNumbers(fallbackServices);

  const rows = await client.fetch(SERVICES_QUERY, {}, fetchOptions(['service', 'mediaItem'], preview));
  return rows.map((row, i) => ({
    slug: row.slug,
    number: pad(i + 1),
    name: row.name,
    accent: row.accent,
    blurb: row.blurb,
    headline: row.headline,
    lede: row.lede,
    ledeRich: orUndefined(row.ledeRich),
    featureImage: row.featureImage?.url
      ? { url: row.featureImage.url, alt: orUndefined(row.featureImage.alt) }
      : undefined,
    overviewHeadline: orUndefined(row.overviewHeadline),
    overviewBody: orUndefined(row.overviewBody),
    includes: (row.includes ?? []).map((i) => ({
      title: i.title ?? '',
      body: orUndefined(i.body),
      bodyRich: orUndefined(i.bodyRich),
    })),
    samplesHeadline: orUndefined(row.samplesHeadline),
    samplesSub: orUndefined(row.samplesSub),
    samples: (row.samples ?? []).map((s) => ({
      title: s.title ?? '',
      label: s.label ?? '',
      link: orUndefined(s.link),
      hoverText: orUndefined(s.hoverText),
      image: orUndefined(s.image),
    })),
    steps: row.steps ?? [],
    sections: mapSections(row.sections as SectionRow[] | null),
    ctaHeadline: row.ctaHeadline,
  }));
});

export async function getService(slug: string, preview = false): Promise<Service | null> {
  const all = await getServices(preview);
  return all.find((s) => s.slug === slug) ?? null;
}

// ---------- road map ----------

export const getRoadMap = cache(async (preview = false): Promise<MapStop[]> => {
  const client = getClient(preview);

  if (!client) {
    const services = withNumbers(fallbackServices);
    return fallbackStops.map((stop, i) => {
      const service = stop.service ? services.find((s) => s.slug === stop.service) : undefined;
      const label = service?.name ?? stop.label ?? '';
      return {
        id: stop.service ?? `stop-${i}`,
        label,
        tag: `${pad(i + 1)} — ${label}`,
        blurb: service?.blurb ?? stop.blurb ?? '',
        href: service ? `/services/${service.slug}` : (stop.href ?? '/'),
        accent: service?.accent ?? stop.accent ?? '#a31e34',
        x: stop.x,
        y: stop.y,
        labelSide: stop.labelSide,
      };
    });
  }

  const rows = (await client.fetch(ROAD_MAP_QUERY, {}, fetchOptions(['roadMap', 'service'], preview))) ?? [];
  // Drop stops that couldn't be resolved (for example a linked service that was unpublished)
  return rows.flatMap((row, i): MapStop[] =>
    row.label && row.href && row.accent
      ? [
        {
          id: row._key,
          label: row.label,
          tag: `${pad(i + 1)} — ${row.label}`,
          blurb: row.blurb ?? '',
          href: row.href,
          accent: row.accent,
          x: row.x,
          y: row.y,
          labelSide: row.labelSide,
        },
      ]
      : [],
  );
});

// ---------- home ----------

export async function getHome(preview = false): Promise<HomeContent> {
  const client = getClient(preview);
  if (!client) return fallbackHome;

  const row = await client.fetch(HOME_QUERY, {}, fetchOptions(['homePage', 'mediaItem', 'caseStudy'], preview));
  if (!row) return fallbackHome;

  const slides = (row.slides ?? []).flatMap((m): HeroSlide[] => {
    if (!m) return []; // a referenced media item that was deleted or unpublished
    if (m.kind === 'video') {
      return m.video ? [{ id: m._id, kind: 'video', url: m.video, poster: orUndefined(m.poster), alt: orUndefined(m.alt) }] : [];
    }
    return m.image ? [{ id: m._id, kind: 'photo', url: m.image, alt: orUndefined(m.alt) }] : [];
  });

  return {
    eyebrow: row.eyebrow ?? fallbackHome.eyebrow,
    headline: row.headline,
    intro: row.intro ?? fallbackHome.intro,
    // Topics whose page was deleted or unpublished are dropped; with none left, the defaults apply
    topics: (() => {
      const topics = (row.topics ?? []).flatMap((t) => (t.slug ? [{ id: t._key, label: t.label, href: `/${t.slug}` }] : []));
      return topics.length ? topics : fallbackHome.topics;
    })(),
    selectedProjects: (row.selectedProjects ?? []).map((p) => ({
      id: p._key,
      name: p.name,
      href: p.slug ? `/work/${p.slug}` : undefined,
    })),
    slides,
  };
}

// ---------- about ----------

export async function getAboutPage(preview = false): Promise<AboutPage> {
  const client = getClient(preview);
  if (!client) return fallbackAbout;

  const row = await client.fetch(ABOUT_QUERY, {}, fetchOptions(['aboutPage'], preview));
  if (!row) return fallbackAbout;
  return {
    headline: row.headline,
    heroImage: row.heroImage?.url ? { url: row.heroImage.url, alt: orUndefined(row.heroImage.alt) } : undefined,
    founders: row.founders.map((f) => ({ id: f._key, name: f.name, role: orUndefined(f.role), bio: f.bio })),
    crewHeading: row.crewHeading ?? fallbackAbout.crewHeading,
    crew: (row.crew ?? []).map((c) => ({
      id: c._key,
      name: c.name,
      role: orUndefined(c.role),
      bio: orUndefined(c.bio),
      photo: orUndefined(c.photo),
    })),
  };
}

// ---------- case studies ----------

type CaseStudyRow = NonNullable<CASE_STUDY_QUERY_RESULT>;

const toCaseStudy = (row: CaseStudyRow): CaseStudy => ({
  title: row.title,
  slug: row.slug,
  eyebrow: orUndefined(row.eyebrow),
  headline: orUndefined(row.headline),
  tagline: orUndefined(row.tagline),
  description: orUndefined(row.seoDescription),
  client: orUndefined(row.client),
  year: orUndefined(row.year),
  location: orUndefined(row.location),
  services: orUndefined(row.services),
  videoUrl: orUndefined(row.videoUrl),
  poster: orUndefined(row.poster),
  duration: orUndefined(row.duration),
  story: orUndefined(row.story),
  sections: mapSections(row.sections as SectionRow[] | null),
  gallery: row.gallery?.flatMap((g) =>
    g.url ? [{ url: g.url, alt: g.alt, caption: orUndefined(g.caption), size: g.size }] : [],
  ),
  credits: row.credits?.flatMap((c) => (c.group ? [{ group: c.group, label: c.label, value: c.value }] : [])),
  next: row.next ? { title: row.next.title, slug: row.next.slug, tagline: orUndefined(row.next.tagline) } : null,
});

export async function getCaseStudy(slug: string, preview = false): Promise<CaseStudy | null> {
  const client = getClient(preview);
  if (!client) return slug === sampleCaseStudy.slug ? sampleCaseStudy : null;

  const row = await client.fetch(CASE_STUDY_QUERY, { slug }, fetchOptions(['caseStudy', `caseStudy:${slug}`, 'mediaItem'], preview));
  return row ? toCaseStudy(row) : null;
}

export async function getCaseStudies(preview = false): Promise<CaseStudyCard[]> {
  const client = getClient(preview);
  if (!client) return [sampleCaseStudy];

  const rows = await client.fetch(CASE_STUDIES_QUERY, {}, fetchOptions(['caseStudy'], preview));
  return rows.map((r) => ({
    title: r.title,
    slug: r.slug,
    tagline: orUndefined(r.tagline),
    client: orUndefined(r.client),
    year: orUndefined(r.year),
    poster: orUndefined(r.poster),
  }));
}

// ---------- custom pages (created in the Studio) ----------

export async function getPage(slug: string, preview = false): Promise<CustomPage | null> {
  const client = getClient(preview);
  if (!client) return null;

  const row = await client.fetch(PAGE_QUERY, { slug }, fetchOptions(['page', `page:${slug}`, 'mediaItem'], preview));
  if (!row) return null;

  return {
    title: row.title,
    slug: row.slug,
    description: orUndefined(row.seoDescription),
    hideFromSearch: row.hideFromSearch ?? false,
    sections: mapSections(row.sections),
  };
}