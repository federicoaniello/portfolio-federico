import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { routing } from './routing';

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  return {
    locale,
    // The Minecraft armour demo keeps its strings in messages/armor/<locale>.json (namespace "Armor").
    messages: {
      ...(await import(`../../messages/${locale}.json`)).default,
      Armor: (await import(`../../messages/armor/${locale}.json`)).default,
    },
  };
});
