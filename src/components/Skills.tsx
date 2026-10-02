'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

type Skill = {
  name: string;
  category: 'frameworks' | 'languages' | 'tools';
  logo: string;
  level: string;
  experience: string;
  highlight: string;
};

const skills: Skill[] = [
  {
    name: 'Vue.js',
    category: 'frameworks',
    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vuejs/vuejs-original.svg',
    level: 'Avanzato',
    experience: '3+ Anni',
    highlight: 'Composition API, Vuex, Pinia, Nuxt',
  },
  {
    name: 'React',
    category: 'frameworks',
    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg',
    level: 'Avanzato',
    experience: '2+ Anni',
    highlight: 'Hooks, Context, State Machines, SSR',
  },
  {
    name: 'Next.js',
    category: 'frameworks',
    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg',
    level: 'Avanzato',
    experience: 'Modern Stack',
    highlight: 'App Router, Turbopack, Server Actions',
  },
  {
    name: 'Angular',
    category: 'frameworks',
    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/angularjs/angularjs-original.svg',
    level: 'Avanzato',
    experience: '2 Anni',
    highlight: 'RxJS, Dependency Injection, TypeScript',
  },
  {
    name: 'TypeScript',
    category: 'languages',
    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg',
    level: 'Solido',
    experience: 'Quotidiano',
    highlight: 'Strict Typing, Generics, Type Guards',
  },
  {
    name: 'JavaScript',
    category: 'languages',
    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg',
    level: 'Esperto',
    experience: '4+ Anni',
    highlight: 'ES6+, Async/Await, Web APIs, DOM Engine',
  },
  {
    name: 'Tailwind CSS',
    category: 'tools',
    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg',
    level: 'Esperto',
    experience: 'Core Styling',
    highlight: 'Tailwind v4, Responsive Design, Themes',
  },
  {
    name: 'HTML5',
    category: 'languages',
    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg',
    level: 'Esperto',
    experience: 'Semantica',
    highlight: 'Semantic Web, SEO, Accessibilità a11y',
  },
  {
    name: 'CSS3',
    category: 'languages',
    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg',
    level: 'Esperto',
    experience: 'Keyframes & Layout',
    highlight: 'Flexbox, Grid, Animazioni, Glassmorphism',
  },
  {
    name: 'Git',
    category: 'tools',
    logo: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg',
    level: 'Avanzato',
    experience: 'Version Control',
    highlight: 'Git Flow, CI/CD, Code Review, Branching',
  },
];

const categories = [
  { id: 'all', label: 'Tutte' },
  { id: 'frameworks', label: 'Framework & Librerie' },
  { id: 'languages', label: 'Linguaggi' },
  { id: 'tools', label: 'Strumenti & Styling' },
];

export default function Skills() {
  const t = useTranslations('Skills');
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const filteredSkills =
    activeCategory === 'all'
      ? skills
      : skills.filter((skill) => skill.category === activeCategory);

  return (
    <section id="skills" className="relative py-28 bg-slate-50 dark:bg-[#090d16] border-t border-gray-200 dark:border-gray-800/80 transition-colors duration-300 overflow-hidden">
      {/* Background radial glow */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-gradient-to-r from-emerald-500/10 via-cyan-500/10 to-blue-500/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="container mx-auto px-6 relative z-10 max-w-6xl">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl mx-auto mb-14"
        >
          <span className="inline-block px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wider text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 mb-4">
            STACK TECNOLOGICO
          </span>
          <h2 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-500 to-blue-600 dark:from-emerald-400 dark:via-cyan-300 dark:to-blue-400 tracking-tight">
            {t('title')}
          </h2>
          <div className="w-16 h-1 bg-gradient-to-r from-emerald-400 to-cyan-400 mx-auto mt-4 rounded-full" />
          <p className="text-gray-600 dark:text-gray-400 text-base md:text-lg mt-4">
            Tecnologie e strumenti all&apos;avanguardia che utilizzo ogni giorno per creare esperienze web performanti.
          </p>
        </motion.div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
          {categories.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`relative px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                  isActive
                    ? 'text-white'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 glass-panel hover:border-emerald-500/30'
                }`}
              >
                {isActive && (
                  <motion.div
                    layoutId="activeSkillCategory"
                    className="absolute inset-0 bg-gradient-to-r from-emerald-600 to-cyan-600 rounded-full shadow-lg shadow-emerald-500/30"
                    transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Skills Cards Grid */}
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
        >
          <AnimatePresence>
            {filteredSkills.map((skill) => (
              <motion.div
                layout
                key={skill.name}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
                whileHover={{ y: -6, scale: 1.02 }}
                className="group relative glass-panel p-6 rounded-2xl hover:border-emerald-500/40 hover:shadow-xl transition-all cursor-pointer flex flex-col justify-between"
              >
                {/* Top header: logo & level badge */}
                <div className="flex items-start justify-between gap-3 mb-5">
                  <div className="p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 group-hover:scale-110 transition-transform">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={skill.logo}
                      alt={`${skill.name} icon`}
                      className="w-10 h-10 object-contain drop-shadow-md"
                    />
                  </div>
                  <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border border-emerald-500/20">
                    {skill.experience}
                  </span>
                </div>

                {/* Skill Title & Details */}
                <div>
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white group-hover:text-emerald-500 dark:group-hover:text-emerald-400 transition-colors mb-1">
                    {skill.name}
                  </h3>
                  <p className="text-xs text-gray-600 dark:text-gray-400 font-medium leading-relaxed">
                    {skill.highlight}
                  </p>
                </div>

                {/* Bottom line progress indicator */}
                <div className="mt-5 pt-4 border-t border-gray-200 dark:border-white/5 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                  <span>Livello</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">{skill.level}</span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Marquee Ticker of Key Web Concepts */}
        <div className="mt-16 pt-10 border-t border-gray-200 dark:border-gray-800/80">
          <div className="text-center text-xs uppercase tracking-widest text-gray-500 font-semibold mb-6">
            Approccio Tecnico & Architetturale
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {[
              'Component-Driven Architecture',
              'React Server Components',
              'Three.js / 3D Graphics',
              'Framer Motion Animations',
              'Core Web Vitals Optimization',
              'Tailwind CSS v4',
              'TypeScript Strict Mode',
              'REST & GraphQL APIs',
              'Multilingual i18n',
              'Light & Dark Theme',
            ].map((tag) => (
              <span
                key={tag}
                className="px-3.5 py-1.5 rounded-full text-xs font-medium text-gray-600 dark:text-gray-300 glass-panel border border-black/5 dark:border-white/5 hover:border-emerald-400/40 hover:text-black dark:hover:text-white transition-colors"
              >
                ✨ {tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}