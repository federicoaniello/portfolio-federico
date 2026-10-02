'use client';

import { useTranslations } from 'next-intl';

export default function Footer() {
  const t = useTranslations('Footer');
  const currentYear = new Date().getFullYear();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-slate-100 dark:bg-[#070a12] py-14 border-t border-gray-200 dark:border-gray-800/80 transition-colors duration-300 relative z-10">
      <div className="container mx-auto px-6 max-w-6xl">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8 pb-10 border-b border-gray-300 dark:border-gray-800/60">
          {/* Brand */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left gap-2">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-emerald-400 text-white font-bold text-sm shadow-md shadow-blue-500/20">
                F
              </div>
              <span className="font-bold text-lg text-gray-900 dark:text-white">Federico Aniello</span>
            </div>
            <p className="text-xs text-gray-600 dark:text-gray-400 max-w-sm">
              Front-end Developer specializzato in interfacce web performanti, moderne e coinvolgenti.
            </p>
          </div>

          {/* Quick Links */}
          <div className="flex items-center gap-6 text-sm text-gray-600 dark:text-gray-400">
            <a href="#home" className="hover:text-blue-500 transition-colors">Home</a>
            <a href="#about" className="hover:text-blue-500 transition-colors">Chi Sono</a>
            <a href="#skills" className="hover:text-emerald-500 transition-colors">Competenze</a>
            <a href="#contact" className="hover:text-indigo-500 transition-colors">Contatti</a>
          </div>

          {/* Back to top button */}
          <button
            onClick={scrollToTop}
            aria-label="Back to top"
            className="group flex items-center gap-2 px-4 py-2.5 rounded-full glass-panel hover:border-blue-500/40 text-xs font-semibold text-gray-700 dark:text-gray-300 hover:text-black dark:hover:text-white transition-all hover:-translate-y-1 shadow-sm"
          >
            <span>Torna su</span>
            <svg
              className="w-4 h-4 text-blue-500 group-hover:-translate-y-0.5 transition-transform"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 10l7-7m0 0l7 7m-7-7v18" />
            </svg>
          </button>
        </div>

        {/* Bottom copyright & tech stack badge */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-8 text-xs text-gray-500 text-center sm:text-left">
          <p>
            &copy; {currentYear}{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-emerald-500 dark:from-blue-400 dark:to-emerald-400 font-semibold">
              Federico Aniello
            </span>
            . {t('copyright')}
          </p>

          <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
            <span>Powered by</span>
            <span className="font-semibold text-gray-700 dark:text-gray-300">Next.js 16</span>
            <span>•</span>
            <span className="font-semibold text-gray-700 dark:text-gray-300">Three.js</span>
            <span>•</span>
            <span className="font-semibold text-gray-700 dark:text-gray-300">Framer Motion</span>
          </div>
        </div>
      </div>
    </footer>
  );
}