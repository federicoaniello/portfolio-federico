'use client';

import { useTranslations } from 'next-intl';
import { CORE_SKILLS, SKILL_GROUPS, type Tier } from '@/data/skills';
import Reveal from './ui/Reveal';
import SectionHead from './ui/SectionHead';

const TIERS: Tier[] = ['core', 'solid', 'basic'];

const chipClass: Record<Tier, string> = {
  core: 'border-2 border-px-dark bg-px-yellow font-semibold text-px-dark',
  solid: 'px-chip',
  basic: 'px-chip border-dashed !text-px-ink-2',
};

export default function Skills() {
  const t = useTranslations('Skills');

  return (
    <section id="skills" className="scroll-mt-4 py-20 md:py-28">
      <div className="mx-auto max-w-[1360px] px-5 md:px-8">
        <SectionHead n="01" kicker={t('kicker')} title={t('title')} intro={t('intro')} />

        {/* headline stack: one cartridge each */}
        <h3 className="px-label mb-5">{t('select')}</h3>
        <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {CORE_SKILLS.map((c, i) => (
            <li key={c.id}>
              <Reveal delay={(i % 4) * 70} className="h-full">
                <div className="px-drop h-full transition-transform duration-150 ease-[steps(2)] hover:-translate-y-1">
                  <article className="px-box px-box-strong flex h-full flex-col">
                    <div className={`flex items-center justify-between gap-3 px-4 py-3.5 ${c.color} ${c.on}`}>
                      <span className="font-pixel text-[1.35rem] leading-none">{c.abbr}</span>
                      <span className="text-right font-pixel text-[0.55rem] uppercase leading-snug">{t(`core.${c.id}.meta`)}</span>
                    </div>
                    <div className="flex flex-1 flex-col gap-3 p-4 pb-5">
                      <h4 className="px-title px-h3">{c.name ?? t(`core.${c.id}.name`)}</h4>
                      <p className="px-text text-[1.05rem] leading-snug">{t(`core.${c.id}.desc`)}</p>
                      <div className="mt-auto pt-2">
                        <div className="mb-1.5 flex justify-between font-pixel text-[0.55rem] uppercase text-px-ink-2">
                          <span>{t('level')}</span>
                          <span className="text-px-ink">
                            {c.level}/10
                          </span>
                        </div>
                        <div className="px-meter" style={{ '--cell': c.meter } as React.CSSProperties} role="img" aria-label={`${t('level')} ${c.level}/10`}>
                          {Array.from({ length: 10 }, (_, k) => (
                            <span key={k} className="px-cell" data-on={k < c.level} />
                          ))}
                        </div>
                      </div>
                    </div>
                  </article>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>

        {/* everything else, by category */}
        <div className="mt-16 flex flex-wrap items-end justify-between gap-x-8 gap-y-4 md:mt-20">
          <h3 className="px-label">{t('inventory')}</h3>
          <ul className="flex flex-wrap gap-x-5 gap-y-3" aria-label={t('legend')}>
            {TIERS.map((tier) => (
              <li key={tier} className="flex items-center gap-2.5">
                <span className={`${chipClass[tier]} !px-2.5 !py-0.5 text-base`}>Aa</span>
                <span className="px-text text-base leading-none">{t(`tier.${tier}`)}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {SKILL_GROUPS.map((g, i) => (
            <Reveal key={g.id} delay={(i % 2) * 70}>
              <section className="px-box px-box-2 h-full p-5 md:p-6" aria-labelledby={`group-${g.id}`}>
                <div className="mb-5 flex items-center justify-between gap-3 border-b-4 border-px-line/40 pb-3">
                  <h4 id={`group-${g.id}`} className="px-title px-h3">
                    {t(`group.${g.id}`)}
                  </h4>
                  <span className="font-pixel text-[0.6rem] text-px-hl">{String(g.skills.length).padStart(2, '0')}</span>
                </div>
                <ul className="flex flex-wrap gap-2.5">
                  {g.skills.map(([name, tier]) => (
                    <li key={name} className={`${chipClass[tier]} text-[1.05rem]`}>
                      {name}
                      <span className="sr-only"> ({t(`tier.${tier}`)})</span>
                    </li>
                  ))}
                </ul>
              </section>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
