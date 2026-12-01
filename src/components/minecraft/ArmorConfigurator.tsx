'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useId, useMemo, useState } from 'react';
import ArmorViewport, { FOCUS_RING } from './ArmorViewport';
import {
  computeStats,
  DEFAULT_EQUIPMENT,
  DYES,
  EMPTY_EQUIPMENT,
  MATERIALS,
  MAX_ARMOR,
  NATURAL_DYE,
  PRESETS,
  SLOTS,
  type Equipment,
  type MaterialId,
  type Pose,
  type PresetId,
  type Slot,
} from './data';
import { ArmorPoints, ItemIcon } from './sprites';

const INTL_LOCALE: Record<string, string> = { en: 'en-IE', it: 'it-IT', de: 'de-DE', ru: 'ru-RU', zh: 'zh-CN' };
const PRESET_IDS = Object.keys(PRESETS) as PresetId[];

function randomEquipment(): Equipment {
  const pick = () => MATERIALS[Math.floor(Math.random() * MATERIALS.length)];
  return { head: pick(), chest: pick(), legs: pick(), feet: pick() };
}

function Panel({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <section className="px-box px-raised flex flex-col gap-5 p-4 md:p-5">
      {title && <h3 className="px-label !text-px-ink [:lang(zh)_&]:!text-[0.8rem]">{title}</h3>}
      {children}
    </section>
  );
}

type PickerProps = {
  slot: Slot;
  value: MaterialId | null;
  dye: string;
  legend: string;
  valueLabel: string;
  labelOf: (m: MaterialId | null) => string;
  onChange: (m: MaterialId | null) => void;
};

