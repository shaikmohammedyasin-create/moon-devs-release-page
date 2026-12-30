import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { RELEASE } from '@/src/data/release';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL(RELEASE.canonicalUrl),
  title: `${RELEASE.title} — ${RELEASE.studio} | ${RELEASE.format}`,
  description: RELEASE.shortDescription,
  openGraph: {
    type: 'website',
    title: `${RELEASE.title} — ${RELEASE.studio}`,
    description: RELEASE.logline,
    images: [RELEASE.heroImage.src],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${RELEASE.title} — ${RELEASE.studio}`,
    description: RELEASE.shortDescription,
  },
};

export const viewport: Viewport = {
  themeColor: '#08080A',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&display=swap"
        />
        <link
          rel="preload"
          href="https://fonts.gstatic.com/s/stacksansheadline/v1/1Ptyg9jZXvmMnkLnuURbaukKZJTyrDV38aevGw.woff2"
          as="font"
          type="font/woff2"
          crossOrigin=""
        />
        <link
          rel="preload"
          href="https://fonts.gstatic.com/s/stacksanstext/v1/kJErBuAJ-Q0hiGPmzHEu345X1JJnCry4.woff2"
          as="font"
          type="font/woff2"
          crossOrigin=""
        />
      </head>
      <body className="bg-[#08080A] text-[#F5F5F7] antialiased selection:bg-[#F5F5F7] selection:text-[#08080A]">
        {/* Subtle 35mm cinema grain overlay across viewport */}
        <div className="cinema-grain" aria-hidden="true" />
        {children}
      </body>
    </html>
  );
}
