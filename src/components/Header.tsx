'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { routing } from '@/i18n/routing';
import { ThemeToggle } from './ThemeToggle';

const SECTIONS = ['configurator', 'about', 'skills', 'contact'] as const;
type SectionId = (typeof SECTIONS)[number];

export default function Header() {
  const t = useTranslations('Header');
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const [, startTransition] = useTransition();

  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<SectionId | null>(null);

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
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  const switchLocale = (next: string) => {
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
        className="fixed left-4 top-3 z-[60] -translate-y-20 bg-ink px-3 py-2 font-mono text-xs uppercase tracking-wider text-bg focus:translate-y-0"
      >
        {t('skip')}
      </a>

      <header
        className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-200 ${
          scrolled || open ? 'border-rule bg-bg' : 'border-transparent bg-transparent'
        }`}
      >
        <div className="mx-auto flex h-14 max-w-[1360px] items-center justify-between px-5 md:h-16 md:px-8">
          <a href="#home" className="flex items-center gap-2.5" aria-label="Federico Aniello">
            <span aria-hidden className="block size-2.5 bg-accent" />
            <span className="font-display text-[1.35rem] font-bold uppercase leading-none tracking-wide">F. Aniello</span>
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-7 md:flex">
            {links.map((l) => (
              <a
                key={l.id}
                href={l.href}
                aria-current={active === l.id ? 'true' : undefined}
                className="group flex items-baseline gap-2 font-mono text-[0.72rem] uppercase tracking-[0.09em] text-ink-2 transition-colors hover:text-ink aria-[current=true]:text-ink"
              >
                <span className="tnum text-[0.62rem] text-accent opacity-60 group-aria-[current=true]:opacity-100">{l.n}</span>
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <div className="hidden items-center md:flex" role="group" aria-label={t('language')}>
              {routing.locales.map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => switchLocale(l)}
                  aria-pressed={l === locale}
                  lang={l}
                  className={`px-2 py-2 font-mono text-[0.72rem] uppercase tracking-[0.08em] transition-colors ${
                    l === locale ? 'text-ink underline decoration-accent decoration-2 underline-offset-[6px]' : 'text-ink-2 hover:text-ink'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={t('menu')}
              className="grid size-9 place-items-center border border-rule md:hidden"
            >
              {open ? <X size={16} strokeWidth={1.6} /> : <Menu size={16} strokeWidth={1.6} />}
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
              transition={{ duration: 0.18 }}
              className="border-t border-rule bg-bg md:hidden"
            >
              <nav aria-label="Primary" className="mx-auto flex max-w-[1360px] flex-col px-5 pb-6 pt-2">
                {links.map((l) => (
                  <a
                    key={l.id}
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className="flex items-baseline gap-4 border-b border-rule py-4 font-display text-4xl font-bold uppercase leading-none"
                  >
                    <span className="tnum font-mono text-xs text-accent">{l.n}</span>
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
                      className={`border px-3 py-2 font-mono text-xs uppercase tracking-wider ${
                        l === locale ? 'border-ink bg-ink text-bg' : 'border-rule text-ink-2'
                      }`}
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
