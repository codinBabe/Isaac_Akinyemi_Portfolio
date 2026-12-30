# Isaac Akinyemi — Portfolio

A personal portfolio for **Isaac AKINYEMI**, a Digital Product (UX) Designer
based in Lagos, Nigeria. It showcases case studies, UI explorations, and website
design work, plus an About page and a Resume.

## Project overview

The site is built with [Astro](https://astro.build) and generates a fully
**static** site (`output: 'static'`). Pages are pre-rendered to HTML at build
time, and interactive behaviour is added with small **React islands** that
hydrate only where needed:

- **Astro** — static output via the `@astrojs/vercel` adapter.
- **React islands** — `Header`, `HeaderLarge`, `Aside`, `WorkNav`, `Contact`,
  `ImageSlider`, the About accordion, and reveal/motion wrappers.
- **Framer Motion** — reveals, transitions, and dialog/accordion animation
  (respects `prefers-reduced-motion`).
- **Tailwind CSS** — design tokens in `tailwind.config.mjs`.
- **Swiper** — image sliders in case studies.
- **Radix UI** — accessible `Dialog` for the contact modal.

## Technology stack

Astro 7, React 19, TypeScript 6, Tailwind CSS 3, Framer Motion 15, Swiper 14,
Radix UI, PostCSS/Autoprefixer. Static deployment via the Vercel adapter.

## Repository structure

```text
/
├── public/                 # static assets copied as-is
│   ├── favicon.svg         # custom "IA" favicon (SVG)
│   ├── favicon.ico         # custom "IA" favicon (ICO, 16 + 32)
│   ├── apple-touch-icon.png# 180×180 Apple touch icon
│   ├── fonts/              # UxumGrotesque-Medium.otf (self-hosted)
│   ├── icons/              # bullet.svg
│   ├── og/                 # Open Graph default image
│   └── robots.txt
├── src/
│   ├── assets/             # imported images/mockups (WebP-optimised)
│   ├── assets-backup/      # recoverable pre-optimisation originals (gitignored)
│   ├── components/         # Astro + React components (+ case-study/)
│   ├── data/               # typed content + SEO (projects, seo, case-study data)
│   ├── islands/            # React islands (interactive components)
│   ├── layouts/            # BaseLayout, SharedLayout, CaseStudyLayout
│   ├── pages/              # routes (one .astro file per route)
│   └── styles/             # global.css (Tailwind + @font-face + transitions)
├── scripts/                # Playwright verification scripts (not shipped)
├── astro.config.mjs        # Astro + Vercel adapter + site config
├── tailwind.config.mjs     # design tokens
├── tsconfig.json           # extends astro/tsconfigs/strict
├── postcss.config.js       # Tailwind + autoprefixer
├── vercel.json             # cleanUrls + redirects
└── package.json
```

### Routes

| Route                                                                                                                                   | Page                            |
| --------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- |
| `/`                                                                                                                                     | redirects to `/works/casestudy` |
| `/works`                                                                                                                                | redirects to `/works/casestudy` |
| `/works/casestudy`                                                                                                                      | Case studies landing            |
| `/works/website`                                                                                                                        | Website design projects         |
| `/works/exploration`                                                                                                                    | UI explorations                 |
| `/about`                                                                                                                                | About (accordion)               |
| `/resume`                                                                                                                               | Resume                          |
| `/comrade-project`, `/hymns-project`, `/ecobank-projects`, `/tickvent-project`, `/toyin's-portfolio`, `/deso-realtor`, `/building-band` | seven dedicated case studies    |

## Installation

Requirements: **Node.js `>= 22.23.4`** and **npm**.

```sh
npm ci    # clean install using package-lock.json (recommended)
# or
npm install
```

No environment variables or secrets are required — the site is fully static.

## Development

```sh
npm run dev      # dev server at http://localhost:4321
npm run check    # Astro diagnostics + type checks (astro check)
```

The dev server also supports background mode: `astro dev --background`
(manage with `astro dev stop`, `astro dev status`, `astro dev logs`).

## Type checking and diagnostics

```sh
npx tsc --noEmit   # TypeScript validation
npm run check      # astro check (Astro + TS diagnostics)
```

## Production build and preview

```sh
npm run build     # build the static site to ./dist (and .vercel/output)
npm run preview   # preview the production build at http://localhost:4321
```

## Deployment

Configured for **Vercel** static deployment:

- **Project root directory**: the repository root.
- **Build command**: `npm run build` (runs `astro build`).
- **Output**: `astro build` produces `dist/` and, via `@astrojs/vercel`, a
  `.vercel/output` directory.
- **Configuration**: `vercel.json` (`cleanUrls`, redirects `/` and `/works`
  → `/works/casestudy`); `astro.config.mjs` (`site`, `output: 'static'`,
  `trailingSlash: 'never'`, Vercel adapter).
- **Canonical URL**: `https://isaac-akinyemi-portfolio.vercel.app`.

<!-- > **Deployment caution:** this repository has been verified with a **local
> static build and preview only**. A real Vercel preview/production deployment
> has **not** been performed or verified. To deploy, use `vercel` (preview)
> with the repository root as the project root — do **not** use `--prod`
> without separate review. -->

## SEO and performance implementation

- Per-route `<title>`/`<meta description>`, absolute canonicals, Open
  Graph/Twitter cards, JSON-LD (`Person`, `WebSite`, `CreativeWork`), `robots.txt`,
  and a sitemap (12 URLs; redirect-only routes excluded).
- Images are `loading="lazy" decoding="async"`; design mockups were re-encoded
  from embedded PNG/JPEG to WebP inside the SVG files, reducing the static
  output from ~328 MB to ~50 MB.
- Fonts: Google Fonts (Inter, Inter Tight) loaded non-blocking with
  `display=swap`; `Uxum Grotesque` self-hosted with `font-display: swap`.
- Only interactive islands hydrate on the client.

## Testing and verification

Verification scripts live in `scripts/` (run with the preview server started):

```sh
node scripts/verify.mjs                 # interaction suite
node scripts/seo-check.mjs              # metadata/SEO
node scripts/links.mjs                  # broken-link check
node scripts/image-check.mjs            # broken-image check
node scripts/about-accordion-single.mjs # accordion single-open behaviour
node scripts/release-verify.mjs         # route-by-route check
```

## Documentation

The central application audit and improvement roadmap lives in
**[`audit/todo.md`](audit/todo.md)**. It is the single source of truth for
tracking and resolving improvements across design, SEO, performance, assets,
accessibility, functionality, architecture, security, deployment and testing.
