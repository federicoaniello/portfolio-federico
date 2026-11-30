'use client';

import dynamic from 'next/dynamic';
import { useTheme } from 'next-themes';
import { useRef } from 'react';
import { useInView, useReducedMotion, useWebGL } from './ui/hooks';

const Blueprint = dynamic(() => import('./car/Blueprint'), { ssr: false });

/** The lines plan in the hero. Renders nothing heavy until it is near the viewport. */
export default function HeroFigure() {
  const ref = useRef<HTMLDivElement>(null);
  const { inView, everSeen } = useInView(ref, '150px');
  const reduced = useReducedMotion();
  const webgl = useWebGL();
  const { resolvedTheme } = useTheme();
  const dark = resolvedTheme === 'dark';

  return (
    <div ref={ref} className="h-full w-full" aria-hidden>
      {everSeen && webgl && (
        <Blueprint
          ink={dark ? '#ebe8df' : '#151513'}
          accent={dark ? '#ff5a36' : '#d63a1c'}
          active={inView}
          reducedMotion={reduced}
        />
      )}
    </div>
  );
}
