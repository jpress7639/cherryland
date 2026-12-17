import { defineField } from 'sanity';

export const videoField = (name = 'video') =>
  defineField({
    name,
    title: 'Video (optional)',
    type: 'file',
    options: { accept: 'video/mp4,video/webm,video/quicktime' },
    description:
      'Optional. If you add a video, it plays on a loop (muted) instead of the photo above, and the photo is used as its cover image. MP4 works everywhere; keep clips short and under ~20 MB.',
  });