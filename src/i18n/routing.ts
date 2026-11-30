import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  // Supported languages
  locales: ['en', 'it', 'de', 'ru', 'zh'],
  // Used when the visitor has no preferred language
  defaultLocale: 'en',
});

export type Locale = (typeof routing.locales)[number];
