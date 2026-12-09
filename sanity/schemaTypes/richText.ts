import { createElement } from 'react';
import { defineArrayMember, defineField } from 'sanity';

// Studio-only preview so editors can see the alignment while typing
const preview = (align: 'center' | 'right') => (props: { children?: React.ReactNode }) =>
  createElement('span', { style: { display: 'block', textAlign: align } }, props.children);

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
        { title: 'Center', value: 'center', component: preview('center') },
        { title: 'Right', value: 'right', component: preview('right') },
      ],
      annotations: [
        {
          name: 'link',
          type: 'object',
          title: 'Link',
          fields: [
            defineField({
              name: 'href',
              title: 'URL',
              type: 'string',
              description: 'Full link (https://…), a page on this site (/work), mailto:… or tel:…',
              validation: (r) =>
                r.required().custom((v) =>
                  !v || /^(https?:\/\/|\/|mailto:|tel:|#)/i.test(v) ? true : 'Start with https://, /, mailto: or tel:'
                ),
            }),
            defineField({
              name: 'newTab',
              title: 'Open in a new tab',
              type: 'boolean',
              initialValue: false,
            }),
          ],
        },
      ],
    },
  });