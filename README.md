# Federico Aniello — portfolio

Personal portfolio built with Next.js (App Router), Tailwind CSS v4, next-intl and three.js.
Five languages: English, Italian, German, Russian, Chinese.

The site is an **8-bit portfolio** for a senior frontend developer (Vue.js, TypeScript): a character sheet
and skill cartridges up front, a quest-log timeline of the work history, and a **Demo** section with two
procedural 3D configurators (the *FA-01* supercar and a Minecraft-style armour forge). There are no imported
models or textures: every surface is generated in code.

Content comes from the CV: edit it in `src/data/` (stacks, dates, skill levels) and `messages/` (all prose).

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
messages/                 translations (en, it, de, ru, zh); all UI text lives here
messages/armor/           strings of the Minecraft demo (merged in as namespace "Armor")
src/data/skills.ts        skills: headline cartridges (level 1-10), categories, tiers (core / solid / basic)
src/data/experience.ts    employers, projects, dates, stacks, metrics
src/i18n/                 next-intl routing + request config
src/app/[locale]/         layout (fonts, metadata, JSON-LD) and the single page
src/app/globals.css       design tokens and the .px-* 8-bit component classes
src/components/           Header, Hero, Skills, Experience, About, ContactForm, Footer
src/components/ui/        PixelSprite (pixel art as crisp SVG), sprites, SectionHead, Reveal, hooks
src/components/demo/      the Demo section: tabs between the two configurators
src/components/configurator/
                          FA-01 purchase box: controls, price/spec summary, viewport
src/components/car/       the FA-01 3D model (see below)
src/components/minecraft/ the armour forge: skin/armour textures, parts, stage, UI
```

### Design system

Two systems live side by side. The **8-bit** one covers the whole site: neutral-grey palette with muted accents
(`--px-*` tokens, light and dark themes), Press Start 2P for titles and Pixelify Sans for text, notched
pixel corners (`.px-box`), segmented meters, stepped animations. The **modern** one (`.modern-ui`, the
original editorial styling) is kept only for the FA-01 configurator, on purpose.

### The FA-01 3D model

| File | What it does |
| --- | --- |
| `body.ts` | Lower body and greenhouse as lofts of closed splines (side profile + plan view tables, monotone-cubic interpolated). Wheel arches and the cockpit pocket are boolean-subtracted with `three-bvh-csg`. |
| `wheels.ts` | Tyre (grooved lathe profile), barrel, four rim designs, brake disc, caliper. |
| `aero.ts` | Ducktail, GT wing, race wing, sport/track front splitters, canards, diffuser. |
| `decals.ts`, `textures.ts` | Intakes, lamps, vents and shut lines are drawn on canvases and projected onto the finished body with `DecalGeometry`. |
| `Car.tsx` | Assembles everything; paint finish/colour/stripes are eased every frame (stripes are a small shader patch). |
| `CarStage.tsx` | Canvas, procedural studio lighting (no HDR download), turntable, camera presets. |
| `config.ts` | Options, prices, the indicative performance model and URL encoding. |

The configuration is stored in the URL (`?cfg=…`), so a build can be shared. Everything in the car code
is deterministic and runs on the client only; the canvases mount lazily when they approach the viewport and
stop rendering when off-screen.

### The armour forge

The player is built from boxes with the standard Minecraft skin layout. The skin and every armour texture
(six materials, four slots, dyeable leather) are painted on canvases from a seeded generator, so there are no
image assets. Armour points, toughness, knockback resistance and durability use the game's published values.
It is an unofficial fan tribute, not affiliated with Mojang or Microsoft.

## Notes

- Prices and performance figures belong to a fictional car. Nothing is sold and no payment is taken.
- Fonts, loaded with `next/font`: Press Start 2P and Pixelify Sans for the site; Sofia Sans Extra Condensed, Onest and
  Martian Mono for the FA-01 panel (not preloaded). None of the pixel fonts has Chinese glyphs, so `zh` uses the system font.
