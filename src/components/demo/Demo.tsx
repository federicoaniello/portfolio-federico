'use client';

import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import { useRef, useState, type KeyboardEvent } from 'react';
import Configurator from '../configurator/Configurator';
import PixelSprite from '../ui/PixelSprite';
import SectionHead from '../ui/SectionHead';
import { CAR, CAR_PALETTE, HELMET, HELMET_PALETTE } from '../ui/sprites';

// Only fetched when the visitor opens the tab.
const ArmorConfigurator = dynamic(() => import('../minecraft/ArmorConfigurator'), {
  loading: () => <div className="grid h-64 place-items-center font-pixel text-[0.65rem] uppercase text-px-ink-2">…</div>,
});

const TABS = ['car', 'armor'] as const;
type TabId = (typeof TABS)[number];

export default function Demo() {
  const t = useTranslations('Demo');
  const [tab, setTab] = useState<TabId>('car');
  const refs = useRef<Record<TabId, HTMLButtonElement | null>>({ car: null, armor: null });

  const onKeyDown = (e: KeyboardEvent) => {
    const i = TABS.indexOf(tab);
    let next: TabId | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = TABS[(i + 1) % TABS.length];
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = TABS[(i + TABS.length - 1) % TABS.length];
    if (e.key === 'Home') next = TABS[0];
    if (e.key === 'End') next = TABS[TABS.length - 1];
    if (!next) return;
    e.preventDefault();
    setTab(next);
    refs.current[next]?.focus();
  };

  return (
    <section id="demo" className="py-20 md:py-28">
      <div className="mx-auto max-w-[1360px] px-5 md:px-8">
        <SectionHead n="03" kicker={t('kicker')} title={t('title')} intro={t('intro')} />

        <div role="tablist" aria-label={t('tablist')} onKeyDown={onKeyDown} className="grid gap-5 sm:grid-cols-2">
          {TABS.map((id) => {
            const selected = tab === id;
            return (
              <button
                key={id}
                ref={(el) => {
                  refs.current[id] = el;
                }}
                type="button"
                role="tab"
                id={`demo-tab-${id}`}
                aria-selected={selected}
                aria-controls={`demo-panel-${id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setTab(id)}
                className="px-box px-box-strong flex items-center gap-3 p-4 text-left sm:gap-5 transition-colors hover:bg-px-panel-2 aria-selected:bg-px-yellow aria-selected:text-px-dark md:p-5"
              >
                <span className="grid w-14 shrink-0 place-items-center sm:w-24">
                  {id === 'car' ? (
                    <PixelSprite rows={CAR} palette={CAR_PALETTE} scale={5} className="h-auto w-full max-w-[90px]" />
                  ) : (
                    <PixelSprite rows={HELMET} palette={HELMET_PALETTE} scale={6} className="h-auto w-full max-w-[60px]" />
                  )}
                </span>
                <span className="min-w-0">
                  <span className="px-title block text-[clamp(0.7rem,2vw,0.9rem)] leading-snug">{t(`tabs.${id}.title`)}</span>
                  <span className="mt-2 block text-base leading-snug opacity-90">{t(`tabs.${id}.desc`)}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-8" role="tabpanel" id={`demo-panel-${tab}`} aria-labelledby={`demo-tab-${tab}`}>
          {tab === 'car' ? (
            <div className="px-box px-box-strong">
              <Configurator />
            </div>
          ) : (
            <div className="px-box px-box-strong p-4 md:p-6">
              <ArmorConfigurator />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
