import type { Metadata } from 'next';
import { Fraunces, Inter, IBM_Plex_Mono } from 'next/font/google';

const fraunces = Fraunces({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  axes: ['opsz', 'WONK', 'SOFT'],
  variable: '--font-display',
  display: 'swap',
});

const inter = Inter({ subsets: ['latin'], variable: '--font-body', display: 'swap' });
const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL('https://cherryland.la'),
  title: { default: 'Cherryland — Music, Brands, Politics', template: '%s — Cherryland' },
  description:
    'Cherryland is a creative agency for music, brands, and politics. We develop brands, content, and campaigns that feel artful, sleek, and fun.',
  openGraph: {
    type: 'website',
    url: '/',
    siteName: 'Cherryland',
    title: 'Cherryland — Music, Brands, Politics',
    description:
      'Cherryland is a creative agency for music, brands, and politics. We develop brands, content, and campaigns that feel artful, sleek, and fun.',
    images: [{ url: '/brand/cherryland-seo-logo.png', width: 1200, height: 630, alt: 'Cherryland' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cherryland — Music, Brands, Politics',
    description:
      'Cherryland is a creative agency for music, brands, and politics. We develop brands, content, and campaigns that feel artful, sleek, and fun.',
    images: ['/brand/cherryland-seo-logo.png'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable} ${plexMono.variable}`}>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
