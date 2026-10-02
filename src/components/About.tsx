'use client';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';

export default function About() {
  const t = useTranslations('About');

  const pillars = [
    {
      icon: (
        <svg className="w-6 h-6 text-blue-500 dark:text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      ),
      title: 'Architettura Scalabile & Componenti',
      desc: '3 anni con Vue e 2 anni con Angular & React. Conoscenza profonda di state management, pattern reattivi e modularità aziendale.',
      badge: 'Architecture',
    },
    {
      icon: (
        <svg className="w-6 h-6 text-emerald-500 dark:text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      ),
      title: 'Performance & Esperienza Utente',
      desc: 'Interfacce scattanti, accessibilità, animazioni fluide e Core Web Vitals ottimizzati per la massima soddisfazione utente.',
      badge: 'Speed & UX',
    },
    {
      icon: (
        <svg className="w-6 h-6 text-purple-500 dark:text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
        </svg>
      ),
      title: 'Ecosistema Moderno & Clean Code',
      desc: 'Padronanza di TypeScript, Next.js, Tailwind CSS e moderni strumenti front-end per codice manutenibile e robusto.',
      badge: 'Modern Stack',
    },
  ];

  return (
    <section id="about" className="relative py-28 bg-white dark:bg-[#090d16] border-t border-gray-200 dark:border-gray-800/80 transition-colors duration-300 overflow-hidden">
      {/* Background glowing orbs */}
      <div className="absolute top-1/3 -right-24 w-80 h-80 bg-blue-500/10 dark:bg-blue-600/15 rounded-full blur-[130px] pointer-events-none animate-pulse-glow" />
      <div className="absolute bottom-10 -left-20 w-80 h-80 bg-emerald-500/10 dark:bg-emerald-600/15 rounded-full blur-[130px] pointer-events-none animate-float" />

      <div className="container mx-auto px-6 relative z-10 max-w-6xl">
        {/* Section Tag & Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl mx-auto mb-20"
        >
          <span className="inline-block px-3.5 py-1.5 rounded-full text-xs font-semibold tracking-wider text-blue-600 dark:text-blue-400 bg-blue-500/10 border border-blue-500/20 mb-4">
            SCOPRI DI PIÙ
          </span>
          <h2 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-600 via-indigo-500 to-emerald-500 dark:from-blue-400 dark:via-indigo-300 dark:to-emerald-400 tracking-tight">
            {t('title')}
          </h2>
          <div className="w-16 h-1 bg-gradient-to-r from-blue-500 to-emerald-400 mx-auto mt-4 rounded-full" />
        </motion.div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Narrative & Interactive Terminal */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.65 }}
            className="lg:col-span-6 space-y-6"
          >
            {/* Story Card */}
            <div className="glass-panel p-8 rounded-3xl space-y-5 text-gray-700 dark:text-gray-300 text-base md:text-lg leading-relaxed shadow-xl">
              <p className="hover:text-black dark:hover:text-white transition-colors duration-200">
                {t('paragraph1')}
              </p>
              <p className="hover:text-black dark:hover:text-white transition-colors duration-200">
                {t('paragraph2')}
              </p>
              <p className="hover:text-black dark:hover:text-white transition-colors duration-200">
                {t('paragraph3')}
              </p>
            </div>

            {/* Interactive Terminal Card */}
            <div className="glass-panel rounded-2xl overflow-hidden shadow-2xl font-mono text-xs md:text-sm">
              <div className="flex items-center justify-between px-4 py-3 bg-gray-100 dark:bg-gray-900/80 border-b border-gray-200 dark:border-gray-800">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-red-500/80" />
                  <span className="w-3 h-3 rounded-full bg-yellow-500/80" />
                  <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                </div>
                <span className="text-gray-500 dark:text-gray-400 text-xs font-sans font-medium">federico.profile.ts</span>
                <span className="text-gray-400 dark:text-gray-500 text-xs">TypeScript</span>
              </div>
              <div className="p-5 text-gray-800 dark:text-gray-300 space-y-1.5 overflow-x-auto leading-relaxed">
                <div><span className="text-purple-600 dark:text-purple-400">const</span> <span className="text-blue-600 dark:text-blue-400">developer</span> = &#123;</div>
                <div className="pl-4"><span className="text-cyan-600 dark:text-cyan-400">name:</span> <span className="text-emerald-600 dark:text-emerald-300">&apos;Federico Aniello&apos;</span>,</div>
                <div className="pl-4"><span className="text-cyan-600 dark:text-cyan-400">role:</span> <span className="text-emerald-600 dark:text-emerald-300">&apos;Front-end Developer&apos;</span>,</div>
                <div className="pl-4"><span className="text-cyan-600 dark:text-cyan-400">experience:</span> <span className="text-amber-600 dark:text-amber-300">&apos;4+ years&apos;</span>,</div>
                <div className="pl-4"><span className="text-cyan-600 dark:text-cyan-400">coreTech:</span> [<span className="text-emerald-600 dark:text-emerald-300">&apos;Vue.js&apos;</span>, <span className="text-emerald-600 dark:text-emerald-300">&apos;React&apos;</span>, <span className="text-emerald-600 dark:text-emerald-300">&apos;Next.js&apos;</span>, <span className="text-emerald-600 dark:text-emerald-300">&apos;Angular&apos;</span>, <span className="text-emerald-600 dark:text-emerald-300">&apos;TypeScript&apos;</span>],</div>
                <div className="pl-4"><span className="text-cyan-600 dark:text-cyan-400">values:</span> [<span className="text-emerald-600 dark:text-emerald-300">&apos;Clean Code&apos;</span>, <span className="text-emerald-600 dark:text-emerald-300">&apos;Performance&apos;</span>, <span className="text-emerald-600 dark:text-emerald-300">&apos;Pixel Perfect UI&apos;</span>],</div>
                <div className="pl-4"><span className="text-cyan-600 dark:text-cyan-400">availableForHire:</span> <span className="text-blue-600 dark:text-blue-400">true</span></div>
                <div>&#125;;</div>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Key Pillars */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.65 }}
            className="lg:col-span-6 space-y-5"
          >
            {pillars.map((pillar, index) => (
              <motion.div
                key={index}
                whileHover={{ y: -5, scale: 1.01 }}
                transition={{ duration: 0.2 }}
                className="glass-panel p-6 rounded-3xl hover:border-blue-500/40 hover:shadow-xl transition-all group"
              >
                <div className="flex items-start gap-4">
                  <div className="p-3.5 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 group-hover:scale-110 group-hover:bg-blue-500/10 transition-all flex-shrink-0">
                    {pillar.icon}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-blue-500 dark:group-hover:text-blue-400 transition-colors">
                        {pillar.title}
                      </h3>
                      <span className="text-[11px] font-semibold tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-black/5 dark:bg-white/5 text-gray-600 dark:text-gray-400">
                        {pillar.badge}
                      </span>
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                      {pillar.desc}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}

            {/* Quick quote / personal philosophy */}
            <div className="p-6 rounded-3xl bg-blue-500/5 dark:bg-gradient-to-r dark:from-blue-900/20 dark:via-indigo-900/20 dark:to-emerald-900/20 border border-blue-500/30 text-center">
              <p className="text-sm md:text-base italic text-gray-700 dark:text-gray-300 font-light">
                &ldquo;Il codice ben scritto è sia un&apos;arte che una scienza: deve funzionare in modo impeccabile per l&apos;utente ed essere chiaro e scalabile per il team.&rdquo;
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}