'use client';

import type { ReactNode } from 'react';
import type { WheelDesign } from '../car/wheels';

/*
 * Form controls for the configurator. They are native radio inputs (visually hidden) wrapped in
 * labels, so keyboard navigation, screen readers and form semantics come for free.
 */

export type Opt = { id: string; label: string; hex?: string; price?: number };

type Common = {
  name: string;
  options: Opt[];
  value: string;
  onChange: (id: string) => void;
  fmt: (n: number) => string;
};

const priceText = (o: Opt, fmt: (n: number) => string) => (o.price ? `+${fmt(o.price)}` : ' ');

export function Group({ legend, value, children }: { legend: string; value?: string; children: ReactNode }) {
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="mb-3 flex w-full items-baseline justify-between gap-3 p-0">
        <span className="eyebrow">{legend}</span>
        {value && <span className="text-sm font-medium">{value}</span>}
      </legend>
      {children}
    </fieldset>
  );
}

export function Swatches({ name, options, value, onChange, fmt }: Common) {
  return (
    <div className="flex flex-wrap gap-2.5">
      {options.map((o) => (
        <label key={o.id} className="relative cursor-pointer" title={o.price ? `${o.label} ${priceText(o, fmt)}` : o.label}>
          <input
            type="radio"
            name={name}
            value={o.id}
            checked={value === o.id}
            onChange={() => onChange(o.id)}
            className="peer sr-only"
          />
          <span
            className="block size-9 rounded-full border border-rule outline-offset-[3px] transition-transform hover:scale-105 peer-checked:outline peer-checked:outline-2 peer-checked:outline-ink peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-accent"
            style={{ backgroundColor: o.hex }}
          />
          <span className="sr-only">{o.label}</span>
        </label>
      ))}
    </div>
  );
}

export function Segmented({ name, options, value, onChange, fmt }: Common) {
  return (
    <div
      className="grid gap-px border border-rule bg-rule"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((o) => (
        <label key={o.id} className="relative cursor-pointer bg-surface">
          <input
            type="radio"
            name={name}
            value={o.id}
            checked={value === o.id}
            onChange={() => onChange(o.id)}
            className="peer sr-only"
          />
          <span className="flex h-full flex-col gap-0.5 px-3 py-2.5 text-sm transition-colors hover:bg-bg peer-checked:bg-ink peer-checked:text-bg peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:-outline-offset-2 peer-focus-visible:outline-accent">
            <span className="font-medium">{o.label}</span>
            <span className="tnum font-mono text-[0.64rem] opacity-70">{priceText(o, fmt)}</span>
          </span>
        </label>
      ))}
    </div>
  );
}

export function OptionRows({ name, options, value, onChange, fmt }: Common) {
  return (
    <div className="flex flex-col divide-y divide-rule border border-rule">
      {options.map((o) => (
        <label key={o.id} className="relative cursor-pointer bg-surface">
          <input
            type="radio"
            name={name}
            value={o.id}
            checked={value === o.id}
            onChange={() => onChange(o.id)}
            className="peer sr-only"
          />
          <span className="flex items-baseline justify-between gap-4 px-3.5 py-3 text-sm transition-colors hover:bg-bg peer-checked:bg-ink peer-checked:text-bg peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:-outline-offset-2 peer-focus-visible:outline-accent">
            <span className="font-medium">{o.label}</span>
            <span className="tnum font-mono text-xs opacity-80">{o.price ? priceText(o, fmt) : '—'}</span>
          </span>
        </label>
      ))}
    </div>
  );
}

/* ----------------------------- wheel tiles -------------------------------- */

const TAU = Math.PI * 2;
const pt = (r: number, a: number) => `${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`;

function WheelIcon({ design }: { design: WheelDesign }) {
  const lines: string[] = [];
  if (design === 'star') {
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU - Math.PI / 2;
      lines.push(`M${pt(7, a)} L${pt(20, a)}`, `M${pt(20, a)} L${pt(34, a + 0.21)}`, `M${pt(20, a)} L${pt(34, a - 0.21)}`);
    }
  } else if (design === 'twin') {
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * TAU - Math.PI / 2;
      lines.push(`M${pt(7, a - 0.13)} L${pt(34, a - 0.08)}`, `M${pt(7, a + 0.13)} L${pt(34, a + 0.08)}`);
    }
  } else if (design === 'mesh') {
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * TAU;
      lines.push(`M${pt(9, a)} L${pt(34, a + 0.46)}`, `M${pt(9, a)} L${pt(34, a - 0.46)}`);
    }
  } else {
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU;
      lines.push(`M${pt(15, a)} L${pt(27, a + 0.2)}`);
    }
  }
  return (
    <svg viewBox="-46 -46 92 92" className="size-12 shrink-0 sm:size-14" fill="none" stroke="currentColor" aria-hidden>
      <circle r="44" strokeWidth="3.4" />
      <circle r="35" strokeWidth="1.4" opacity="0.6" />
      {design === 'aero' && <circle r="34" strokeWidth="0" fill="currentColor" opacity="0.1" />}
      <path d={lines.join(' ')} strokeWidth={design === 'mesh' ? 1.1 : design === 'aero' ? 2.4 : 2.6} strokeLinecap="round" />
      <circle r="5" strokeWidth="2" />
    </svg>
  );
}

export function WheelTiles({ name, options, value, onChange, fmt }: Common) {
  return (
    <div className="grid grid-cols-2 gap-px border border-rule bg-rule">
      {options.map((o) => (
        <label key={o.id} className="relative cursor-pointer bg-surface">
          <input
            type="radio"
            name={name}
            value={o.id}
            checked={value === o.id}
            onChange={() => onChange(o.id)}
            className="peer sr-only"
          />
          <span className="flex h-full items-center gap-3 p-3 transition-colors hover:bg-bg peer-checked:bg-ink peer-checked:text-bg peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:-outline-offset-2 peer-focus-visible:outline-accent">
            <WheelIcon design={o.id as WheelDesign} />
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="hyphens-auto break-words text-sm font-medium leading-tight">{o.label}</span>
              <span className="tnum font-mono text-[0.64rem] opacity-70">{priceText(o, fmt)}</span>
            </span>
          </span>
        </label>
      ))}
    </div>
  );
}
