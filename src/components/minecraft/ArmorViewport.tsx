'use client';

import { Move3d } from 'lucide-react';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { useId, useRef, useState } from 'react';
import { useInView, useReducedMotion, useWebGL } from '../ui/hooks';
import type { Equipment, Pose } from './data';

const ArmorStage = dynamic(() => import('./ArmorStage'), { ssr: false });

export const FOCUS_RING =
  'has-[:focus-visible]:outline has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-px-hl';

const POSES: Pose[] = ['idle', 'walk'];

type Props = {
  equipment: Equipment;
  dye: string;
  pose: Pose;
  onPose: (p: Pose) => void;
};

export default function ArmorViewport({ equipment, dye, pose, onPose }: Props) {
  const t = useTranslations('Armor');
  const ref = useRef<HTMLDivElement>(null);
  const name = useId();
  const { inView, everSeen } = useInView(ref, '500px');
  const reduced = useReducedMotion();
  const webgl = useWebGL();
  const { resolvedTheme } = useTheme();
  const [ready, setReady] = useState(false);
  const [touched, setTouched] = useState(false);

  return (
    <div
      ref={ref}
      className="px-box relative isolate h-full w-full overflow-hidden bg-linear-to-b from-px-bg to-px-panel-2"
      onPointerDown={() => setTouched(true)}
    >
      {everSeen && webgl && (
        <div role="img" aria-label={t('viewport_label')} className="absolute inset-0">
          <ArmorStage
            equipment={equipment}
            dye={dye}
            pose={pose}
            dark={resolvedTheme === 'dark'}
            active={inView}
            reducedMotion={reduced}
            onReady={() => setReady(true)}
          />
        </div>
      )}

      {webgl === false && (
        <p className="absolute inset-0 z-10 grid place-items-center p-8 text-center text-lg text-px-ink">{t('no_webgl')}</p>
      )}

      <div
        aria-hidden={ready}
        className={`pointer-events-none absolute inset-0 z-10 grid place-items-center bg-px-panel transition-opacity duration-300 ${
          ready || webgl === false ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="flex w-52 flex-col items-center gap-3">
          <p className="px-label [:lang(zh)_&]:!text-[0.8rem]">{t('loading')}</p>
          <div className="h-3 w-full overflow-hidden border-2 border-px-line">
            <div className="h-full w-1/3 animate-[slide_1.1s_steps(8)_infinite] bg-px-lime" />
          </div>
        </div>
      </div>

      <p className="pointer-events-none absolute left-4 top-4 z-20 bg-px-dark px-2 py-1.5 font-pixel text-[0.6rem] uppercase text-px-white [:lang(zh)_&]:!text-[0.8rem]">
        {t('title')}
      </p>

      <p
        className={`pointer-events-none absolute right-4 top-4 z-20 hidden items-center gap-2 bg-px-dark px-2 py-1.5 font-pixel text-[0.55rem] uppercase text-px-white [:lang(zh)_&]:!text-[0.8rem] transition-opacity duration-500 sm:flex ${
          touched ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <Move3d size={12} strokeWidth={2} aria-hidden />
        {t('hint')}
      </p>

      <fieldset className="absolute bottom-4 left-4 z-20 m-0 flex min-w-0 gap-2 border-0 p-0">
        <legend className="sr-only">{t('pose')}</legend>
        {POSES.map((p) => (
          <label key={p} className={`relative block cursor-pointer ${FOCUS_RING}`}>
            <input type="radio" name={name} value={p} checked={pose === p} onChange={() => onPose(p)} className="peer sr-only" />
            <span className="px-btn px-btn-ghost !px-3 !py-2.5 !text-[0.55rem] [:lang(zh)_&]:!text-[0.8rem] peer-checked:[--px-btn-bg:var(--color-px-yellow)] peer-checked:text-px-dark peer-checked:border-px-dark">
              {t(`poses.${p}`)}
            </span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}
