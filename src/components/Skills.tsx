'use client';

import { useTranslations } from 'next-intl';
import Reveal from './ui/Reveal';
import SectionMark from './ui/SectionMark';

type Skill = { name: string; note?: 'years_3' | 'years_2' };

// Years come from the About text: 3 years of Vue, 2 years of Angular.
const GROUPS: Array<{ id: 'frameworks' | 'languages' | 'tooling'; skills: Skill[] }> = [
  { id: 'frameworks', skills: [{ name: 'Vue.js', note: 'years_3' }, { name: 'Angular', note: 'years_2' }, { name: 'React' }, { name: 'Next.js' }] },
  { id: 'languages', skills: [{ name: 'TypeScript' }, { name: 'JavaScript' }, { name: 'HTML5' }, { name: 'CSS3' }] },
  { id: 'tooling', skills: [{ name: 'Tailwind CSS' }, { name: 'Git' }] },
];

export default function Skills() {
  const t = useTranslations('Skills');

  return (
    <section id="skills" className="border-b border-rule py-16 md:py-24">
      <div className="mx-auto max-w-[1360px] px-5 md:px-8">
        <Reveal>
          <SectionMark n="03" />
          <h2 className="display mt-4 text-[min(21vw,7.5rem)] sm:text-[min(10.5vw,9rem)]">{t('title')}</h2>
        </Reveal>

        <div className="mt-10 md:mt-14">
          {GROUPS.map((g, i) => (
            <Reveal key={g.id} delay={i * 60} className="grid gap-3 border-t border-ink py-6 md:grid-cols-12 md:gap-8 md:py-8">
              <h3 className="eyebrow md:col-span-3 md:pt-4">{t(`group_${g.id}`)}</h3>
              <ul className="flex flex-wrap items-baseline gap-y-1 md:col-span-9">
                {g.skills.map((s) => (
                  <li
                    key={s.name}
                    className="display text-[min(13vw,5.8rem)] leading-[0.95] after:mx-[0.22em] after:text-accent after:content-['/'] last:after:content-none"
                  >
                    {s.name}
                    {s.note && (
                      <sup className="ml-1.5 align-super font-mono text-[0.7rem] font-normal normal-case tracking-normal text-ink-2">
                        {t(s.note)}
                      </sup>
                    )}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
