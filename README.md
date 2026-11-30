# Federico Aniello — portfolio

Personal portfolio built with Next.js (App Router), Tailwind CSS v4, next-intl and three.js.
Five languages: English, Italian, German, Russian, Chinese.

The centrepiece is a **3D car configurator** (the fictional *FA-01 Berlinetta*). There are no imported
models or textures: every surface is generated in code.

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
npm start
```

### Environment variables

The contact form sends mail through [Resend](https://resend.com). Set these in `.env.local`
(or in your hosting provider's settings):

| Variable | Purpose |
| --- | --- |
| `RESEND_API_KEY` | Resend API key |
| `FORM_EMAIL_TO` | Address that receives the messages |

Both are read when a message is sent, so `next build` works without them.

## Project layout

```
messages/                 translations (en, it, de, ru, zh) — all UI text lives here
src/i18n/                 next-intl routing + request config
src/app/[locale]/         layout (fonts, metadata, JSON-LD) and the single page
src/components/           Header, Hero, About, Skills, ContactForm, Footer
src/components/configurator/
                          the purchase box: controls, price/spec summary, viewport
src/components/car/       the 3D model (see below)
```

### The 3D model

| File | What it does |
| --- | --- |
| `body.ts` | Lower body and greenhouse as lofts of closed splines (side profile + plan view tables, monotone-cubic interpolated). Wheel arches and the cockpit pocket are boolean-subtracted with `three-bvh-csg`. |
| `wheels.ts` | Tyre (grooved lathe profile), barrel, four rim designs, brake disc, caliper. |
| `aero.ts` | Ducktail, GT wing, race wing, sport/track front splitters, canards, diffuser. |
| `decals.ts`, `textures.ts` | Intakes, lamps, vents and shut lines are drawn on canvases and projected onto the finished body with `DecalGeometry`. |
| `Car.tsx` | Assembles everything; paint finish/colour/stripes are eased every frame (stripes are a small shader patch). |
| `CarStage.tsx` | Canvas, procedural studio lighting (no HDR download), turntable, camera presets. |
| `Blueprint.tsx` | The hero drawing: station sections and buttock lines with hidden-line removal. |
| `config.ts` | Options, prices, the indicative performance model and URL encoding. |

The configuration is stored in the URL (`?cfg=…`), so a build can be shared. Everything in the car code
is deterministic and runs on the client only; the canvases mount lazily when they approach the viewport and
stop rendering when off-screen.

## Notes

- Prices and performance figures belong to a fictional car. Nothing is sold and no payment is taken.
- Fonts: Sofia Sans Extra Condensed, Onest, Martian Mono (all with Cyrillic), loaded with `next/font`.
