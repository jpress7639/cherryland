import type { CASE_STUDY_QUERY_RESULT } from '../../sanity.types';
import type { PortableTextBlock } from '@portabletext/types';

export type Service = {
  slug: string;
  name: string;
  /** "01", "02"... derived from the service's sort order */
  number: string;
  /** Accent color for this service: map tile, popup, and page details */
  accent: string;
  /** One-liner used in the road map popup */
  blurb: string;
  /** Use \n for line breaks and *text* for the italic cherry emphasis */
  headline: string;
  lede: string;
  ledeRich?: NonNullable<NonNullable<CASE_STUDY_QUERY_RESULT>['story']>;
  featureImage?: { url: string; alt?: string };
  overviewHeadline?: string;
  overviewBody?: string;
  includes: { title: string; body?: string; bodyRich?: RichBody }[];
  samplesHeadline?: string;
  samplesSub?: string;
  samples: { title: string; label: string; link?: string; hoverText?: string; image?: string }[]; 
  steps: { title: string; body: string }[];
  ctaHeadline: string;
  sections?: PageSection[];
};

/** A stop on the road map. Coordinates are in the 1440 x 420 SVG viewBox. */
export type MapStop = {
  id: string;
  label: string;
  tag: string;
  blurb: string;
  href: string;
  accent: string;
  x: number;
  y: number;
  labelSide: 'top' | 'bottom';
};

export type GalleryImage = {
  url: string;
  alt: string;
  caption?: string;
  size: 'half' | 'third' | 'full';
};

export type CaseStudy = {
  title: string;
  slug: string;
  /** Optional display headline. "\n" = line break, *text* = italic emphasis. Falls back to title. */
  eyebrow?: string;
  headline?: string;
  tagline?: string;
  /** Search/link-preview description; falls back to the tagline */
  description?: string;
  client?: string;
  year?: string;
  location?: string;
  services?: string[];
  videoUrl?: string;
  poster?: string;
  duration?: string;
  story?: NonNullable<NonNullable<CASE_STUDY_QUERY_RESULT>['story']>;
  sections?: PageSection[];
  gallery?: GalleryImage[];
  credits?: { group: 'team' | 'details'; label: string; value: string }[];
  next?: { title: string; slug: string; tagline?: string } | null;
};

export type CaseStudyCard = Pick<CaseStudy, 'title' | 'slug' | 'tagline' | 'client' | 'year' | 'poster'>;

export type AboutPage = {
  /** "\n" = line break, *text* = italic cherry emphasis */
  headline: string;
  heroImage?: { url: string; alt?: string };
  founders: { id: string; name: string; role?: string; bio: string }[];
  crewHeading: string;
  crew: { id: string; name: string; role?: string; bio?: string; photo?: string }[];
};

type RichBody = NonNullable<NonNullable<CASE_STUDY_QUERY_RESULT>['story']>;

/** One block in a custom page. Headlines use "\n" for line breaks and *text* for italic emphasis. */
export type PageSection = (
| { id: string; type: 'hero'; eyebrow?: string; headline: string; body?: RichBody; image?: { url: string; alt?: string }; video?: string } | { id: string; type: 'text'; heading?: string; body: RichBody }
  | { id: string; type: 'image'; url: string; alt: string; caption?: string; width: 'contained' | 'full' }
  | { id: string; type: 'media'; kind: 'photo' | 'video'; url: string; poster?: string; alt: string; caption?: string; width: 'contained' | 'full' }
  | { id: string; type: 'gallery'; heading?: string; perRow: 2 | 3 | 4; items: { id: string; kind: 'photo' | 'video'; url: string; poster?: string; alt: string; caption?: string; link?: string }[] }
  | { id: string; type: 'embed'; heading?: string; perRow: 1 | 2 | 3; items: { id: string; url: string; caption?: string }[] }
  | { id: string; type: 'columns'; heading?: string; items: { id: string; title: string; body?: RichBody }[] }
  | { id: string; type: 'cta'; headline: string; buttonLabel: string; buttonHref: string }
) & { anchor?: string };

export type CustomPage = {
  title: string;
  slug: string;
  description?: string;
  hideFromSearch: boolean;
  sections: PageSection[];
};

export type HeroSlide = { id: string; kind: 'photo' | 'video'; url: string; poster?: string; alt?: string };

export type HomeContent = {
  eyebrow: string;
  /** "\n" = line break, *text* = italic cherry emphasis */
  headline: string;
  intro: string;
  /** Links under the intro. Each points at a one-off page (/music, /brands, /politics by default). */
  topics: { id: string; label: string; href: string }[];
  selectedProjects?: { id: string; name: string; href?: string }[];
  slides: HeroSlide[];
};
