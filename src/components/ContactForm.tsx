'use client';

import { Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import Reveal from './ui/Reveal';
import SectionMark from './ui/SectionMark';

type Status = 'idle' | 'loading' | 'success' | 'error';

const LINKS = [
  { label: 'GitHub', href: 'https://github.com/federicoaniello' },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/federico-aniello-a5867a222' },
];

const field =
  'w-full border-0 border-b border-ink bg-transparent px-0 py-3 text-lg text-ink outline-none transition-colors placeholder:text-ink-2 focus:border-accent focus:shadow-[0_1px_0_0_var(--accent)]';

export default function ContactForm() {
  const t = useTranslations('Contact');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<Status>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      });
      if (!response.ok) throw new Error('Failed to send message');
      setStatus('success');
      setName('');
      setEmail('');
      setMessage('');
    } catch (error) {
      console.error(error);
      setStatus('error');
    }
  };

  return (
    <section id="contact" className="py-16 md:py-24">
      <div className="mx-auto max-w-[1360px] px-5 md:px-8">
        <Reveal>
          <SectionMark n="04" />
          <h2 className="display mt-4 text-[min(21vw,7.5rem)] sm:text-[min(10.5vw,9rem)]">{t('title')}</h2>
        </Reveal>

        <div className="mt-10 grid gap-12 md:mt-14 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <p className="max-w-md text-[1.08rem] leading-relaxed text-ink-2">{t('description')}</p>
            <p className="eyebrow mt-10 border-b border-ink pb-3">{t('elsewhere')}</p>
            <ul>
              {LINKS.map((l) => (
                <li key={l.label} className="border-b border-rule">
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-baseline justify-between py-4 font-display text-4xl font-bold uppercase leading-none transition-colors hover:text-accent"
                  >
                    {l.label}
                    <span aria-hidden className="font-mono text-base transition-transform group-hover:translate-x-1">
                      ↗
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal className="lg:col-span-7" delay={80}>
            <form onSubmit={handleSubmit} className="flex flex-col gap-8" noValidate={false}>
              <div>
                <label htmlFor="name" className="eyebrow">
                  {t('name_placeholder')}
                </label>
                <input id="name" name="name" type="text" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} className={field} />
              </div>
              <div>
                <label htmlFor="email" className="eyebrow">
                  {t('email_placeholder')}
                </label>
                <input id="email" name="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
              </div>
              <div>
                <label htmlFor="message" className="eyebrow">
                  {t('message_placeholder')}
                </label>
                <textarea id="message" name="message" rows={5} required value={message} onChange={(e) => setMessage(e.target.value)} className={`${field} resize-none`} />
              </div>

              <button type="submit" disabled={status === 'loading'} className="btn btn-accent w-full !py-4 sm:w-auto sm:self-start sm:!px-10">
                {status === 'loading' ? (
                  <>
                    <Loader2 size={15} className="animate-spin" aria-hidden />
                    {t('sending')}
                  </>
                ) : (
                  <>
                    {t('submit_button')} <span aria-hidden>→</span>
                  </>
                )}
              </button>

              <div role="status" aria-live="polite" className="min-h-6">
                {status === 'success' && <p className="border-l-2 border-accent pl-3 text-sm font-medium">{t('success_message')}</p>}
                {status === 'error' && <p className="border-l-2 border-accent pl-3 text-sm font-medium">{t('error_message')}</p>}
              </div>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
