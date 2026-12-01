'use client';

import { useTranslations } from 'next-intl';
import { CORE_SKILLS, TICKER } from '@/data/skills';
import PixelSprite from './ui/PixelSprite';
import {
  DEV,
  DEV_PALETTE,
  FLASK,
  FLASK_PALETTE,
  GEM,
  GEM_PALETTE,
  HEART,
  HEART_PALETTE,
  STAR,
  STAR_PALETTE,
} from './ui/sprites';

/** The skills shown as bars on the character sheet. */
const SHEET: Array<(typeof CORE_SKILLS)[number]['id']> = ['vue', 'ts', 'angular', 'tailwind', 'testing', 'arch'];

const STATS = [
  { key: 'years', value: '5+', sprite: STAR, palette: STAR_PALETTE },
  { key: 'products', value: '5', sprite: HEART, palette: HEART_PALETTE },
  { key: 'tests', value: '270', sprite: FLASK, palette: FLASK_PALETTE },
  { key: 'migrations', value: '4', sprite: GEM, palette: GEM_PALETTE },
] as const;

export default function Hero() {
  const t = useTranslations('Hero');
  const s = useTranslations('Skills');
  const role = t('role');

  return (
    <section id="home" className="relative pt-24 md:pt-28">
      <div className="mx-auto max-w-[1360px] px-5 md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b-4 border-px-line/50 pb-4">
          <p className="px-label flex items-center gap-3 !text-px-ink">
            <span className="bg-px-red px-2 py-1.5 text-white">1UP</span>
            {t('hud_player')}
          </p>
          <p className="px-label flex items-center gap-3">
            <span aria-hidden className="block size-3 animate-[px-blink_1s_steps(1)_infinite] bg-px-lime" />
            {t('availability')}
          </p>
        </div>

        <div className="mt-8 grid gap-10 lg:mt-12 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col lg:col-span-7">
            <h1 className="px-title px-h1">
              <span className="block">Federico</span>
              <span className="block text-px-hl">Aniello</span>
            </h1>

            <p
              className="mt-7 flex items-center font-pixel text-[clamp(0.62rem,2.6vw,0.95rem)] uppercase leading-relaxed"
              aria-label={`${role}. ${t('stack')}`}
            >
              <span aria-hidden className="mr-3 text-px-lime">
                &gt;
              </span>
              <span aria-hidden className="px-type" style={{ '--ch': role.length } as React.CSSProperties}>
                {role}
              </span>
              <span aria-hidden className="px-cursor text-px-lime" />
            </p>
            <p className="mt-3 font-pixel text-[clamp(0.62rem,2.4vw,0.85rem)] uppercase leading-relaxed text-px-hl-2">{t('stack')}</p>

            <p className="px-text mt-7 max-w-2xl text-[1.2rem] !text-px-ink">{t('description')}</p>

            <div className="mt-9 flex flex-wrap gap-4">
              <a href="#skills" className="px-btn">
                <span aria-hidden className="px-arrow" />
                {t('cta_skills')}
              </a>
              <a href="#demo" className="px-btn px-btn-sky">
                {t('cta_demo')}
              </a>
              <a href="#contact" className="px-btn px-btn-ghost">
                {t('cta_contact')}
              </a>
            </div>
          </div>

          {/* character sheet */}
          <div className="lg:col-span-5">
            <div className="px-drop">
              <div className="px-box px-box-strong px-raised">
                <div className="flex items-center justify-between gap-3 bg-px-yellow px-4 py-2.5 text-px-dark">
                  <h2 className="px-label !text-px-dark">{t('sheet_title')}</h2>
                  <span className="px-label !text-px-dark">LV {t('sheet_level_value')}</span>
                </div>

                <div className="flex gap-5 p-5">
                  <div className="shrink-0 animate-[px-bob_1s_steps(1)_infinite] self-end motion-reduce:animate-none">
                    <PixelSprite rows={DEV} palette={DEV_PALETTE} scale={6} className="h-[108px] w-24 sm:h-[126px] sm:w-28" />
                  </div>
                  <dl className="grid min-w-0 flex-1 content-start gap-x-3 gap-y-2 text-lg leading-tight">
                    <div>
                      <dt className="px-label">{t('sheet_class')}</dt>
                      <dd className="mt-1 text-px-ink">{t('sheet_class_value')}</dd>
                    </div>
                    <div>
                      <dt className="px-label">{t('sheet_guild')}</dt>
                      <dd className="mt-1 text-px-ink">Edilportale S.p.A.</dd>
                    </div>
                    <div>
                      <dt className="px-label">{t('sheet_main')}</dt>
                      <dd className="mt-1 text-px-hl">Vue.js 3 · TypeScript</dd>
                    </div>
                  </dl>
                </div>

                <div className="border-t-4 border-px-line/50 p-5">
                  <h3 className="px-label mb-4">{t('sheet_skills')}</h3>
                  <ul className="flex flex-col gap-3.5">
                    {SHEET.map((id, row) => {
                      const skill = CORE_SKILLS.find((c) => c.id === id)!;
                      return (
                        <li key={id}>
                          <div className="mb-1.5 flex items-baseline justify-between gap-3">
                            <span className="font-pixel text-[0.6rem] uppercase leading-snug text-px-ink">{skill.name ?? s(`core.${id}.name`)}</span>
                            <span className="font-pixel text-[0.55rem] text-px-ink-2">
                              {String(skill.level).padStart(2, '0')}/10
                            </span>
                          </div>
                          <div className="px-meter px-meter-anim" style={{ '--cell': skill.meter } as React.CSSProperties} aria-hidden>
                            {Array.from({ length: 10 }, (_, i) => (
                              <span
                                key={i}
                                className="px-cell"
                                data-on={i < skill.level}
                                style={{ '--d': `${row * 90 + i * 45 + 400}ms` } as React.CSSProperties}
                              />
                            ))}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* numbers from the CV */}
        <dl className="mt-12 grid grid-cols-2 gap-4 md:mt-16 md:grid-cols-4 md:gap-5">
          {STATS.map(({ key, value, sprite, palette }) => (
            <div key={key} className="px-box px-box-2 flex items-center gap-4 p-4 md:p-5">
              <PixelSprite rows={sprite} palette={palette} scale={5} />
              <div className="min-w-0">
                <dd className="font-pixel text-[clamp(1.2rem,3vw,1.9rem)] leading-none text-px-ink">{value}</dd>
                <dt className="px-text mt-2 text-base leading-tight">{t(`stats.${key}`)}</dt>
              </div>
            </div>
          ))}
        </dl>
      </div>

      {/* ticker */}
      <div className="mt-12 overflow-hidden border-y-4 border-px-line bg-px-bg-2 md:mt-16" aria-hidden>
        <div className="px-marquee">
          {[0, 1].map((copy) => (
            <ul key={copy} className={`flex shrink-0 items-center ${copy ? 'px-marquee-dup' : ''}`}>
              {TICKER.map((name) => (
                <li key={name} className="flex items-center gap-5 pr-5 font-pixel text-[0.7rem] uppercase leading-none text-px-ink">
                  <span className="py-5">{name}</span>
                  <PixelSprite rows={STAR} palette={STAR_PALETTE} scale={2} />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      <div className="px-ground" aria-hidden />
    </section>
  );
}
