'use client';

import Link from 'next/link';

export default function NotFound() {
  // Note that this is a simple, non-localized 404 page.
  // For a localized 404 page, you would need to use `next-intl`'s
  // `notFound` function within your pages and create a `not-found.tsx`
  // under the `[locale]` segment. This is a fallback for routes
  // that do not even match a locale.
  // The site fonts are loaded by the [locale] layout, so this page uses the system monospace font.
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-px-bg px-6 text-center text-px-ink">
        <main>
          <p className="font-mono text-6xl font-bold tracking-widest text-px-hl">404</p>
          <h1 className="mt-6 font-mono text-xl font-bold uppercase tracking-widest">Game over</h1>
          <p className="mt-3 font-mono text-px-ink-2">This page could not be found.</p>
          <Link
            href="/"
            className="mt-8 inline-block border-4 border-px-black bg-px-lime px-6 py-3 font-mono text-sm font-bold uppercase tracking-widest text-px-dark hover:brightness-110"
          >
            ▶ Continue
          </Link>
        </main>
      </body>
    </html>
  );
}
