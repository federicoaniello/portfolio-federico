'use client';

import { useTranslations } from 'next-intl';
import { EDILPORTALE, EXPRIVIA, MIGRATIONS, PROJECTS, type MetricKey } from '@/data/experience';
import PixelSprite from './ui/PixelSprite';
import Reveal from './ui/Reveal';
import SectionHead from './ui/SectionHead';
import { COIN, COIN_PALETTE } from './ui/sprites';

type Metrics = ReadonlyArray<readonly [value: string, key: MetricKey]>;

function Bullets({ items }: { items: string[] }) {
  return (
    <ul className="mt-5 flex flex-col gap-3">
      {items.map((b) => (
        <li key={b} className="px-text relative pl-6 text-[1.05rem] leading-snug before:absolute before:left-0 before:top-[0.5em] before:size-2.5 before:bg-px-hl">
          {b}
        </li>
      ))}
    </ul>
  );
}

function Stack({ items, label }: { items: string[]; label: string }) {
  return (
    <div className="mt-6">
      <p className="px-label mb-2.5">{label}</p>
      <ul className="flex flex-wrap gap-2">
        {items.map((s) => (
          <li key={s} className="px-chip">
            {s}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Experience() {
  const t = useTranslations('Experience');
  const c = useTranslations('Common');

  const period = (start: string, end: string | null) => `${start} – ${end ?? c('present')}`;

  const metricRow = (metrics: Metrics) =>
    metrics.length > 0 && (
      <dl className="mt-6 flex flex-wrap gap-3">
        {metrics.map(([value, key]) => (
          <div key={key} className="flex items-baseline gap-2.5 border-4 border-px-line bg-px-panel px-3 py-2">
            <dd className="font-pixel text-sm leading-none text-px-hl">{value}</dd>
            <dt className="px-text text-base leading-none">{t(`metrics.${key}`)}</dt>
          </div>
        ))}
      </dl>
    );

  const Status = ({ active }: { active: boolean }) =>
    active ? (
      <span className="flex items-center gap-2 bg-px-lime px-2.5 py-1.5 font-pixel text-[0.55rem] uppercase leading-none text-px-dark">
        <span aria-hidden className="block size-2 animate-[px-blink_1s_steps(1)_infinite] bg-px-dark" />
        {t('status.progress')}
      </span>
    ) : (
      <span className="flex items-center gap-2 border-2 border-px-line px-2.5 py-1 font-pixel text-[0.55rem] uppercase leading-none text-px-ink-2">
        <PixelSprite rows={COIN} palette={COIN_PALETTE} scale={2} />
        {t('status.done')}
      </span>
    );

  return (
    <section id="experience" className="border-y-4 border-px-line bg-px-bg-2 py-20 md:py-28">
      <div className="mx-auto max-w-[1360px] px-5 md:px-8">
        <SectionHead n="02" kicker={t('kicker')} title={t('title')} intro={t('intro')} />

        {/* the four migrations the CV leads with */}
        <h3 className="px-label mb-5">{t('levelups')}</h3>
        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {MIGRATIONS.map(([from, to], i) => (
            <li key={from}>
              <Reveal delay={i * 70} className="h-full">
                <div className="px-box px-box-strong flex h-full flex-col gap-3 p-4">
                  <p className="font-pixel text-[0.55rem] uppercase text-px-hl">{t('levelup_tag')}</p>
                  <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[1.15rem] leading-tight text-px-ink">
                    <span className="text-px-ink-2 line-through decoration-2">{from}</span>
                    <span aria-hidden className="px-arrow text-px-hl" />
                    <span className="sr-only">→</span>
                    <strong className="font-semibold">{to}</strong>
                  </p>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>

        {/* Edilportale */}
        <Reveal className="mt-16 md:mt-20">
          <div className="px-box px-box-strong flex flex-wrap items-end justify-between gap-x-8 gap-y-4 bg-px-yellow p-5 text-px-dark md:p-6">
            <div>
              <h3 className="px-title px-h3 !text-[clamp(0.85rem,2.6vw,1.2rem)]">{EDILPORTALE.name}</h3>
              <p className="mt-3 text-lg leading-tight">{t('role_edilportale')}</p>
            </div>
            <div className="text-right">
              <p className="font-pixel text-[0.6rem] uppercase">{period(EDILPORTALE.start, EDILPORTALE.end)}</p>
              <p className="mt-2 text-base leading-tight">{EDILPORTALE.products}</p>
            </div>
          </div>
        </Reveal>

        <ol className="relative mt-8 flex flex-col gap-8 border-l-4 border-dashed border-px-line/60 pl-5 [--pl:1.25rem] md:ml-3 md:pl-10 md:[--pl:2.5rem]">
          {PROJECTS.map((p) => (
            <li key={p.id} className="relative">
              <span
                aria-hidden
                className="absolute top-7 size-4 border-4 border-px-black bg-px-yellow"
                style={{ left: 'calc(var(--pl) * -1 - 10px)' }}
              />
              <Reveal>
                <article className="px-box px-box-2 p-5 md:p-7">
                  <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
                    <div className="min-w-0">
                      <p className="px-label text-px-hl-2">{period(p.start, p.end)}</p>
                      <h4 className="px-title px-h3 mt-3 !text-[clamp(0.8rem,2.4vw,1.05rem)]">{p.name}</h4>
                      <p className="px-text mt-2 text-lg leading-snug !text-px-ink">{t(`projects.${p.id}.tagline`)}</p>
                    </div>
                    <Status active={p.end === null} />
                  </header>
                  <Bullets items={t.raw(`projects.${p.id}.bullets`) as string[]} />
                  {metricRow(p.metrics)}
                  <Stack items={p.stack} label={t('stack')} />
                </article>
              </Reveal>
            </li>
          ))}
        </ol>

        {/* Exprivia */}
        <Reveal className="mt-16 md:mt-20">
          <div className="px-box px-box-strong flex flex-wrap items-end justify-between gap-x-8 gap-y-4 bg-px-sky p-5 text-px-dark md:p-6">
            <div>
              <h3 className="px-title px-h3 !text-[clamp(0.85rem,2.6vw,1.2rem)]">{EXPRIVIA.name}</h3>
              <p className="mt-3 text-lg leading-tight">{EXPRIVIA.place}</p>
            </div>
            <div className="text-right">
              <p className="font-pixel text-[0.6rem] uppercase">{t('clients')}</p>
              <p className="mt-2 text-base leading-tight">{EXPRIVIA.clients}</p>
            </div>
          </div>
        </Reveal>

        <ol className="relative mt-8 flex flex-col gap-8 border-l-4 border-dashed border-px-line/60 pl-5 [--pl:1.25rem] md:ml-3 md:pl-10 md:[--pl:2.5rem]">
          {EXPRIVIA.roles.map((r) => (
            <li key={r.id} className="relative">
              <span
                aria-hidden
                className="absolute top-7 size-4 border-4 border-px-black bg-px-sky"
                style={{ left: 'calc(var(--pl) * -1 - 10px)' }}
              />
              <Reveal>
                <article className="px-box px-box-2 p-5 md:p-7">
                  <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
                    <div className="min-w-0">
                      <p className="px-label text-px-hl-2">{period(r.start, r.end)}</p>
                      <h4 className="px-title px-h3 mt-3 !text-[clamp(0.8rem,2.4vw,1.05rem)]">{t(`roles.${r.id}.title`)}</h4>
                    </div>
                    <Status active={false} />
                  </header>
                  <Bullets items={t.raw(`roles.${r.id}.bullets`) as string[]} />
                  {metricRow(r.metrics)}
                  <Stack items={r.stack} label={t('stack')} />
                </article>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
