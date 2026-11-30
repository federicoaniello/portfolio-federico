'use client';

import { animate, AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CATALOG,
  DEFAULT_CONFIG,
  decodeConfig,
  encodeConfig,
  performance as carPerformance,
  priceBreakdown,
  type CarConfig,
  type ConfigKey,
} from '../car/config';
import type { ViewId } from '../car/views';
import Reveal from '../ui/Reveal';
import SectionMark from '../ui/SectionMark';
import { useReducedMotion, useSearchString } from '../ui/hooks';
import { Group, OptionRows, Segmented, Swatches, WheelTiles, type Opt } from './controls';
import Viewport from './Viewport';

const INTL_LOCALE: Record<string, string> = { en: 'en-IE', it: 'it-IT', de: 'de-DE', ru: 'ru-RU', zh: 'zh-CN' };

/** Which camera angle best shows the option that was just changed. */
const VIEW_FOR: Record<ConfigKey, ViewId> = {
  paint: 'hero',
  finish: 'hero',
  stripe: 'hero',
  stripeColor: 'hero',
  wheel: 'wheel',
  rim: 'wheel',
  caliper: 'wheel',
  front: 'front',
  wing: 'wing',
};

function useAnimatedNumber(target: number, instant: boolean) {
  const [value, setValue] = useState(target);
  const current = useRef(target);
  useEffect(() => {
    const controls = animate(current.current, target, {
      duration: instant ? 0 : 0.5,
      ease: [0.2, 0.7, 0.2, 1],
      onUpdate: (v) => {
        current.current = v;
        setValue(v);
      },
    });
    return () => controls.stop();
  }, [target, instant]);
  return value;
}

function Block({ n, title, children }: { n: string; title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-rule px-5 py-6 md:px-6">
      <h3 className="eyebrow mb-5 flex gap-3">
        <span className="tnum text-accent">{n}</span>
        {title}
      </h3>
      <div className="flex flex-col gap-6">{children}</div>
    </section>
  );
}

