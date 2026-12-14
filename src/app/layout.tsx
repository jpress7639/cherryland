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
    'Cherryland tells stories for music, brands, and politics: brand, content, campaign, and strategy.',
  openGraph: {
    type: 'website',
    url: '/',
    siteName: 'Cherryland',
    title: 'Cherryland — Music, Brands, Politics',
    description:
      'Cherryland tells stories for music, brands, and politics: brand, content, campaign, and strategy.',
    images: [{ url: '/brand/cherryland-seo-logo.png', width: 1200, height: 630, alt: 'Cherryland' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cherryland — Music, Brands, Politics',
    description:
      'Cherryland tells stories for music, brands, and politics: brand, content, campaign, and strategy.',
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
