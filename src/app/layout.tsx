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
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? 'https://cherryland.vercel.app'),
  title: { default: 'Cherryland', template: '%s — Cherryland' },
  description:
    "We tell stories we're passionate about for those who are ready to challenge convention. No matter how you roll the dice, your next move should be intentional and strategic.",
  openGraph: {
    type: 'website',
    siteName: 'Cherryland',
    title: 'Cherryland',
    description:
      "We tell stories we're passionate about for those who are ready to challenge convention. No matter how you roll the dice, your next move should be intentional and strategic.",
    images: [{ url: '/brand/CL_vertical_black.png', width: 1200, height: 630, alt: 'Cherryland' }],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/brand/CL_vertical_black.png'],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable} ${plexMono.variable}`}>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
