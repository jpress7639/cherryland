import Link from 'next/link';
import type { PortableTextComponentProps, PortableTextComponents } from '@portabletext/react';
import type { PortableTextBlock } from '@portabletext/types';

/** A block is aligned when every piece of its text carries the Center or Right mark. */
const alignClass = (value: PortableTextBlock): string | undefined => {
  const kids = (value.children ?? []) as { marks?: string[] }[];
  if (kids.length === 0) return undefined;
  if (kids.every((c) => c.marks?.includes('center'))) return 'align-center';
  if (kids.every((c) => c.marks?.includes('right'))) return 'align-right';
  return undefined;
};

const mk =
  (Tag: 'p' | 'h2' | 'h3' | 'h4' | 'h5', extra = '') =>
  ({ children, value }: PortableTextComponentProps<PortableTextBlock>) => {
    const cls = [extra, alignClass(value)].filter(Boolean).join(' ') || undefined;
    return <Tag className={cls}>{children}</Tag>;
  };

/** Shared by the case study story and page text sections. */
export const richTextComponents: PortableTextComponents = {
  block: {
    normal: mk('p'),
    h2: mk('h2', 'rt-h2'),
    h3: mk('h3', 'rt-h3'),
    h4: mk('h4', 'rt-h4'),
    h5: mk('h5', 'rt-h5'),
    blockquote: ({ children, value }) => (
      <blockquote className={['pull-quote', alignClass(value)].filter(Boolean).join(' ')}>{children}</blockquote>
    ),
  },
  marks: {
    strong: ({ children }) => <strong>{children}</strong>,
    em: ({ children }) => <em>{children}</em>,
    underline: ({ children }) => <u>{children}</u>,
    // alignment is applied at block level above; the marks themselves add no markup
    center: ({ children }) => <>{children}</>,
    right: ({ children }) => <>{children}</>,
    link: ({ children, value }) => {
      const href: string = value?.href ?? '#';
      const internal = href.startsWith('/') || href.startsWith('#');
      const external = /^https?:\/\//i.test(href);
      if (internal) return <Link href={href}>{children}</Link>;
      return (
        <a href={href} {...(value?.newTab || external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
          {children}
        </a>
      );
    },
  },
};