import { defineField, defineType } from 'sanity';

/**
 * The media hub: every photo and video lives here once, and other documents
 * (home page slider, one-off pages) point at it. Upload here, then pick it elsewhere.
 */
export const mediaItem = defineType({
  name: 'mediaItem',
  title: 'Media',
  type: 'document',
  fields: [
    defineField({ name: 'title', type: 'string', description: 'Only for you: how you will find this in the hub.', validation: (r) => r.required() }),
    defineField({
      name: 'kind',
      title: 'Type',
      type: 'string',
      initialValue: 'photo',
      options: { list: [{ title: 'Photo', value: 'photo' }, { title: 'Video', value: 'video' }], layout: 'radio', direction: 'horizontal' },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'image',
      title: 'Photo',
      type: 'image',
      options: { hotspot: true },
      hidden: ({ document }) => document?.kind !== 'photo',
      validation: (r) =>
        r.custom((value, ctx) => (ctx.document?.kind === 'photo' && !value?.asset ? 'Upload a photo.' : true)),
    }),
    defineField({
      name: 'videoFile',
      title: 'Video file',
      type: 'file',
      options: { accept: 'video/mp4,video/webm,video/quicktime' },
      description: 'MP4 works everywhere. Keep clips short and under ~50 MB for fast loading.',
      hidden: ({ document }) => document?.kind !== 'video',
      validation: (r) =>
        r.custom((value, ctx) => (ctx.document?.kind === 'video' && !value?.asset ? 'Upload a video.' : true)),
    }),
    defineField({
      name: 'poster',
      title: 'Video cover image',
      type: 'image',
      options: { hotspot: true },
      description: 'Shown while the video loads and wherever a still is needed.',
      hidden: ({ document }) => document?.kind !== 'video',
    }),
    defineField({ name: 'alt', type: 'string', description: 'Describe it for screen readers. Leave empty if purely decorative.' }),
    defineField({ name: 'caption', type: 'string' }),
    defineField({
      name: 'link',
      title: 'Link (optional)',
      type: 'string',
      description: 'If set, this item becomes a link wherever it appears in a Gallery. A page on this site (like /work/white-claw) or a full address (https://…).',
      validation: (r) =>
        r.custom((v) => (!v || /^(https?:\/\/|\/|mailto:|tel:)/i.test(v) ? true : 'Start with /, https://, mailto: or tel:')),
    }),
    defineField({ name: 'tags', type: 'array', of: [{ type: 'string' }], options: { layout: 'tags' }, description: 'For example: Eva Rose, shoot, behind the scenes' }),
  ],
  orderings: [
    { title: 'Newest first', name: 'newest', by: [{ field: '_createdAt', direction: 'desc' }] },
    { title: 'Title A to Z', name: 'title', by: [{ field: 'title', direction: 'asc' }] },
  ],
  preview: {
    select: { title: 'title', kind: 'kind', photo: 'image', poster: 'poster' },
    prepare: ({ title, kind, photo, poster }) => ({
      title,
      subtitle: kind === 'video' ? 'Video' : 'Photo',
      media: kind === 'video' ? poster : photo,
    }),
  },
});
