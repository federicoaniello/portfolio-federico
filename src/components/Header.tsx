'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useTransition } from 'react';
import { routing } from '@/i18n/routing';
import { ThemeToggle } from './ThemeToggle';

const SECTIONS = ['skills', 'experience', 'demo', 'about', 'contact'] as const;
type SectionId = (typeof SECTIONS)[number];

const LOCALE_NAMES: Record<string, string> = { en: 'English', it: 'Italiano', de: 'Deutsch', ru: 'Русский', zh: '中文' };

export default function Header() {
  const t = useTranslations('Header');
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [, startTransition] = useTransition();

  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [active, setActive] = useState<SectionId | null>(null);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Highlight the section that crosses the upper third of the viewport.
  useEffect(() => {
    const els = SECTIONS.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id as SectionId);
      },
      { rootMargin: '-35% 0px -60% 0px' },
    );
    els.forEach((el) => io.observe(el));
    const onTop = () => window.scrollY < 120 && setActive(null);
    window.addEventListener('scroll', onTop, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onTop);
    };
  }, []);

  useEffect(() => {
    if (!open && !langOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      setLangOpen(false);
    };
    const onDown = (e: PointerEvent) => {
      if (langOpen && langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [open, langOpen]);

  const switchLocale = (next: string) => {
    setLangOpen(false);
    if (next === locale) return;
    setOpen(false);
    startTransition(() => {
      const rest = pathname.split('/').slice(2).join('/');
      router.replace(`/${next}${rest ? `/${rest}` : ''}${window.location.search}${window.location.hash}`, { scroll: false });
    });
  };

  const links = SECTIONS.map((id, i) => ({ id, href: `#${id}`, n: String(i + 1).padStart(2, '0'), label: t(id) }));

  return (
    <>
      <a
        href="#main"
        className="fixed left-4 top-3 z-[60] -translate-y-24 bg-px-yellow px-3 py-2 font-pixel text-[0.625rem] uppercase text-px-dark focus:translate-y-0"
      >
        {t('skip')}
      </a>

      <header
        className={`fixed inset-x-0 top-0 z-50 border-b-4 transition-colors duration-150 ${
          scrolled || open ? 'border-px-line bg-px-bg' : 'border-transparent bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-4 px-5 md:px-8">
          <a href="#home" className="flex items-center gap-3" aria-label="Federico Aniello">
            <span
              aria-hidden
              className="grid size-9 place-items-center border-4 border-px-black bg-px-yellow font-pixel text-[0.6rem] leading-none text-px-dark shadow-[inset_-3px_-3px_0_rgb(0_0_0/0.25),inset_3px_3px_0_rgb(255_255_255/0.4)]"
            >
              FA
            </span>
            <span className="hidden font-pixel text-[0.7rem] uppercase leading-none sm:block">F. Aniello</span>
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-6 lg:flex">
            {links.map((l) => (
              <a
                key={l.id}
                href={l.href}
                aria-current={active === l.id ? 'true' : undefined}
                className="group relative flex items-center gap-2 py-2 font-pixel text-[0.625rem] uppercase leading-none text-px-ink-2 transition-colors hover:text-px-ink aria-[current=true]:text-px-hl"
              >
                <span aria-hidden className="px-arrow -ml-4 absolute opacity-0 group-aria-[current=true]:opacity-100" />
                <span className="text-px-hl-2 opacity-70 group-aria-[current=true]:opacity-100">{l.n}</span>
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <div ref={langRef} className="relative hidden lg:block">
              <button
                type="button"
                onClick={() => setLangOpen((v) => !v)}
                aria-expanded={langOpen}
                aria-haspopup="true"
                aria-label={`${t('language')}: ${LOCALE_NAMES[locale]}`}
                className="px-box flex h-10 items-center gap-2 px-3 font-pixel text-[0.625rem] uppercase text-px-ink hover:border-px-ink"
                style={{ '--n': '3px' } as React.CSSProperties}
              >
                {locale}
                <span aria-hidden className={`px-arrow text-px-hl ${langOpen ? '-rotate-90' : 'rotate-90'}`} />
              </button>
              {langOpen && (
                <ul className="px-box px-box-strong absolute right-0 top-full mt-2 w-44 p-1" role="group" aria-label={t('language')}>
                  {routing.locales.map((l) => (
                    <li key={l}>
                      <button
                        type="button"
                        lang={l}
                        aria-pressed={l === locale}
                        onClick={() => switchLocale(l)}
                        className="flex w-full items-center justify-between gap-3 px-3 py-3 text-left font-retro text-lg leading-none text-px-ink hover:bg-px-panel-2 aria-pressed:bg-px-yellow aria-pressed:text-px-dark"
                      >
                        {LOCALE_NAMES[l]}
                        <span className="font-pixel text-[0.55rem] uppercase opacity-70">{l}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <ThemeToggle />

            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={t('menu')}
              className="px-box grid size-10 place-items-center lg:hidden"
              style={{ '--n': '3px' } as React.CSSProperties}
            >
              <span aria-hidden className="relative block h-4 w-5">
                <span className={`absolute left-0 block h-1 w-full bg-px-ink transition-transform ${open ? 'top-1.5 rotate-45' : 'top-0'}`} />
                <span className={`absolute left-0 top-1.5 block h-1 w-full bg-px-ink ${open ? 'opacity-0' : ''}`} />
                <span className={`absolute left-0 block h-1 w-full bg-px-ink transition-transform ${open ? 'top-1.5 -rotate-45' : 'top-3'}`} />
              </span>
            </button>
          </div>
        </div>

        <AnimatePresence>
          {open && (
            <motion.div
              id="mobile-menu"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15, ease: 'linear' }}
              className="max-h-[calc(100svh-4rem)] overflow-y-auto border-t-4 border-px-line bg-px-bg lg:hidden"
            >
              <nav aria-label="Primary" className="mx-auto flex max-w-[1360px] flex-col px-5 pb-6 pt-2">
                {links.map((l) => (
                  <a
                    key={l.id}
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-4 border-b-4 border-px-line/40 py-5 font-pixel text-base uppercase leading-none hover:text-px-hl"
                  >
                    <span className="text-[0.625rem] text-px-hl-2">{l.n}</span>
                    {l.label}
                  </a>
                ))}
                <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label={t('language')}>
                  {routing.locales.map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => switchLocale(l)}
                      aria-pressed={l === locale}
                      lang={l}
                      className="border-4 border-px-line px-3 py-2 font-pixel text-[0.625rem] uppercase text-px-ink-2 aria-pressed:border-px-yellow aria-pressed:bg-px-yellow aria-pressed:text-px-dark"
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