function SlotPicker({ slot, value, dye, legend, valueLabel, labelOf, onChange }: PickerProps) {
  const name = useId();
  const options: Array<MaterialId | null> = [null, ...MATERIALS];
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="mb-3 flex w-full items-baseline justify-between gap-3 p-0">
        <span className="px-label !text-px-ink [:lang(zh)_&]:!text-[0.8rem]">{legend}</span>
        <span className="text-right font-retro text-lg leading-none text-px-hl">{valueLabel}</span>
      </legend>
      <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
        {options.map((m) => (
          <label key={m ?? 'none'} title={labelOf(m)} className={`relative block cursor-pointer ${FOCUS_RING}`}>
            <input
              type="radio"
              name={name}
              value={m ?? 'none'}
              checked={value === m}
              onChange={() => onChange(m)}
              className="peer sr-only"
            />
            <span className="px-box [--n:3px] block aspect-square bg-px-panel-2 p-[8%] transition-colors hover:bg-px-bg peer-checked:border-px-hl peer-checked:bg-px-bg peer-checked:shadow-[inset_0_0_0_3px_var(--px-hl)]">
              <ItemIcon slot={slot} material={m} dye={dye} />
            </span>
            <span className="sr-only">{labelOf(m)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function DyePicker({ value, onChange, legend, valueLabel, labelOf }: {
  value: string;
  onChange: (hex: string) => void;
  legend: string;
  valueLabel: string;
  labelOf: (id: string) => string;
}) {
  const name = useId();
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="mb-3 flex w-full items-baseline justify-between gap-3 p-0">
        <span className="px-label !text-px-ink [:lang(zh)_&]:!text-[0.8rem]">{legend}</span>
        <span className="text-right font-retro text-lg leading-none text-px-hl">{valueLabel}</span>
      </legend>
      <div className="flex flex-wrap gap-2">
        {DYES.map((d) => (
          <label key={d.id} title={labelOf(d.id)} className={`relative block cursor-pointer ${FOCUS_RING}`}>
            <input type="radio" name={name} value={d.id} checked={value === d.hex} onChange={() => onChange(d.hex)} className="peer sr-only" />
            <span
              className="block size-7 border-2 border-px-line transition-transform hover:scale-110 peer-checked:border-px-ink peer-checked:shadow-[0_0_0_2px_var(--px-bg),0_0_0_4px_var(--px-hl)]"
              style={{ backgroundColor: d.hex }}
            />
            <span className="sr-only">{labelOf(d.id)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function ArmorConfigurator() {
  const t = useTranslations('Armor');
  const locale = useLocale();
  const [equipment, setEquipment] = useState<Equipment>(DEFAULT_EQUIPMENT);
  const [dye, setDye] = useState<string>(NATURAL_DYE);
  const [pose, setPose] = useState<Pose>('idle');

  const intl = useMemo(() => new Intl.NumberFormat(INTL_LOCALE[locale] ?? 'en-IE'), [locale]);
  const stats = computeStats(equipment);
  const hasLeather = SLOTS.some((s) => equipment[s] === 'leather');

  const materialLabel = (m: MaterialId | null) => t(`materials.${m ?? 'none'}`);
  const dyeLabel = (hex: string) => t(`dyes.${DYES.find((d) => d.hex === hex)?.id ?? 'natural'}`);
  const equip = (slot: Slot, m: MaterialId | null) => setEquipment((e) => ({ ...e, [slot]: m }));

  const applyPreset = (id: PresetId) => setEquipment({ ...PRESETS[id] });
  const reset = () => {
    setEquipment({ ...DEFAULT_EQUIPMENT });
    setDye(NATURAL_DYE);
    setPose('idle');
  };

  const statRows: Array<[string, string]> = [
    [t('toughness'), intl.format(stats.toughness)],
    [t('knockback'), `${intl.format(stats.knockback)}%`],
    [t('durability'), intl.format(stats.durability)],
  ];

  return (
    <div>
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <div className="sticky top-[4.5rem] z-10 h-[42svh] min-h-[290px] lg:top-24 lg:col-span-7 lg:h-[min(calc(100svh-8rem),640px)] xl:col-span-8">
          <ArmorViewport equipment={equipment} dye={dye} pose={pose} onPose={setPose} />
        </div>

        <div className="flex flex-col gap-6 lg:col-span-5 xl:col-span-4">
          <Panel title={t('equipment')}>
            {SLOTS.map((slot) => (
              <SlotPicker
                key={slot}
                slot={slot}
                value={equipment[slot]}
                dye={dye}
                legend={t(`slots.${slot}`)}
                valueLabel={materialLabel(equipment[slot])}
                labelOf={materialLabel}
                onChange={(m) => equip(slot, m)}
              />
            ))}
            {hasLeather && <DyePicker value={dye} onChange={setDye} legend={t('dye_title')} valueLabel={dyeLabel(dye)} labelOf={(id) => t(`dyes.${id}`)} />}
          </Panel>

          <Panel title={t('presets_title')}>
            <div className="grid grid-cols-2 gap-3">
              {PRESET_IDS.map((id) => (
                <button key={id} type="button" onClick={() => applyPreset(id)} className="px-btn px-btn-ghost !px-2 !py-3 !text-[0.55rem] [:lang(zh)_&]:!text-[0.8rem]">
                  {t(`presets.${id}`)}
                </button>
              ))}
              <button type="button" onClick={() => setEquipment(randomEquipment())} className="px-btn px-btn-sky !px-2 !py-3 !text-[0.55rem] [:lang(zh)_&]:!text-[0.8rem]">
                {t('presets.random')}
              </button>
              <button type="button" onClick={() => setEquipment({ ...EMPTY_EQUIPMENT })} className="px-btn px-btn-ghost !px-2 !py-3 !text-[0.55rem] [:lang(zh)_&]:!text-[0.8rem]">
                {t('presets.none')}
              </button>
              <button type="button" onClick={reset} className="px-btn px-btn-yellow !px-2 !py-3 !text-[0.55rem] [:lang(zh)_&]:!text-[0.8rem]">
                {t('presets.reset')}
              </button>
            </div>
          </Panel>

          <Panel title={t('stats_title')}>
            <div aria-live="polite" aria-atomic="true" className="flex flex-col gap-5">
              <div>
                <div className="mb-2 flex items-baseline justify-between gap-3">
                  <span className="px-label !text-px-ink [:lang(zh)_&]:!text-[0.8rem]">{t('armor')}</span>
                  <span className="font-pixel text-sm tabular-nums text-px-hl">
                    {intl.format(stats.armor)} / {MAX_ARMOR}
                  </span>
                </div>
                <ArmorPoints points={stats.armor} label={`${t('armor')}: ${stats.armor} / ${MAX_ARMOR}`} />
              </div>
              <dl className="grid gap-px border-2 border-px-line bg-px-line">
                {statRows.map(([k, v]) => (
                  <div key={k} className="flex items-baseline justify-between gap-4 bg-px-panel-2 px-3 py-2.5">
                    <dt className="font-retro text-base leading-tight text-px-ink-2">{k}</dt>
                    <dd className="font-pixel text-xs tabular-nums text-px-ink">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Panel>
        </div>
      </div>

      <p className="px-text mt-6 max-w-3xl !text-base">{t('disclaimer')}</p>
    </div>
  );
}
