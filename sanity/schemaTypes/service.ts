import { defineArrayMember, defineField, defineType } from 'sanity';
import { sectionMembers } from './page';
import { richTextBlock } from './richText';

const emphasisHelp = 'New line = line break. Wrap words in *asterisks* for the italic cherry accent.';

export const service = defineType({
  name: 'service',
  title: 'Service',
  type: 'document',
  fields: [
    defineField({ name: 'name', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'slug',
      type: 'slug',
      options: { source: 'name', maxLength: 48 },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'order',
      type: 'number',
      description: 'Sort order in the footer and "Pairs well with" lists (lowest first). Also sets the 01, 02... numbering.',
      validation: (r) => r.required().integer().min(1),
    }),
    defineField({
      name: 'accent',
      title: 'Accent color',
      type: 'string',
      description: 'Hex color used for this service on the road map and its page, e.g. #f2bbc5.',
      validation: (r) => r.required().regex(/^#[0-9a-fA-F]{6}$/, { name: 'hex color' }),
    }),
    defineField({
      name: 'blurb',
      type: 'text',
      rows: 2,
      description: 'One or two sentences shown in the road map popup.',
      validation: (r) => r.required().max(200),
    }),
    defineField({ name: 'headline', type: 'text', rows: 2, description: emphasisHelp, validation: (r) => r.required() }),
    defineField({
      name: 'lede',
      type: 'text',
      rows: 3,
      description: 'Plain text. Used for Google results and link previews. It also shows on the page unless "Intro (rich text)" below is filled in.',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'ledeRich',
      title: 'Intro (rich text)',
      type: 'array',
      of: [richTextBlock()],
      description: 'Optional. When filled, it replaces the plain intro on the service page.',
    }),
    defineField({
      name: 'featureImage',
      type: 'image',
      options: { hotspot: true },
      fields: [defineField({ name: 'alt', type: 'string' })],
    }),
    defineField({
      name: 'overviewHeadline',
      type: 'string',
      description: 'Optional. Heading for the section under the hero image. Wrap words in *asterisks* for the italic accent. Leave empty to hide the overview.',
    }),
    defineField({
      name: 'overviewBody',
      type: 'text',
      rows: 4,
      description: 'Optional. The paragraph under the overview heading.',
    }),
    defineField({
      name: 'includes',
      title: 'What is included',
      type: 'array',
      validation: (r) => r.max(6),
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
            defineField({
              name: 'bodyRich',
              title: 'Body',
              type: 'array',
              of: [richTextBlock()],
            }),
            defineField({
              name: 'body',
              title: 'Body (old plain text)',
              type: 'text',
              rows: 2,
              hidden: ({ parent }) => !!parent?.bodyRich?.length,
              validation: (r) =>
                r.custom((value, ctx) =>
                  value || (ctx.parent as { bodyRich?: unknown[] })?.bodyRich?.length ? true : 'Add a body',
                ),
            }),
          ],
          preview: { select: { title: 'title', subtitle: 'body' } },
        }),
      ],
    }),
    defineField({ name: 'samplesHeadline', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'samplesSub', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'samples',
      title: 'Sample work',
      type: 'array',
      validation: (r) => r.required().max(6),
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
            defineField({ name: 'label', type: 'string', validation: (r) => r.required() }),
            defineField({ name: 'image', type: 'image', options: { hotspot: true } }),
            defineField({
              name: 'hoverText',
              title: 'Hover description',
              type: 'text',
              rows: 3,
              description: 'Optional. Short summary shown over the tile when someone hovers it (or taps it on a phone). Leave empty for no hover text.',
              validation: (r) => r.max(160).warning('Keep it short, around 160 characters, so it fits on the tile.'),
            }),
            defineField({                                                                 // new
              name: 'link',
              title: 'Link (optional)',
              type: 'string',
              description: 'Makes the whole tile clickable. A page on this site like /work/eva-rose, or a full https:// link. Leave empty for no link.',
              validation: (r) =>
                r.custom((value) =>
                  !value || /^\/[^\s]*$/.test(value) || /^https:\/\/\S+$/.test(value)
                    ? true
                    : 'Start with / for a page on this site, or https:// for an outside link.',
                ),
            }),
          ],
          preview: { select: { title: 'title', subtitle: 'label', media: 'image' } },
        }),
      ],
    }),
    defineField({
      name: 'steps',
      title: 'How it runs',
      type: 'array',
      validation: (r) => r.max(6),
      of: [
        defineArrayMember({
          type: 'object',
          fields: [
            defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
            defineField({ name: 'body', type: 'text', rows: 2, validation: (r) => r.required() }),
          ],
          preview: { select: { title: 'title', subtitle: 'body' } },
        }),
      ],
    }),
    defineField({
      name: 'sections',
      title: 'Extra content blocks',
      type: 'array',
      description: 'Optional. The same blocks as Pages. They appear after "How it runs" and before "Pairs well with".',
      of: sectionMembers.filter((m) => (m as { name?: string }).name !== 'heroSection'),
    }),
    defineField({ name: 'ctaHeadline', title: 'Closing headline', type: 'text', rows: 2, description: emphasisHelp, validation: (r) => r.required() }),
  ],
  orderings: [{ title: 'Order', name: 'order', by: [{ field: 'order', direction: 'asc' }] }],
  preview: { select: { title: 'name', subtitle: 'blurb', media: 'featureImage' } },
});
