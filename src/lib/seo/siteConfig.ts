import type { Metadata } from 'next';

export const SITE_URL = 'https://overlayseo.affynk.com';
export const SITE_NAME = 'OverlaySEO by affynk';
export const BRAND_ORG = 'Affynk';

interface PageMetaInput {
  title: string;
  description: string;
  path: string;
  noIndex?: boolean;
}

export function buildPageMetadata({ title, description, path, noIndex = false }: PageMetaInput): Metadata {
  const canonical = path === '/' ? `${SITE_URL}/` : `${SITE_URL}${path}`;
  return {
    title,
    description,
    alternates: {
      canonical,
    },
    robots: noIndex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-snippet': -1,
            'max-image-preview': 'large',
            'max-video-preview': -1,
          },
        },
    openGraph: {
      type: 'website',
      siteName: SITE_NAME,
      locale: 'en_US',
      url: canonical,
      title,
      description,
      images: [
        {
          url: `${SITE_URL}/og/overlayseo-og.png`,
          width: 1200,
          height: 630,
          alt: `${title} | ${SITE_NAME}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [`${SITE_URL}/og/overlayseo-twitter.png`],
    },
  };
}
