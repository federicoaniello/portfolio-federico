'use client';

import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { useSyncExternalStore } from 'react';
import PixelSprite from './ui/PixelSprite';
import { MOON, SUN, SUN_PALETTE } from './ui/sprites';

const noop = () => () => {};

export function ThemeToggle() {
  const t = useTranslations('Header');
  const { resolvedTheme, setTheme } = useTheme();
  // false on the server and during hydration, true afterwards: avoids a theme-dependent mismatch
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const dark = mounted && resolvedTheme === 'dark';

  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? 'light' : 'dark')}
      aria-label={t('theme')}
      title={t('theme')}
      className="px-box grid size-10 place-items-center text-px-ink transition-colors hover:border-px-ink"
      style={{ '--n': '3px' } as React.CSSProperties}
    >
      {mounted ? dark ? <PixelSprite rows={SUN} palette={SUN_PALETTE} scale={2} /> : <PixelSprite rows={MOON} palette={{ m: 'currentColor' }} scale={2} /> : null}
    </button>
  );
}
