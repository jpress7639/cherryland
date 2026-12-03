import { defineArrayMember, defineField, defineType } from 'sanity';

/** URLs that already belong to a built-in route and can't be used by a custom page. */
export const RESERVED_SLUGS = ['about', 'contact', 'services', 'work', 'studio', 'api', 'draft'];

const headlineHelp = 'Use a line break for a new line, and wrap words in *asterisks* for the italic cherry accent.';

/** Free-form pages: a title, a URL, and a stack of content blocks that can be reordered. */
export const page = defineType({
  name: 'page',
  title: 'Page',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'slug',
      title: 'URL',
      type: 'slug',
      description: 'The page address, e.g. "press" becomes /press',
      options: { source: 'title', maxLength: 60 },
      validation: (r) =>
        r.required().custom((value) => {
          const current = value?.current;
          if (!current) return true;
          return RESERVED_SLUGS.includes(current) ? `"${current}" is already used by the site. Pick another URL.` : true;
        }),
    }),
    defineField({
      name: 'seoDescription',
      title: 'Search description',
      type: 'text',
      rows: 3,
      description: 'Shown in Google results and link previews. Around 150 characters is ideal.',
      validation: (r) => r.max(200),
    }),
    defineField({
      name: 'hideFromSearch',
      title: 'Hide from search engines',
      type: 'boolean',
      initialValue: false,
      description: 'Turn on for private or one-off pages (a press kit link, a client preview). The page still works for anyone with the link.',
    }),
    defineField({
      name: 'sections',
      title: 'Page content',
      type: 'array',
      description: 'Add blocks and drag them into the order you want.',
      of: [
        defineArrayMember({
          type: 'object',
          name: 'heroSection',
          title: 'Hero (big headline)',
          fields: [
            defineField({ name: 'eyebrow', type: 'string', description: 'Small label above the headline' }),
            defineField({ name: 'headline', type: 'string', description: headlineHelp, validation: (r) => r.required() }),
            defineField({ name: 'body', type: 'text', rows: 4 }),
            defineField({
              name: 'image',
              type: 'image',
              options: { hotspot: true },
              description: 'Optional wide photo under the headline.',
              fields: [defineField({ name: 'alt', type: 'string' })],
            }),
          ],
          preview: { select: { title: 'headline', media: 'image' }, prepare: ({ title, media }) => ({ title: String(title ?? '').replace(/\*/g, ''), subtitle: 'Hero', media }) },
        }),
        defineArrayMember({
          type: 'object',
          name: 'textSection',
          title: 'Text',
          fields: [
            defineField({ name: 'heading', type: 'string', description: headlineHelp }),
            defineField({
              name: 'body',
              type: 'array',
              validation: (r) => r.required(),
              of: [
                defineArrayMember({
                  type: 'block',
                  styles: [
                    { title: 'Paragraph', value: 'normal' },
                    { title: 'Pull quote', value: 'blockquote' },
                  ],
                  lists: [],
                  marks: { decorators: [{ title: 'Italic', value: 'em' }], annotations: [] },
                }),
              ],
            }),
          ],
          preview: { select: { title: 'heading' }, prepare: ({ title }) => ({ title: String(title ?? 'Text block').replace(/\*/g, ''), subtitle: 'Text' }) },
        }),
        defineArrayMember({
          type: 'object',
          name: 'imageSection',
          title: 'Image',
          fields: [
            defineField({ name: 'image', type: 'image', options: { hotspot: true }, validation: (r) => r.required() }),
            defineField({ name: 'alt', type: 'string', description: 'Describe the image for screen readers.', validation: (r) => r.required() }),
            defineField({ name: 'caption', type: 'string' }),
            defineField({
              name: 'width',
              type: 'string',
              initialValue: 'contained',
              options: { list: [{ title: 'Contained', value: 'contained' }, { title: 'Full width', value: 'full' }], layout: 'radio' },
            }),
          ],
          preview: { select: { title: 'caption', subtitle: 'alt', media: 'image' }, prepare: ({ title, subtitle, media }) => ({ title: title || subtitle || 'Image', subtitle: 'Image', media }) },
        }),
        defineArrayMember({
          type: 'object',
          name: 'mediaSection',
          title: 'Photo or video (from media hub)',
          fields: [
            defineField({ name: 'media', type: 'reference', to: [{ type: 'mediaItem' }], validation: (r) => r.required() }),
            defineField({ name: 'caption', type: 'string', description: 'Overrides the caption saved in the hub.' }),
            defineField({
              name: 'width',
              type: 'string',
              initialValue: 'contained',
              options: { list: [{ title: 'Contained', value: 'contained' }, { title: 'Full width', value: 'full' }], layout: 'radio' },
            }),
          ],
          preview: { select: { title: 'media.title', subtitle: 'media.kind', photo: 'media.image', poster: 'media.poster' }, prepare: ({ title, subtitle, photo, poster }) => ({ title: title ?? 'Media', subtitle: subtitle === 'video' ? 'Video' : 'Photo', media: photo ?? poster }) },
        }),
        defineArrayMember({
          type: 'object',
          name: 'gallerySection',
          title: 'Media gallery (several items from media hub)',
          fields: [
            defineField({ name: 'heading', type: 'string', description: headlineHelp }),
            defineField({
              name: 'gallery',
              title: 'Items',
              type: 'array',
              description: 'Pick photos and videos from the media hub. Drag to reorder.',
              validation: (r) => r.required().min(1).max(24),
              of: [defineArrayMember({ type: 'reference', to: [{ type: 'mediaItem' }] })],
            }),
            defineField({
              name: 'perRow',
              title: 'Items per row',
              type: 'number',
              initialValue: 3,
              options: { list: [2, 3, 4], layout: 'radio', direction: 'horizontal' },
            }),
          ],
          preview: {
            select: { title: 'heading', count: 'gallery' },
            prepare: ({ title, count }) => ({
              title: String(title ?? 'Media gallery').replace(/\*/g, ''),
              subtitle: `Gallery, ${Array.isArray(count) ? count.length : 0} items`,
            }),
          },
        }),
        defineArrayMember({
          type: 'object',
          name: 'embedSection',
          title: 'Embeds: videos and social posts (grid)',
          fields: [
            defineField({ name: 'heading', type: 'string', description: headlineHelp }),
            defineField({
              name: 'links',
              type: 'array',
              description: 'Paste links to YouTube, Vimeo, Instagram or X posts. Drag to reorder.',
              validation: (r) => r.required().min(1).max(12),
              of: [
                defineArrayMember({
                  type: 'object',
                  name: 'embedLink',
                  fields: [
                    defineField({ name: 'url', title: 'Link', type: 'url', validation: (r) => r.required().uri({ scheme: ['https'] }) }),
                    defineField({ name: 'caption', type: 'string' }),
                  ],
                  preview: { select: { title: 'caption', subtitle: 'url' }, prepare: ({ title, subtitle }) => ({ title: title || subtitle, subtitle: 'Embed' }) },
                }),
              ],
            }),
            defineField({
              name: 'perRow',
              title: 'Items per row',
              type: 'number',
              initialValue: 3,
              options: { list: [1, 2, 3], layout: 'radio', direction: 'horizontal' },
            }),
          ],
          preview: {
            select: { title: 'heading', links: 'links' },
            prepare: ({ title, links }) => ({
              title: String(title ?? 'Embeds').replace(/\*/g, ''),
              subtitle: `Embeds, ${Array.isArray(links) ? links.length : 0} items`,
            }),
          },
        }),
        defineArrayMember({
          type: 'object',
          name: 'columnsSection',
          title: 'Columns (2 to 4 items)',
          fields: [
            defineField({ name: 'heading', type: 'string', description: headlineHelp }),
            defineField({
              name: 'items',
              type: 'array',
              validation: (r) => r.required().min(2).max(4),
              of: [
                defineArrayMember({
                  type: 'object',
                  name: 'column',
                  fields: [
                    defineField({ name: 'title', type: 'string', validation: (r) => r.required() }),
                    defineField({ name: 'body', type: 'text', rows: 4, validation: (r) => r.required() }),
                  ],
                  preview: { select: { title: 'title', subtitle: 'body' } },
                }),
              ],
            }),
          ],
          preview: { select: { title: 'heading' }, prepare: ({ title }) => ({ title: String(title ?? 'Columns').replace(/\*/g, ''), subtitle: 'Columns' }) },
        }),
        defineArrayMember({
          type: 'object',
          name: 'ctaSection',
          title: 'Call to action (dark banner)',
          fields: [
            defineField({ name: 'headline', type: 'string', description: headlineHelp, validation: (r) => r.required() }),
            defineField({ name: 'buttonLabel', type: 'string', initialValue: 'Start a project' }),
            defineField({ name: 'buttonHref', type: 'string', initialValue: '/contact', description: 'A page on this site like /contact, or a full https:// link.' }),
          ],
          preview: { select: { title: 'headline' }, prepare: ({ title }) => ({ title: String(title ?? '').replace(/\*/g, ''), subtitle: 'Call to action' }) },
        }),
      ],
    }),
  ],
  preview: { select: { title: 'title', slug: 'slug.current' }, prepare: ({ title, slug }) => ({ title, subtitle: slug ? `/${slug}` : 'No URL yet' }) },
});
