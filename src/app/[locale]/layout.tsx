import type { Metadata, Viewport } from "next";
import { Martian_Mono, Onest, Pixelify_Sans, Press_Start_2P, Sofia_Sans_Extra_Condensed } from "next/font/google";
import { notFound } from 'next/navigation';
import { hasLocale, NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import { ThemeProvider } from '@/components/ThemeProvider';
import { routing } from '@/i18n/routing';

// Site (8-bit): Press Start 2P for titles and labels, Pixelify Sans for reading text. Both cover Cyrillic.
const pixel = Press_Start_2P({ weight: '400', subsets: ['latin', 'latin-ext', 'cyrillic'], variable: '--f-pixel', display: 'swap' });
const retro = Pixelify_Sans({ subsets: ['latin', 'latin-ext', 'cyrillic'], variable: '--f-retro', display: 'swap' });

// Car configurator (modern): condensed grotesque, Onest, Martian Mono. Only needed once the demo is
// opened, so they are not preloaded.
const display = Sofia_Sans_Extra_Condensed({ subsets: ['latin', 'latin-ext', 'cyrillic'], variable: '--f-display', display: 'swap', preload: false });
const body = Onest({ subsets: ['latin', 'latin-ext', 'cyrillic'], variable: '--f-body', display: 'swap', preload: false });
const mono = Martian_Mono({ subsets: ['latin', 'latin-ext', 'cyrillic'], variable: '--f-mono', display: 'swap', preload: false });

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#d6d6d2' },
    { media: '(prefers-color-scheme: dark)', color: '#1c1c1e' },
  ],
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

const baseUrl = "https://portfoliofedericoaniello.netlify.app";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const title = "Federico Aniello | Senior Frontend Developer: Vue.js & TypeScript";
  const descriptions: Record<string, string> = {
    en: "Portfolio of Federico Aniello, Senior Frontend Developer. 5+ years building enterprise web apps and e-commerce with Vue.js 3, TypeScript and Angular, plus live 3D configurator demos.",
    it: "Portfolio di Federico Aniello, Senior Frontend Developer. Oltre 5 anni di esperienza in applicazioni web enterprise ed e-commerce con Vue.js 3, TypeScript e Angular, con demo di configuratori 3D.",
    de: "Portfolio von Federico Aniello, Senior Frontend Developer. Über 5 Jahre Erfahrung mit Enterprise-Webanwendungen und E-Commerce in Vue.js 3, TypeScript und Angular, mit 3D-Konfigurator-Demos.",
    ru: "Портфолио Федерико Аньелло, Senior Frontend-разработчика. Более 5 лет опыта в корпоративных веб-приложениях и e-commerce на Vue.js 3, TypeScript и Angular, с демо 3D-конфигураторов.",
    zh: "Federico Aniello 的作品集，高级前端开发工程师。5 年以上使用 Vue.js 3、TypeScript 和 Angular 开发企业级 Web 应用与电商系统的经验，附 3D 配置器演示。"
  };



  const description = descriptions[locale] || descriptions.en;

  return {
    title,
    description,
    keywords: ["Federico Aniello", "Senior Frontend Developer", "Vue.js", "Vue 3", "TypeScript", "Angular", "Tailwind CSS", "Frontend Developer", "Portfolio", "3D configurator"],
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
    "jobTitle": "Senior Frontend Developer",
    "description": "Federico Aniello is a senior frontend developer with 5+ years of experience building enterprise web applications and e-commerce with Vue.js 3, TypeScript and Angular.",
    "knowsAbout": ["Vue.js", "TypeScript", "Angular", "Tailwind CSS", "Vite", "Vitest", "Cypress", "Playwright", "Web accessibility"],
    "worksFor": { "@type": "Organization", "name": "Edilportale S.p.A." },
    "sameAs": [
      "https://github.com/federicoaniello", // Placeholder, adjust if known
      "https://www.linkedin.com/in/federico-aniello-a5867a222" // Placeholder, adjust if known
    ]
  };

  return (
    <html lang={locale} className={`${pixel.variable} ${retro.variable} ${display.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <body>
        <script
          type="application/ld+json"
          // '<' is escaped so the JSON can never close the script element
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          <NextIntlClientProvider messages={messages}>
            {children}
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}