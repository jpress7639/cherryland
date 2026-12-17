import { defineQuery } from 'groq';

// Queries are kept as static strings so `npm run typegen` can generate result types for them.

export const SERVICES_QUERY = defineQuery(`
  *[_type == "service"] | order(order asc) {
    "slug": slug.current,
    order,
    name,
    accent,
    blurb,
    headline,
    lede,
    ledeRich,
    "featureImage": featureImage{ "url": asset->url, alt },
    overviewHeadline,
    overviewBody,
    includes[]{ title, body, bodyRich },
    samplesHeadline,
    samplesSub,
    samples[]{ title, label, link, hoverText, "image": image.asset->url },
    steps[]{ title, body },
    sections[]{
      _key,
      anchor,
      _type,
      eyebrow,
      headline,
      body,
      heading,
      "image": image{ "url": asset->url, alt },
      "src": image.asset->url,
      alt,
      caption,
      width,
      "media": media->{
        kind,
        alt,
        caption,
        "image": image.asset->url,
        "video": videoFile.asset->url,
        "poster": poster.asset->url
      },
      perRow,
      "gallery": gallery[]->{
        _id,
        kind,
        alt,
        caption,
        "image": image.asset->url,
        "video": videoFile.asset->url,
        "poster": poster.asset->url
      },
      links[]{ _key, url, caption },
      items[]{ _key, title, body },
      buttonLabel,
      buttonHref
    },
    ctaHeadline
  }
`);

export const HOME_QUERY = defineQuery(`
  *[_type == "homePage"][0]{
    eyebrow,
    headline,
    intro,
    topics[]{ _key, label, "slug": page->slug.current },
    selectedProjects[]{ _key, name, "slug": caseStudy->slug.current },
    slides[]->{
      _id,
      kind,
      alt,
      "image": image.asset->url,
      "video": videoFile.asset->url,
      "poster": poster.asset->url
    }
  }
`);

export const ROAD_MAP_QUERY = defineQuery(`
  *[_type == "roadMap"][0].stops[]{
    _key,
    x,
    y,
    labelSide,
    "label": coalesce(label, service->name),
    "blurb": coalesce(blurb, service->blurb),
    "accent": coalesce(accent, service->accent),
    "href": select(defined(service) => "/services/" + service->slug.current, href)
  }
`);

export const ABOUT_QUERY = defineQuery(`
  *[_type == "aboutPage"][0]{
    headline,
    "heroImage": heroImage{ "url": asset->url, alt },
    founders[]{ _key, name, role, bio },
    crewHeading,
    crew[]{ _key, name, role, bio, "photo": photo.asset->url }
  }
`);

export const CASE_STUDY_QUERY = defineQuery(`
  *[_type == "caseStudy" && slug.current == $slug][0]{
    title,
    "slug": slug.current,
    eyebrow,
    headline,
    tagline,
    client,
    year,
    location,
    services,
    "videoUrl": coalesce(videoFile.asset->url, videoUrl),
    "poster": poster.asset->url,
    duration,
    seoDescription,
    story,
    sections[]{
      anchor,
      _key,
      _type,
      eyebrow,
      headline,
      body,
      heading,
      "image": image{ "url": asset->url, alt },
      "src": image.asset->url,
      "video": video.asset->url,
      alt,
      caption,
      width,
      perRow,
      "media": media->{
        kind,
        alt,
        caption,
        "image": image.asset->url,
        "video": videoFile.asset->url,
        "poster": poster.asset->url
      },
      "gallery": gallery[]->{
        _id,
        kind,
        alt,
        caption,
        link,
        "image": image.asset->url,
        "video": videoFile.asset->url,
       "poster": poster.asset->url
      },
      links[]{ _key, url, caption },
      items[]{ _key, title, body },
      buttonLabel,
      buttonHref
    },
    gallery[]{ "url": asset->url, alt, caption, "size": coalesce(size, "half") },
    credits[]{ group, label, value },
    "next": nextProject->{ title, "slug": slug.current, tagline }
  }
`);

export const CASE_STUDIES_QUERY = defineQuery(`
  *[_type == "caseStudy"] | order(coalesce(featured, false) desc, year desc) {
    title,
    "slug": slug.current,
    tagline,
    client,
    year,
    "poster": poster.asset->url
  }
`);

export const PAGE_QUERY = defineQuery(`
  *[_type == "page" && slug.current == $slug][0]{
    title,
    "slug": slug.current,
    seoDescription,
    hideFromSearch,
    sections[]{
      anchor,
      _key,
      _type,
      eyebrow,
      headline,
      body,
      heading,
      "image": image{ "url": asset->url, alt },
      "src": image.asset->url,
      "video": video.asset->url,
      alt,
      caption,
      width,
      "media": media->{
        kind,
        alt,
        caption,
        "image": image.asset->url,
        "video": videoFile.asset->url,
        "poster": poster.asset->url
      },
      perRow,
      "gallery": gallery[]->{
        _id,
        kind,
        alt,
        caption,
        link,
        "image": image.asset->url,
        "video": videoFile.asset->url,
        "poster": poster.asset->url
      },
      links[]{ _key, url, caption },
      items[]{ _key, title, body },
      buttonLabel,
      buttonHref
    }
  }
`);
