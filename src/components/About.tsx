'use client';

import { useTranslations } from 'next-intl';
import Reveal from './ui/Reveal';
import SectionMark from './ui/SectionMark';

export default function About() {
  const t = useTranslations('About');
  const hero = useTranslations('Hero');

  const facts: Array<[string, string]> = [
    [t('fact_role'), hero('subtitle')],
    [t('fact_experience'), t('fact_experience_value')],
    [t('fact_vue'), t('years_3')],
    [t('fact_angular'), t('years_2')],
    [t('fact_focus'), t('fact_focus_value')],
  ];

  return (
    <section id="about" className="border-b border-rule py-16 md:py-24">
      <div className="mx-auto max-w-[1360px] px-5 md:px-8">
        <Reveal>
          <SectionMark n="02" />
          <h2 className="display mt-4 text-[min(21vw,7.5rem)] sm:text-[min(10.5vw,9rem)]">{t('title')}</h2>
        </Reveal>

        <div className="mt-10 grid gap-10 md:mt-14 lg:grid-cols-12 lg:gap-14">
          <Reveal className="lg:col-span-7">
            <p className="text-balance text-[clamp(1.35rem,2.4vw,2rem)] font-medium leading-snug">{t('paragraph1')}</p>
            <div className="mt-8 grid gap-6 text-[1.02rem] leading-relaxed text-ink-2 md:grid-cols-2 md:gap-8">
              <p>{t('paragraph2')}</p>
              <p>{t('paragraph3')}</p>
            </div>
          </Reveal>

          <Reveal className="lg:col-span-5" delay={80}>
            <h3 className="eyebrow border-b border-ink pb-3">{t('facts_title')}</h3>
            <dl>
              {facts.map(([k, v]) => (
                <div key={k} className="grid grid-cols-[7.5rem_1fr] gap-4 border-b border-rule py-3.5 sm:grid-cols-[9rem_1fr]">
                  <dt className="eyebrow pt-0.5">{k}</dt>
                  <dd className="text-[0.98rem] leading-snug">{v}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
