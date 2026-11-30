'use client';

import { useTranslations } from 'next-intl';
import HeroFigure from './HeroFigure';

// Dimensions of the modelled car, taken from the geometry itself (src/components/car/dims.ts).
const SPECS = [
  ['length', '4 620'],
  ['width', '1 980'],
  ['height', '1 150'],
  ['wheelbase', '2 650'],
] as const;

export default function Hero() {
  const t = useTranslations('Hero');

  return (
    <section id="home" className="relative border-b border-rule pb-10 pt-20 md:pb-14 md:pt-24">
      <div className="mx-auto max-w-[1360px] px-5 md:px-8">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-ink pt-3">
          <p className="eyebrow !text-ink">{t('subtitle')}</p>
          <p className="eyebrow flex items-center gap-2">
            <span aria-hidden className="block size-1.5 rounded-full bg-accent" />
            {t('availability')}
          </p>
        </div>

        <h1 className="display mt-4 text-[min(30vw,9rem)] leading-[0.8] sm:text-[min(15.6vw,14.6rem)]">
          <span className="block sm:inline">Federico</span> <span className="block sm:inline">Aniello</span>
        </h1>

        <div className="mt-8 grid gap-8 lg:mt-10 lg:grid-cols-12 lg:gap-10">
          <div className="flex flex-col justify-between gap-8 lg:col-span-5">
            <p className="max-w-md text-[1.08rem] leading-relaxed text-ink-2">{t('description')}</p>
            <div className="flex flex-wrap gap-3">
              <a href="#configurator" className="btn btn-accent">
                {t('configure_button')}
                <span aria-hidden>↓</span>
              </a>
              <a href="#contact" className="btn">
                {t('contact_button')}
              </a>
            </div>
          </div>

          <figure className="lg:col-span-7">
            <div className="h-[clamp(220px,42vw,420px)] border-b border-rule">
              <HeroFigure />
            </div>
            <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
              <span className="eyebrow">{t('caption')}</span>
              <dl className="flex flex-wrap gap-x-5 gap-y-1">
                {SPECS.map(([key, value]) => (
                  <div key={key} className="flex items-baseline gap-1.5">
                    <dt className="eyebrow">{t(key)}</dt>
                    <dd className="tnum font-mono text-[0.72rem] text-ink">{value} mm</dd>
                  </div>
                ))}
              </dl>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