export default function Configurator() {
  const t = useTranslations('Configurator');
  const locale = useLocale();
  const reduced = useReducedMotion();
  const search = useSearchString();

  // The URL's ?cfg= seeds the build; once the visitor edits, local state takes over.
  const fromUrl = useMemo(() => decodeConfig(new URLSearchParams(search).get('cfg')), [search]);
  const [edited, setEdited] = useState<CarConfig | null>(null);
  const config = edited ?? fromUrl;

  const [view, setView] = useState<ViewId>('hero');
  const [reserved, setReserved] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(id);
  }, [copied]);

  const money = useMemo(() => {
    const f = new Intl.NumberFormat(INTL_LOCALE[locale] ?? 'en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
    return (n: number) => f.format(n);
  }, [locale]);
  const integer = useMemo(() => new Intl.NumberFormat(INTL_LOCALE[locale] ?? 'en-IE'), [locale]);
  const oneDecimal = useMemo(
    () => new Intl.NumberFormat(INTL_LOCALE[locale] ?? 'en-IE', { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
    [locale],
  );

  const code = encodeConfig(config);
  const { lines, total } = priceBreakdown(config);
  const perf = carPerformance(config);
  const animatedTotal = useAnimatedNumber(total, reduced);

  const writeUrl = useCallback((next: CarConfig) => {
    const url = new URL(window.location.href);
    if (encodeConfig(next) === encodeConfig(DEFAULT_CONFIG)) url.searchParams.delete('cfg');
    else url.searchParams.set('cfg', encodeConfig(next));
    url.hash = 'configurator';
    window.history.replaceState(null, '', url);
  }, []);

  const set = useCallback(
    <K extends ConfigKey>(key: K, id: string) => {
      const next = { ...config, [key]: id } as CarConfig;
      setEdited(next);
      setView(VIEW_FOR[key]);
      setReserved(false);
      writeUrl(next);
    },
    [config, writeUrl],
  );

  const reset = () => {
    setEdited(DEFAULT_CONFIG);
    setView('hero');
    setReserved(false);
    writeUrl(DEFAULT_CONFIG);
  };

  const copyLink = async () => {
    const url = new URL(window.location.href);
    url.searchParams.set('cfg', code);
    url.hash = 'configurator';
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopied(true);
    } catch {
      // Clipboard unavailable (insecure context): the address bar already holds the link.
    }
  };

  const opts = (key: ConfigKey): Opt[] =>
    (CATALOG[key] as ReadonlyArray<{ id: string; hex?: string; price?: number }>).map((o) => ({
      id: o.id,
      hex: o.hex,
      price: o.price,
      label: t(`options.${key}.${o.id}`),
    }));
  const label = (key: ConfigKey) => t(`options.${key}.${config[key]}`);
  const common = (key: ConfigKey) => ({ name: key, options: opts(key), value: config[key] as string, onChange: (id: string) => set(key, id), fmt: money });

  const priced = lines.filter((l) => l.price > 0);
  const u = (k: 'kmh' | 'kg' | 's') => t(`units.${k}`);

  return (
    <section id="configurator" className="border-b border-rule py-16 md:py-24">
      <div className="mx-auto max-w-[1360px] px-5 md:px-8">
        <Reveal className="mb-10 grid gap-6 md:mb-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <SectionMark n="01" label={t('kicker')} />
            <h2 className="display mt-4 text-[min(21vw,7.5rem)] sm:text-[min(10.5vw,9rem)]">{t('title')}</h2>
          </div>
          <p className="max-w-lg leading-relaxed text-ink-2 lg:col-span-5">{t('intro')}</p>
        </Reveal>

        <div className="grid gap-5 lg:grid-cols-12 lg:items-start lg:gap-6">
          <div className="sticky top-14 z-10 h-[40svh] min-h-[270px] lg:top-20 lg:col-span-7 lg:h-[min(calc(100svh-6.5rem),780px)] xl:col-span-8">
            <Viewport config={config} view={view} onView={setView} total={money(animatedTotal)} />
          </div>

          {/* purchase box */}
          <div className="border border-rule bg-surface lg:col-span-5 xl:col-span-4">
            <div className="px-5 pb-6 pt-5 md:px-6">
              <p className="eyebrow">{t('tagline')}</p>
              <h3 className="display mt-2 text-5xl">FA-01 Berlinetta</h3>
              <div className="mt-5 flex items-end justify-between gap-4">
                <div>
                  <p className="eyebrow">{t('from')}</p>
                  <p className="tnum font-mono text-sm text-ink-2">{money(priceBreakdown(DEFAULT_CONFIG).total)}</p>
                </div>
                <div className="text-right">
                  <p className="eyebrow">{t('total')}</p>
                  <p className="tnum font-mono text-2xl leading-none" aria-live="polite">
                    {money(animatedTotal)}
                  </p>
                </div>
              </div>
            </div>

            <Block n="01" title={t('sections.exterior')}>
              <Group legend={t('groups.paint')} value={label('paint')}>
                <Swatches {...common('paint')} />
              </Group>
              <Group legend={t('groups.finish')}>
                <Segmented {...common('finish')} />
              </Group>
              <Group legend={t('groups.stripe')}>
                <Segmented {...common('stripe')} />
              </Group>
              {config.stripe !== 'none' && (
                <Group legend={t('groups.stripeColor')} value={label('stripeColor')}>
                  <Swatches {...common('stripeColor')} />
                </Group>
              )}
            </Block>

            <Block n="02" title={t('sections.wheels')}>
              <Group legend={t('groups.wheel')}>
                <WheelTiles {...common('wheel')} />
              </Group>
              <Group legend={t('groups.rim')} value={label('rim')}>
                <Swatches {...common('rim')} />
              </Group>
              <Group legend={t('groups.caliper')} value={label('caliper')}>
                <Swatches {...common('caliper')} />
              </Group>
            </Block>

            <Block n="03" title={t('sections.aero')}>
              <Group legend={t('groups.front')}>
                <OptionRows {...common('front')} />
              </Group>
              <Group legend={t('groups.wing')}>
                <OptionRows {...common('wing')} />
              </Group>
            </Block>

            <Block n="04" title={t('summary')}>
              <dl className="grid grid-cols-2 gap-px border border-rule bg-rule">
                {[
                  [t('specs.zero_hundred'), `${oneDecimal.format(perf.zeroToHundred)} ${u('s')}`],
                  [t('specs.top_speed'), `${integer.format(perf.topSpeed)} ${u('kmh')}`],
                  [t('specs.downforce'), `${integer.format(perf.downforce)} ${u('kg')}`],
                  [t('specs.weight'), `${integer.format(perf.weight)} ${u('kg')}`],
                ].map(([k, v]) => (
                  <div key={k} className="flex flex-col gap-1.5 bg-surface p-3">
                    <dt className="eyebrow">{k}</dt>
                    <dd className="tnum font-display text-3xl font-bold leading-none">{v}</dd>
                  </div>
                ))}
              </dl>
              <p className="-mt-3 font-mono text-[0.64rem] uppercase tracking-[0.08em] text-ink-2">{t('spec_note')}</p>

              <dl className="flex flex-col text-sm">
                <div className="flex justify-between gap-4 py-2">
                  <dt className="text-ink-2">{t('base')}</dt>
                  <dd className="tnum font-mono">{money(priceBreakdown(DEFAULT_CONFIG).total)}</dd>
                </div>
                {priced.map((l) => (
                  <div key={l.key} className="flex justify-between gap-4 border-t border-rule py-2">
                    <dt className="text-ink-2">
                      <span className="eyebrow mr-2">{t(`groups.${l.key}`)}</span>
                      {t(`options.${l.key}.${l.id}`)}
                    </dt>
                    <dd className="tnum font-mono">+{money(l.price)}</dd>
                  </div>
                ))}
                <div className="flex items-baseline justify-between gap-4 border-t border-ink py-3">
                  <dt className="font-medium">{t('total')}</dt>
                  <dd className="tnum font-mono text-xl">{money(total)}</dd>
                </div>
              </dl>

              <AnimatePresence mode="wait" initial={false}>
                {reserved ? (
                  <motion.div
                    key="reserved"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: reduced ? 0 : 0.22 }}
                    className="flex flex-col gap-4 border border-ink p-4"
                    role="status"
                  >
                    <p className="flex items-center gap-2 font-display text-2xl font-bold uppercase leading-none">
                      <Check size={18} strokeWidth={2.4} className="text-accent" aria-hidden />
                      {t('reserved_title')}
                    </p>
                    <p className="text-sm leading-relaxed text-ink-2">{t('reserved_text')}</p>
                    <p className="eyebrow">
                      {t('code')} <span className="tnum ml-1 break-all text-ink">{code}</span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <a href="#contact" className="btn btn-accent grow">
                        {t('discuss')} <span aria-hidden>→</span>
                      </a>
                      <button type="button" onClick={copyLink} className="btn grow">
                        {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
                        {copied ? t('link_copied') : t('copy_link')}
                      </button>
                      <button type="button" onClick={() => setReserved(false)} className="btn">
                        {t('close')}
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="actions"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: reduced ? 0 : 0.15 }}
                    className="flex flex-col gap-3"
                  >
                    <button type="button" onClick={() => setReserved(true)} className="btn btn-accent w-full !py-4">
                      {t('reserve')} <span aria-hidden>→</span>
                    </button>
                    <div className="grid grid-cols-2 gap-3">
                      <button type="button" onClick={copyLink} className="btn">
                        {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
                        {copied ? t('link_copied') : t('copy_link')}
                      </button>
                      <button type="button" onClick={reset} className="btn">
                        <RotateCcw size={14} aria-hidden />
                        {t('reset')}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <p className="font-mono text-[0.64rem] uppercase leading-relaxed tracking-[0.08em] text-ink-2">{t('demo_note')}</p>
            </Block>
          </div>
        </div>
      </div>
    </section>
  );
}
