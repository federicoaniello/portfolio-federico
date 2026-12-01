'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import Reveal from './ui/Reveal';
import SectionHead from './ui/SectionHead';

type Status = 'idle' | 'loading' | 'success' | 'error';

const LINKS = [
  { label: 'GitHub', href: 'https://github.com/federicoaniello' },
  { label: 'LinkedIn', href: 'https://linkedin.com/in/federico-aniello-a5867a222' },
];

const field =
  'mt-2 w-full border-4 border-px-line bg-px-panel px-4 py-3 font-retro text-lg text-px-ink outline-none transition-colors placeholder:text-px-ink-2 focus:border-px-hl';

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
    <section id="contact" className="py-20 md:py-28">
      <div className="mx-auto max-w-[1360px] px-5 md:px-8">
        <SectionHead n="05" kicker={t('kicker')} title={t('title')} />

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <p className="px-text max-w-md text-[1.2rem] !text-px-ink">{t('description')}</p>
            <p className="px-label mt-10 border-b-4 border-px-line/50 pb-3">{t('elsewhere')}</p>
            <ul>
              {LINKS.map((l) => (
                <li key={l.label} className="border-b-4 border-px-line/30">
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between py-5 font-pixel text-[clamp(0.9rem,2.6vw,1.2rem)] uppercase leading-none transition-colors hover:text-px-hl"
                  >
                    {l.label}
                    <span aria-hidden className="px-arrow transition-transform duration-150 ease-[steps(2)] group-hover:translate-x-2" />
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal className="lg:col-span-7" delay={80}>
            <form onSubmit={handleSubmit} className="px-box px-box-strong flex flex-col gap-7 p-5 md:p-8">
              <div>
                <label htmlFor="name" className="px-label">
                  {t('name_placeholder')}
                </label>
                <input id="name" name="name" type="text" autoComplete="name" required value={name} onChange={(e) => setName(e.target.value)} className={field} />
              </div>
              <div>
                <label htmlFor="email" className="px-label">
                  {t('email_placeholder')}
                </label>
                <input id="email" name="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
              </div>
              <div>
                <label htmlFor="message" className="px-label">
                  {t('message_placeholder')}
                </label>
                <textarea id="message" name="message" rows={5} required value={message} onChange={(e) => setMessage(e.target.value)} className={`${field} resize-none`} />
              </div>

              <button type="submit" disabled={status === 'loading'} className="px-btn w-full !py-5 sm:w-auto sm:self-start sm:!px-10">
                {status === 'loading' ? (
                  <>
                    <span aria-hidden className="block size-3 animate-[px-blink_0.6s_steps(1)_infinite] bg-px-dark" />
                    {t('sending')}
                  </>
                ) : (
                  <>
                    {t('submit_button')}
                    <span aria-hidden className="px-arrow" />
                  </>
                )}
              </button>

              <div role="status" aria-live="polite" className="min-h-6">
                {status === 'success' && <p className="border-l-8 border-px-lime pl-3 text-lg font-semibold text-px-ink">{t('success_message')}</p>}
                {status === 'error' && <p className="border-l-8 border-px-red pl-3 text-lg font-semibold text-px-ink">{t('error_message')}</p>}
              </div>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
