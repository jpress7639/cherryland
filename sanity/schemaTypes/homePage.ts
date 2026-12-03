import { defineArrayMember, defineField, defineType } from 'sanity';

/** Singleton: the home page header (text on the left, fading slider on the right). */
export const homePage = defineType({
  name: 'homePage',
  title: 'Home page',
  type: 'document',
  fields: [
    defineField({ name: 'eyebrow', type: 'string', initialValue: 'Creative Agency' }),
    defineField({
      name: 'headline',
      type: 'text',
      rows: 2,
      description: 'New line = line break. Wrap words in *asterisks* for the italic cherry accent.',
      initialValue: 'Welcome to\n*Cherryland.*',
      validation: (r) => r.required(),
    }),
    defineField({ name: 'intro', type: 'text', rows: 4, validation: (r) => r.required() }),
    defineField({
      name: 'topics',
      title: 'Topic links',
      type: 'array',
      description:
        'The short row of links under the intro (Music, Brands, Politics). Each one opens a Page you create under Pages. Leave empty to use the defaults: /music, /brands, /politics.',
      validation: (r) => r.max(4),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'topic',
          fields: [
            defineField({ name: 'label', type: 'string', validation: (r) => r.required() }),
            defineField({ name: 'page', type: 'reference', to: [{ type: 'page' }], validation: (r) => r.required() }),
          ],
          preview: {
            select: { title: 'label', subtitle: 'page.slug.current' },
            prepare: ({ title, subtitle }) => ({ title, subtitle: subtitle ? `/${subtitle}` : 'Choose a page' }),
          },
        }),
      ],
    }),
    defineField({
      name: 'selectedProjects',
      title: 'Selected projects strip',
      type: 'array',
      description:
        'The row of names with cherries between them under the header. Each name can link to a case study. Leave empty to use the defaults (no links).',
      validation: (r) => r.max(8),
      of: [
        defineArrayMember({
          type: 'object',
          name: 'selectedProject',
          fields: [
            defineField({ name: 'name', type: 'string', validation: (r) => r.required() }),
            defineField({
              name: 'caseStudy',
              title: 'Links to case study (optional)',
              type: 'reference',
              to: [{ type: 'caseStudy' }],
            }),
          ],
          preview: {
            select: { title: 'name', subtitle: 'caseStudy.title' },
            prepare: ({ title, subtitle }) => ({ title, subtitle: subtitle ? `→ ${subtitle}` : 'No link' }),
          },
        }),
      ],
    }),
    defineField({
      name: 'slides',
      title: 'Header slider',
      type: 'array',
      description:
        'Pick photos and videos from the media hub. They fade from one to the next on the right side of the header. Videos play muted. One item shows a still, none shows the colour fallback.',
      validation: (r) => r.max(8),
      of: [defineArrayMember({ type: 'reference', to: [{ type: 'mediaItem' }] })],
    }),
  ],
  preview: { prepare: () => ({ title: 'Home page' }) },
});