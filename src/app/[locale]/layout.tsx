import type { Metadata, Viewport } from "next";
import { Onest, Martian_Mono, Sofia_Sans_Extra_Condensed } from "next/font/google";
import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { ThemeProvider } from '@/components/ThemeProvider';
import { routing } from '@/i18n/routing';

// Display: very condensed grotesque with Cyrillic. Body: Onest. Labels/figures: Martian Mono.
const display = Sofia_Sans_Extra_Condensed({ subsets: ['latin', 'latin-ext', 'cyrillic'], variable: '--f-display', display: 'swap' });
const body = Onest({ subsets: ['latin', 'latin-ext', 'cyrillic'], variable: '--f-body', display: 'swap' });
const mono = Martian_Mono({ subsets: ['latin', 'latin-ext', 'cyrillic'], variable: '--f-mono', display: 'swap' });

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#e9e6de' },
    { media: '(prefers-color-scheme: dark)', color: '#0e0e0d' },
  ],
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

const baseUrl = "https://portfoliofedericoaniello.netlify.app";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const title = "Federico Aniello | Front-end Developer Portfolio";
  const descriptions: Record<string, string> = {
    en: "Federico Aniello's personal portfolio. I build beautiful and functional web experiences. Specializing in React, Next.js, and modern web technologies.",
    it: "Portfolio personale di Federico Aniello. Sviluppatore Front-end specializzato in React e Next.js. Esperienze web moderne e funzionali.",
    de: "Federico Aniellos persönliches Portfolio. Front-End-Entwickler mit Schwerpunkt auf React und Next.js. Moderne Web-Erlebnisse.",
    ru: "Личное портфолио Федерико Аньелло. Фронтенд-разработчик, специализирующийся на React и Next.js.",
    zh: "Federico Aniello 的个人作品集。专注于 React 和 Next.js 的前端开发人员。"
  };


  const description = descriptions[locale] || descriptions.en;

  return {
    title,
    description,
    keywords: ["Federico Aniello", "Front-end Developer", "Web Developer", "React Developer", "Next.js Portfolio", "Portfolio", "Software Engineer"],
    authors: [{ name: "Federico Aniello" }],
    creator: "Federico Aniello",
    publisher: "Federico Aniello",
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    metadataBase: new URL(baseUrl),
    alternates: {
      canonical: `/${locale}`,
      languages: {
        'en-US': '/en',
        'it-IT': '/it',
        'de-DE': '/de',
        'ru-RU': '/ru',
        'zh-CN': '/zh',
        'x-default': '/en',
      },
    },
    verification: {
      google: 'uEjIBlpo5lvCiu6s-qsqyYCN80SbM9ALpSdcWmMImqs',
    },
    openGraph: {
      title,
      description,
      url: `${baseUrl}/${locale}`,
      siteName: "Federico Aniello Portfolio",
      type: "website",
      locale: locale,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      creator: "@federicoaniello", // Replace if you have a real handle
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
  };
}

export default async function LocaleLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const messages = await getMessages({ locale });

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    "name": "Federico Aniello",
    "url": baseUrl,
    "jobTitle": "Front-end Developer",
    "description": "Federico Aniello is a passionate front-end developer specializing in building modern web applications with React, Next.js, and Vue.",
    "sameAs": [
      "https://github.com/federicoaniello", // Placeholder, adjust if known
      "https://www.linkedin.com/in/federico-aniello-a5867a222" // Placeholder, adjust if known
    ]
  };

  return (
    <html lang={locale} className={`${display.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <body className="font-sans antialiased">
        <script
          type="application/ld+json"
          // '<' is escaped so the JSON can never close the script element
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          <NextIntlClientProvider messages={messages}>
            {children}
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}