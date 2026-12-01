'use client';

import { useTranslations } from 'next-intl';

export default function Footer() {
  const t = useTranslations('Footer');
  const year = new Date().getFullYear();

  return (
    <footer>
      <div className="px-ground" aria-hidden />
      <div className="bg-px-bg-2">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-x-8 gap-y-4 px-5 py-8 md:px-8">
          <p className="px-label !text-px-ink">
            © {year} Federico Aniello. {t('copyright')}
          </p>
          <p className="px-label">{t('built_with')}</p>
          <a href="#home" className="px-label flex items-center gap-2 !text-px-ink hover:!text-px-hl">
            <span aria-hidden className="px-arrow -rotate-90" />
            {t('top')}
          </a>
        </div>
      </div>
    </footer>
  );
}
