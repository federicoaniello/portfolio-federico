'use client';

import { useTranslations } from 'next-intl';

export default function Footer() {
  const t = useTranslations('Footer');
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-ink">
      <div className="mx-auto flex max-w-[1360px] flex-wrap items-baseline justify-between gap-x-8 gap-y-3 px-5 py-6 md:px-8">
        <p className="eyebrow !text-ink">
          © {year} Federico Aniello. {t('copyright')}
        </p>
        <p className="eyebrow">{t('built_with')}</p>
        <a href="#home" className="eyebrow link-line !text-ink">
          {t('top')} ↑
        </a>
      </div>
    </footer>
  );
}
