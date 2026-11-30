'use client';

import { Move3d } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { useRef, useState } from 'react';
import type { CarConfig } from '../car/config';
import { VIEWS, type ViewId } from '../car/views';
import { useInView, useReducedMotion, useWebGL } from '../ui/hooks';

const CarStage = dynamic(() => import('../car/CarStage'), { ssr: false });

const VIEW_IDS = Object.keys(VIEWS) as ViewId[];

type Props = {
  config: CarConfig;
  view: ViewId;
  onView: (v: ViewId) => void;
  total: string;
};

export default function Viewport({ config, view, onView, total }: Props) {
  const t = useTranslations('Configurator');
  const ref = useRef<HTMLDivElement>(null);
  const { inView, everSeen } = useInView(ref, '500px');
  const reduced = useReducedMotion();
  const webgl = useWebGL();
  const { resolvedTheme } = useTheme();
  const [ready, setReady] = useState(false);
  const [touched, setTouched] = useState(false);

  return (
    <div
      ref={ref}
      className="relative isolate h-full w-full overflow-hidden border border-rule bg-surface"
      onPointerDown={() => setTouched(true)}
    >
      {everSeen && webgl && (
        <div role="img" aria-label={t('viewport_label')} className="absolute inset-0">
          <CarStage
            config={config}
            view={view}
            dark={resolvedTheme === 'dark'}
            active={inView}
            reducedMotion={reduced}
            onReady={() => setReady(true)}
          />
        </div>
      )}

      {webgl === false && <p className="absolute inset-0 grid place-items-center p-8 text-center text-sm text-ink-2">{t('no_webgl')}</p>}

      <div
        aria-hidden={ready}
        className={`pointer-events-none absolute inset-0 z-10 grid place-items-center bg-surface transition-opacity duration-500 ${
          ready || webgl === false ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="flex w-48 flex-col items-center gap-3">
          <p className="eyebrow">{t('loading')}</p>
          <div className="h-px w-full overflow-hidden bg-rule">
            <div className="h-full w-1/3 animate-[slide_1.1s_ease-in-out_infinite] bg-accent" />
          </div>
        </div>
      </div>

      {/* overlays */}
      <div className="pointer-events-none absolute left-4 top-4 z-20 flex flex-col gap-1 md:left-5 md:top-5">
        <p className="eyebrow !text-ink">FA-01 Berlinetta</p>
        <p className="tnum font-mono text-lg leading-none md:text-xl">{total}</p>
      </div>

      <p
        className={`pointer-events-none absolute right-4 top-4 z-20 hidden items-center gap-2 font-mono text-[0.68rem] uppercase tracking-[0.09em] text-ink-2 transition-opacity duration-500 sm:flex md:right-5 md:top-5 ${
          touched ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <Move3d size={14} strokeWidth={1.5} aria-hidden />
        {t('hint')}
      </p>

      <div className="absolute inset-x-0 bottom-0 z-20 overflow-x-auto border-t border-rule bg-bg/90 [scrollbar-width:none]">
        <div role="group" aria-label={t('viewport_label')} className="flex min-w-max">
          {VIEW_IDS.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={view === id}
              onClick={() => onView(id)}
              className="px-4 py-3 font-mono text-[0.68rem] uppercase tracking-[0.09em] text-ink-2 transition-colors hover:text-ink aria-pressed:bg-ink aria-pressed:text-bg"
            >
              {t(`views.${id}`)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
