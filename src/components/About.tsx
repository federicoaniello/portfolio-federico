'use client';

import { useTranslations } from 'next-intl';
import Reveal from './ui/Reveal';
import SectionHead from './ui/SectionHead';

/** CEFR levels mapped to 1-6 cells (A1…C2); a native speaker fills the bar. */
const LANGUAGES = [
  { id: 'it', cells: 6 },
  { id: 'en', cells: 4 },
  { id: 'fr', cells: 1 },
] as const;

const EDUCATION = [
  { id: 'its', period: '11/2019 – 10/2021' },
  { id: 'diploma', period: '09/2010 – 07/2015' },
  { id: 'eipass', period: '01/2020' },
] as const;

export default function About() {
  const t = useTranslations('About');
  const hero = useTranslations('Hero');

  const facts: Array<[string, string]> = [
    [t('fact_role'), hero('role')],
    [t('fact_experience'), t('fact_experience_value')],
    [t('fact_base'), t('fact_base_value')],
    [t('fact_focus'), t('fact_focus_value')],
  ];

  return (
    <section id="about" className="border-t-4 border-px-line bg-px-bg-2 py-20 md:py-28">
      <div className="mx-auto max-w-[1360px] px-5 md:px-8">
        <SectionHead n="04" kicker={t('kicker')} title={t('title')} />

        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-7">
            <p className="text-balance text-[clamp(1.3rem,2.3vw,1.75rem)] leading-snug text-px-ink">{t('paragraph1')}</p>
            <div className="px-text mt-8 grid gap-6 md:grid-cols-2 md:gap-8">
              <p>{t('paragraph2')}</p>
              <p>{t('paragraph3')}</p>
            </div>
          </Reveal>

          <Reveal className="lg:col-span-5" delay={80}>
            <div className="px-box px-box-strong">
              <h3 className="bg-px-yellow px-5 py-3 font-pixel text-[0.65rem] uppercase text-px-dark">{t('facts_title')}</h3>
              <dl className="p-5">
                {facts.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-4 border-b-4 border-px-line/30 py-3.5 last:border-b-0 min-[400px]:grid-cols-[6.5rem_minmax(0,1fr)] sm:grid-cols-[8rem_minmax(0,1fr)]">
                    <dt className="px-label pt-1">{k}</dt>
                    <dd className="text-lg leading-snug text-px-ink">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-10 md:mt-20 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-7">
            <h3 className="px-label mb-5">{t('education_title')}</h3>
            <ul className="flex flex-col gap-5">
              {EDUCATION.map((e) => (
                <li key={e.id} className="px-box px-box-2 flex flex-col gap-1 p-5">
                  <p className="font-pixel text-[0.6rem] uppercase text-px-hl-2">{e.period}</p>
                  <h4 className="mt-2 text-xl font-semibold leading-snug text-px-ink">{t(`education.${e.id}.title`)}</h4>
                  <p className="px-text text-base leading-snug">{t(`education.${e.id}.place`)}</p>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal className="lg:col-span-5" delay={80}>
            <h3 className="px-label mb-5">{t('languages_title')}</h3>
            <ul className="px-box px-box-2 flex flex-col gap-5 p-5">
              {LANGUAGES.map((l) => (
                <li key={l.id}>
                  <div className="mb-2 flex items-baseline justify-between gap-3">
                    <span className="text-lg text-px-ink">{t(`languages.${l.id}`)}</span>
                    <span className="font-pixel text-[0.6rem] uppercase text-px-hl">{t(`languages.level_${l.id}`)}</span>
                  </div>
                  <div className="px-meter" style={{ '--cell': '#7ba3cc' } as React.CSSProperties} aria-hidden>
                    {Array.from({ length: 6 }, (_, i) => (
                      <span key={i} className="px-cell" data-on={i < l.cells} />
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
