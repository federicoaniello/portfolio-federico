'use client';

import { useTranslations } from 'next-intl';
import Reveal from './Reveal';

type Props = {
  /** Stage number, e.g. "01". */
  n: string;
  /** Game-flavoured label next to the stage number ("Skill tree", "Quest log"…). */
  kicker: string;
  title: string;
  intro?: string;
  id?: string;
};

/** Heading shared by every section: a "STAGE 01" tag, a hairline, the title and an optional intro. */
export default function SectionHead({ n, kicker, title, intro, id }: Props) {
  const t = useTranslations('Common');

  return (
    <Reveal className="mb-10 md:mb-14">
      <p className="px-label flex items-center gap-3">
        <span className="bg-px-yellow px-2 py-1.5 text-px-dark">
          {t('stage')} {n}
        </span>
        <span className="text-px-hl">{kicker}</span>
        <span aria-hidden className="h-1 flex-1 bg-px-line opacity-50" />
      </p>
      <div className="mt-6 grid gap-5 lg:grid-cols-12 lg:items-end">
        <h2 id={id} className="px-title px-h2 lg:col-span-7">
          {title}
        </h2>
        {intro && <p className="px-text max-w-xl lg:col-span-5">{intro}</p>}
      </div>
    </Reveal>
  );
}
