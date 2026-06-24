'use client';

import { useTranslations } from 'next-intl';

export default function Footer() {
  const t = useTranslations('Footer');
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-100 dark:bg-gray-950 py-8 border-t border-gray-200 dark:border-gray-800 relative z-10 transition-colors duration-300">
      <div className="container mx-auto px-6 text-center text-gray-500">
        <p className="font-medium tracking-wide">&copy; {currentYear} <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">Federico Aniello</span>. {t('copyright')}</p>
      </div>
    </footer>
  );
}