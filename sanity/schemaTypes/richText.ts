import { defineArrayMember, defineField } from 'sanity';

/**
 * One rich-text block config used by every text box on the site.
 * Usage:  of: [richTextBlock()]
 */
export const richTextBlock = () =>
  defineArrayMember({
    type: 'block',
    styles: [
      { title: 'Paragraph', value: 'normal' },
      { title: 'Heading 2', value: 'h2' },
      { title: 'Heading 3', value: 'h3' },
      { title: 'Heading 4', value: 'h4' },
      { title: 'Heading 5', value: 'h5' },
      { title: 'Pull quote', value: 'blockquote' },
    ],
    lists: [
      { title: 'Bullet', value: 'bullet' },
      { title: 'Numbered', value: 'number' },
    ],
    marks: {
      decorators: [
        { title: 'Bold', value: 'strong' },
        { title: 'Italic', value: 'em' },
        { title: 'Underline', value: 'underline' },
        // Alignment: select the whole paragraph/heading, then click Center or Right
        { title: 'Center', value: 'center' },
        { title: 'Right', value: 'right' },
      ],
      annotations: [
        {
          name: 'link',
          type: 'object',
          title: 'Link',
          options: { modal: { type: 'dialog' } },
          fields: [defineField({ name: 'href', title: 'URL', type: 'string' })],
        },
      ],
    },
  });