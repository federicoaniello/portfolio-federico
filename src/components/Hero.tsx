'use client';

import { useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';

const Scene = dynamic(() => import('./Scene'), { ssr: false });

export default function Hero() {
  const t = useTranslations('Hero');
  const pathname = usePathname();
  const locale = pathname?.split('/')[1] || 'it';

  const fullTitle = t('title');
  const name = 'Federico Aniello';
  const prefix = fullTitle.includes(name) ? fullTitle.replace(name, '').trim() : fullTitle;
  const displayName = fullTitle.includes(name) ? name : '';

  const availabilityText =
    locale === 'it'
      ? 'Disponibile per nuove opportunità'
      : locale === 'de'
      ? 'Verfügbar für neue Projekte'
      : locale === 'ru'
      ? 'Доступен для новых проектов'
      : locale === 'zh'
      ? '可承接新项目'
      : 'Available for new opportunities';

  const exploreSkillsText =
    locale === 'it'
      ? 'Esplora Competenze'
      : locale === 'de'
      ? 'Fähigkeiten erkunden'
      : locale === 'ru'
      ? 'Навыки'
      : locale === 'zh'
      ? '探索技能'
      : 'Explore Skills';

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.16,
        delayChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 24 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.65, ease: 'easeOut' as const },
    },
  };

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center text-center bg-slate-50 dark:bg-[#090d16] transition-colors duration-300 overflow-hidden pt-24 pb-16"
    >
      {/* 3D Background */}
      <Scene />

      {/* Decorative ambient gradients */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-blue-500/15 dark:bg-blue-600/20 rounded-full blur-[130px] pointer-events-none animate-float-slow" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-emerald-500/15 rounded-full blur-[140px] pointer-events-none animate-float" />

      {/* Main Hero Content */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="relative z-10 container mx-auto px-6 max-w-5xl flex flex-col items-center"
      >
        {/* Availability Badge */}
        <motion.div variants={itemVariants} className="mb-6">
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full glass-panel border border-emerald-500/30 shadow-md">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
            </span>
            <span className="text-xs md:text-sm font-semibold text-emerald-600 dark:text-emerald-300 tracking-wide">
              {availabilityText}
            </span>
          </div>
        </motion.div>

        {/* Main Title */}
        <motion.h1
          variants={itemVariants}
          className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight leading-[1.08] mb-6 drop-shadow-sm dark:drop-shadow-2xl"
        >
          {prefix && <span className="text-gray-900 dark:text-white">{prefix} </span>}
          {displayName && (
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-500 to-emerald-500 dark:from-blue-400 dark:via-indigo-300 dark:to-emerald-400">
              {displayName}
            </span>
          )}
        </motion.h1>

        {/* Subtitle */}
        <motion.div variants={itemVariants} className="mb-6">
          <div className="inline-block px-5 py-2 rounded-2xl bg-blue-500/10 border border-blue-500/20 backdrop-blur-sm">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-semibold text-gray-800 dark:text-gray-200 tracking-wide">
              {t('subtitle')} <span className="text-emerald-500 dark:text-emerald-400 font-light">& Creative Developer</span>
            </h2>
          </div>
        </motion.div>

        {/* Description */}
        <motion.p
          variants={itemVariants}
          className="max-w-3xl text-base sm:text-lg md:text-xl text-gray-600 dark:text-gray-300 mb-10 leading-relaxed font-normal"
        >
          {t('description')}
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          variants={itemVariants}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto mb-14"
        >
          <a
            href="#contact"
            className="group relative inline-flex items-center justify-center gap-3 w-full sm:w-auto px-8 py-4 rounded-full font-bold text-white text-base md:text-lg overflow-hidden transition-all duration-300 shadow-[0_0_25px_rgba(59,130,246,0.4)] hover:shadow-[0_0_35px_rgba(59,130,246,0.6)] hover:scale-105 active:scale-95 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-500"
          >
            <span className="relative z-10">{t('contact_button')}</span>
            <svg
              className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
          </a>

          <a
            href="#skills"
            className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-8 py-4 rounded-full font-semibold text-gray-700 dark:text-gray-200 hover:text-black dark:hover:text-white text-base md:text-lg glass-panel hover:border-emerald-400/50 hover:bg-black/5 dark:hover:bg-white/10 transition-all duration-300 hover:scale-105 active:scale-95"
          >
            <span>{exploreSkillsText}</span>
            <svg className="w-4 h-4 text-emerald-500 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </a>
        </motion.div>

        {/* Key Highlights Quick Bar */}
        <motion.div
          variants={itemVariants}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-4xl"
        >
          {[
            { metric: '4+', label: 'Anni di Esperienza', sub: 'Front-end Development' },
            { metric: '3y', label: 'Vue.js Ecosystem', sub: 'SPA, Nuxt & State' },
            { metric: '2y', label: 'Angular & React', sub: 'Enterprise Scalability' },
            { metric: '100%', label: 'Clean Code & UX', sub: 'Modern Web Standards' },
          ].map((stat, i) => (
            <div
              key={i}
              className="glass-panel p-4 rounded-2xl text-center hover:border-blue-500/40 transition-all hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-emerald-500 dark:from-blue-400 dark:to-emerald-400">
                {stat.metric}
              </div>
              <div className="text-xs sm:text-sm font-semibold text-gray-800 dark:text-gray-200 mt-1">{stat.label}</div>
              <div className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">{stat.sub}</div>
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* Floating Scroll Cue */}
      <motion.a
        href="#about"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: [0, 8, 0] }}
        transition={{
          opacity: { delay: 1, duration: 0.6 },
          y: { repeat: Infinity, duration: 2, ease: 'easeInOut' },
        }}
        aria-label="Scroll to About section"
        className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 text-gray-400 hover:text-gray-700 dark:hover:text-white transition-colors"
      >
        <span className="text-[11px] uppercase tracking-widest font-semibold">Scroll</span>
        <div className="w-5 h-8 rounded-full border-2 border-gray-400/60 dark:border-gray-500/60 flex items-start justify-center p-1">
          <div className="w-1.5 h-2 bg-blue-500 rounded-full animate-bounce" />
        </div>
      </motion.a>
    </section>
  );
}