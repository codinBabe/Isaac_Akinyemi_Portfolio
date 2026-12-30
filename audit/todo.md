# Application Audit & Improvement Roadmap

> Single source of truth for identifying, prioritising, tracking and resolving
> improvements across the Isaac AKINYEMI portfolio. Audit date: **2026-12-29**.

## Audit overview and methodology

The audit inspected the live source at the repository root (Astro + React
islands, static output). Evidence was gathered by:

- Running the build, type checks and diagnostics (`npm run build`,
  `npx tsc --noEmit`, `npm run check`).
- Running the existing Playwright verification scripts
  (`scripts/verify.mjs`, `seo-check.mjs`, `links.mjs`, `image-check.mjs`,
  `about-accordion-single.mjs`, `release-verify.mjs`).
- Running Lighthouse against the local static preview (mobile emulation).
- Inspecting source files, components, data modules, configuration and the
  production `dist/` output (bundle sizes, image attributes).
- Comparing layout geometry against the live original
  (`https://isaac-akinyemi-portfolio.vercel.app`).

The original portfolio is the visual reference. No redesign was performed or
recommended unless an actual defect/regression was observed.

## Executive summary

The application is **functionally complete, builds cleanly, and is locally
build- and preview-verified**. All 15 routes work, interactions pass, and there
are no broken links or images. The two most material issues are:

1. **Cumulative Layout Shift (~0.66)** on the works landing, caused by project
   thumbnails rendered without reserved dimensions (`width`/`height`).
2. **The About accordion toggle buttons have no accessible name**
   (WCAG 4.1.2), because the `aria-expanded` button contains only an unnamed
   SVG arrow and the section label is a separate sibling heading.

Neither is a release blocker in the functional sense, but both are worth fixing
before a production cutover. No P0 (critical) defect was found.

Finding counts by category and priority are at the end of this document.

---

## Design and visual fidelity

### VIS-001 — Desktop header nav width differs from the original (accepted)

- **ID:** VIS-001
- **Category:** Design and visual fidelity
- **Finding:** The desktop `HeaderLarge` nav is `lg:w-2/3` in the rebuild,
  whereas the original used `w-full`. As a result the "Contact Isaac" button is
  correctly on-screen in the rebuild but was rendered off-screen (x ≈ 1122 at a
  1024 px viewport) in the original.
- **Evidence:** `src/islands/HeaderLarge.tsx` uses `lg:w-2/3` + `justify-between`;
  the original `HeaderLarge.jsx` used `w-full` + `space-x-96`. `parity.mjs`
  measured the original button at `{l:1122, r:1266}` at 1024 px (beyond the
  viewport) vs the rebuild at `{l:840, r:984}`.
- **Affected files:** `src/islands/HeaderLarge.tsx`.
- **Impact:** Intentional correction of an original overflow bug; no user impact.
- **Priority:** Low.
- **Status:** Accepted.
- **Recommended action:** None. Documented for reference.
- **Verification criteria:** Not applicable (accepted as intended).

No other visual regressions were detected: fonts, body colours, Aside geometry,
image counts and horizontal overflow all matched the original across 375–1440 px.

---

## SEO and discoverability

### SEO-001 — Non-descriptive link text "(read it here)"

- **ID:** SEO-001
- **Category:** SEO and discoverability
- **Finding:** The About "design journey" section links to a Substack article
  with the text "(read it here)". Lighthouse's `link-text` audit flags it as a
  link without descriptive text.
- **Evidence:** `src/islands/AboutContent.tsx` (journey section) —
  `<a href="https://open.substack.com/...">(read it here)</a>`. Lighthouse SEO
  score for `/works/casestudy` is 92 (only this `link-text` audit fails).
- **Affected files:** `src/islands/AboutContent.tsx`.
- **Impact:** Minor — reduced link context for users and search engines.
- **Priority:** Low.
- **Status:** Open.
- **Recommended action:** Change the link text to describe the destination
  (e.g. "read the full article on Substack") without altering visual style.
- **Verification criteria:** Lighthouse SEO returns 100; `link-text` audit passes.

Everything else is clean: `seo-check.mjs` reports 0 issues — unique titles and
descriptions, absolute canonicals, `robots.txt`, a 12-URL sitemap, Open
Graph/Twitter cards and JSON-LD are all present. `/` and `/works` redirect to
`/works/casestudy` (single hop, no loop) with `noindex`.

---

## Performance and Core Web Vitals

### PERF-001 — High Cumulative Layout Shift (~0.66) on the works landing

- **ID:** PERF-001
- **Category:** Performance and Core Web Vitals
- **Finding:** The works grid layout shifts significantly when thumbnail images
  load, because the `<img>` elements declare no intrinsic dimensions.
- **Evidence:** Lighthouse (local preview, mobile) reported **CLS 0.664**. The
  `layout-shifts` audit identifies the project-card anchors as the culprits.
  `src/components/WorkLink.astro` renders
  `<img loading="lazy" decoding="async" alt="Thumbnail" src={src} class="cursor-pointer" />`
  with no `width`/`height`; `src/components/case-study/ProjectImage.astro` and
  `src/islands/AboutContent.tsx` (the `Img` helper) do the same.
- **Affected files:** `src/components/WorkLink.astro`,
  `src/components/case-study/ProjectImage.astro`, `src/islands/AboutContent.tsx`.
- **Impact:** Poor CLS (Core Web Vital), visible content jumping on load.
- **Priority:** High.
- **Status:** Open.
- **Recommended action:** Add `width`/`height` matching each SVG's intrinsic
  size (or a CSS `aspect-ratio`) to the thumbnail and content images so the
  browser reserves space before load.
- **Verification criteria:** Lighthouse CLS < 0.1 on `/works/casestudy`;
  `layout-shifts` audit no longer flags the work cards.

### PERF-002 — Large Contentful Paint ~2.7 s from large hero mockups

- **ID:** PERF-002
- **Category:** Performance and Core Web Vitals
- **Finding:** The LCP element is a large SVG design mockup. Although the mockups
  were re-encoded from embedded PNG/JPEG to WebP (dist dropped ~328 MB → ~50 MB),
  individual SVGs are still up to ~1.2 MB and dominate first paint.
- **Evidence:** Lighthouse LCP **2.7 s**; `dist/_astro/home-desktop-6.*.svg`
  = 1.2 MB, `home-desktop-4.*.svg` = 856 KB, `rent-desktop.*.svg` = 816 KB.
- **Affected files:** `src/assets/**/*.svg` (hero mockups), `src/data/*.ts`
  (imports), `src/islands/ImageSlider.tsx`, `ProjectImage.astro`.
- **Impact:** Slow LCP on image-heavy case-study pages.
- **Priority:** Medium.
- **Status:** Open.
- **Recommended action:** Investigate downscaling the largest hero mockups to
  their display resolution (they embed 2844×4096 images displayed at a few
  hundred px), and add `fetchpriority="high"` to the above-the-fold hero.
- **Verification criteria:** Lighthouse LCP < 2.5 s on the heaviest case-study
  page; largest bundled asset materially reduced.

### PERF-003 — Hydration JavaScript contributes to blocking time

- **ID:** PERF-003
- **Category:** Performance and Core Web Vitals
- **Finding:** The client runtime and React island bundles contribute to Total
  Blocking Time. Lighthouse TBT is 90 ms (was 240 ms in an earlier run) — the
  improvement reflects the reduced 0.6 s reveal durations and non-blocking fonts.
- **Evidence:** `dist/_astro/client.*.js` = 204 KB, `proxy.*.js` = 144 KB,
  `ImageSlider.*.js` = 92 KB. Lighthouse TBT = 90 ms.
- **Affected files:** `src/islands/*.tsx`, `src/layouts/*.astro`
  (island hydration boundaries).
- **Impact:** Moderate — most blocking is on interactive islands.
- **Priority:** Low.
- **Status:** Open.
- **Recommended action:** Consider `client:visible` instead of `client:idle`
  where islands are below the fold; do not change unless re-measured.
- **Verification criteria:** TBT reduced with no functional regression.

> Core Web Vitals are **laboratory measurements only**; no real-user field data
> (INP/RUM) exists, so no CWV compliance is claimed.

---

## Images and asset optimisation

### IMG-001 — Images lack explicit dimensions (root cause of CLS)

- **ID:** IMG-001
- **Category:** Images and asset optimisation
- **Finding:** No `<img>` in the source carries `width`/`height` attributes.
- **Evidence:** Source search found `width=`/`height=` on **0** image tags.
  `src/components/WorkLink.astro`, `ProjectImage.astro`, `AboutContent.tsx`
  (`Img`), `ImageSlider.tsx`, `Aside.tsx` all render `<img>` without dimensions.
- **Affected files:** as listed above.
- **Impact:** Drives PERF-001 (CLS).
- **Priority:** High.
- **Status:** Open.
- **Recommended action:** Same as PERF-001 — declare intrinsic dimensions or
  aspect ratio.
- **Verification criteria:** CLS < 0.1.

### IMG-002 — Generic/inadequate alt text on mockup images

- **ID:** IMG-002
- **Category:** Images and asset optimisation / Accessibility
- **Finding:** Many case-study mockup images use generic `alt` values inherited
  from the original.
- **Evidence:** `alt="hero"` ×66, `alt="homepage UI"` ×14, `alt="user research
  content"` ×11, `alt="mockup"` ×9, `alt="Sketches"` ×6, `alt="Slide N"` in
  `ImageSlider.tsx`, `alt="Thumbnail"` in `WorkLink.astro`.
- **Affected files:** `src/data/*.ts`, `src/components/WorkLink.astro`,
  `src/islands/ImageSlider.tsx`, `src/pages/*.astro`.
- **Impact:** Reduced screen-reader and image-search value. No image has a
  *missing* `alt` (0 missing).
- **Priority:** Medium.
- **Status:** Open.
- **Recommended action:** Replace generic values with short descriptive text
  per image (e.g. "Comrade app home screen mockup"), preserving the visual design.
- **Verification criteria:** No `alt="hero"`/`alt="mockup"`/`alt="Thumbnail"`
  remain; `image-check.mjs` still reports 0 broken images.

### IMG-003 — Large SVG mockups (partially addressed, still heavy)

- **ID:** IMG-003
- **Category:** Images and asset optimisation
- **Finding:** Mockups are SVGs wrapping full-resolution embedded raster. They
  were re-encoded to WebP (85% reduction) but individual files remain large.
- **Evidence:** `dist/` = 50 MB (was ~328 MB). Largest asset `home-desktop-6`
  = 1.2 MB. Source assets are ~55 MB plus a 380 MB gitignored
  `src/assets-backup/` (recovery only, not committed).
- **Affected files:** `src/assets/**/*.svg`.
- **Impact:** Page weight and LCP (see PERF-002).
- **Priority:** Medium.
- **Status:** Open.
- **Recommended action:** Downscale oversized embedded rasters to display size
  (see PERF-002); consider AVIF for further reduction.
- **Verification criteria:** Dist size and LCP reduced with no visible
  degradation.

### IMG-004 — No `srcset`/`sizes` or responsive delivery

- **ID:** IMG-004
- **Category:** Images and asset optimisation
- **Finding:** Images are served at a single size with no `srcset`/`sizes`.
- **Evidence:** No `srcset`/`sizes` attributes anywhere in the source.
- **Affected files:** image components and data modules.
- **Impact:** Mobile users download desktop-resolution assets.
- **Priority:** Low.
- **Status:** Open.
- **Recommended action:** Add responsive variants once IMG-003 (downscaling) is
  done; not urgent.
- **Verification criteria:** `srcset` present where multiple resolutions exist.

---

## Accessibility

### ACC-001 — About accordion toggle buttons have no accessible name

- **ID:** ACC-001
- **Category:** Accessibility
- **Finding:** The accordion toggle buttons expose `aria-expanded` but no
  accessible name — the button contains only an unnamed SVG arrow, and the
  section title is a separate sibling `<h2>`, not part of the button.
- **Evidence:** `src/islands/AnimatedTitle.tsx` —
  `<motion.button aria-expanded={isopen} onClick={...}>{isopen ? <ArrowDown/> : <ArrowRight/>}</motion.button>`;
  `ArrowDown`/`ArrowRight` (in `src/components/icons.tsx`) are SVGs with no
  `title`, `aria-label` or `role="img"`.
- **Affected files:** `src/islands/AnimatedTitle.tsx`, `src/components/icons.tsx`.
- **Impact:** Screen-reader users hear "button, expanded/collapsed" with no
  indication of which section it toggles (WCAG 4.1.2).
- **Priority:** High.
- **Status:** Open.
- **Recommended action:** Give the button an `aria-label` (e.g.
  `aria-label={`${text}`}`) and, ideally, `aria-controls` pointing at the
  revealed content region.
- **Verification criteria:** Each accordion button has a unique accessible name;
  `about-accordion-single.mjs` still passes and an axe/accessibility check flags
  no missing names.

### ACC-002 — Duplicate H1 headings on About/Works pages

- **ID:** ACC-002
- **Category:** Accessibility
- **Finding:** Shared-layout pages have more than one `<h1>`: the Aside renders
  "Isaac AKINYEMI" (multiple variants) and the About content renders "Who is
  Isaac AKINYEMI?".
- **Evidence:** Measured H1 count: `/about` = 2 ("Isaac AKINYEMI" + "Who is Isaac
  AKINYEMI?"), `/works/casestudy` = 2 (Aside variants). `src/islands/Aside.tsx`
  renders `<h1>` at three locations; `AboutContent.tsx:57` renders `<h1>`.
  Dedicated case studies have exactly 1 (the `sr-only` title in
  `CaseStudyLayout.astro`).
- **Affected files:** `src/islands/Aside.tsx`, `src/islands/AboutContent.tsx`.
- **Impact:** Ambiguous document outline for screen readers/SEO.
- **Priority:** Medium.
- **Status:** Open (inherited from original).
- **Recommended action:** Convert the Aside name heading to a `<p>` (or `div`)
  and keep a single page-level `<h1>`; do not change visual styling.
- **Verification criteria:** One `<h1>` per page; heading hierarchy valid.

### ACC-003 — Colour contrast has not been automatically measured

- **ID:** ACC-003
- **Category:** Accessibility
- **Finding:** Contrast is not covered by the existing checks; it is currently
  assumed from the original palette but not verified.
- **Evidence:** No axe/contrast run in `scripts/`; Lighthouse accessibility is
  100 but does not fully replace a contrast audit.
- **Affected files:** N/A (design tokens in `tailwind.config.mjs`).
- **Impact:** Possible WCAG 1.4.3 failures undetected.
- **Priority:** Medium.
- **Status:** Needs Verification.
- **Recommended action:** Run an axe/contrast scan (e.g. axe-core via Playwright)
  on representative pages.
- **Verification criteria:** No 1.4.3 contrast violations at AA.

### ACC-004 — Touch targets slightly below recommended size

- **ID:** ACC-004
- **Category:** Accessibility
- **Finding:** The accordion toggle button is `w-10 h-10` (40 px), below the
  44 px WCAG 2.2 target-size recommendation (meets the 24 px minimum).
- **Evidence:** `src/islands/AnimatedTitle.tsx` — `w-10 h-10`.
- **Affected files:** `src/islands/AnimatedTitle.tsx`.
- **Impact:** Minor — slightly harder to tap.
- **Priority:** Low.
- **Status:** Open.
- **Recommended action:** Increase hit area (padding or size) without changing
  the visual appearance.
- **Verification criteria:** Tap target ≥ 44 px.

---

## Functionality and user experience

### FUNC-001 — Google Drive iframe "unload" console error (accepted)

- **ID:** FUNC-001
- **Category:** Functionality and user experience
- **Finding:** `/deso-realtor` and `/building-band` emit
  "Permissions policy violation: unload is not allowed in this document."
  from the embedded Google Drive `<iframe>`.
- **Evidence:** `release-verify.mjs` reports exactly these two console errors;
  present in the original too (pre-existing). No other console/page errors.
- **Affected files:** `src/pages/deso-realtor.astro`,
  `src/pages/building-band.astro`.
- **Impact:** None functionally; cosmetic console noise.
- **Priority:** Low.
- **Status:** Accepted.
- **Recommended action:** None required.
- **Verification criteria:** N/A.

All other interactions verified: desktop/mobile navigation, active states,
case-study transitions, accordion single-open + scroll preservation, Aside,
footer links, dialog Escape/focus, sliders, back/forward, and reduced motion.

---

## Architecture and code quality

### ARCH-001 — Verification scripts recreate `docs/rebuild/screenshots/`

- **ID:** ARCH-001
- **Category:** Architecture and code quality
- **Finding:** Several Playwright scripts write screenshots to
  `docs/rebuild/screenshots/`, which recreates the (now deleted) `docs/`
  directory when run.
- **Evidence:** `scripts/verify.mjs`, `parity.mjs`, `release-verify.mjs`, and
  others use `path.join(process.cwd(), 'docs', 'rebuild', 'screenshots')`.
- **Affected files:** `scripts/*.mjs`.
- **Impact:** Low — dev-time QA artifacts only; `.png` files are gitignored.
- **Priority:** Low.
- **Status:** Open.
- **Recommended action:** Point screenshot output at a gitignored location
  (e.g. `.qa/screenshots`) and update `.gitignore` accordingly.
- **Verification criteria:** Running the scripts does not recreate `docs/`.

### ARCH-002 — Dead assets removed (resolved)

- **ID:** ARCH-002
- **Category:** Architecture and code quality
- **Finding:** Eight unused assets were present.
- **Evidence:** `comrademobile7–13.svg` and `comrade-user-research-7.svg` had 0
  references; they were deleted (recoverable from `src/assets-backup/`).
- **Affected files:** (deleted) `src/assets/comrade/...`.
- **Impact:** Reduced source bloat.
- **Priority:** Low.
- **Status:** Resolved.
- **Recommended action:** None.
- **Verification criteria:** Confirmed removed and build unaffected.

No unused npm dependencies were found (all declared dependencies are imported or
are legitimate peer engines such as `postcss`). TypeScript is strict
(`astro/tsconfigs/strict`) with 0 errors.

---

## Security and deployment readiness

### SEC-001 — Ten transitive build-time vulnerabilities

- **ID:** SEC-001
- **Category:** Security and deployment readiness
- **Finding:** `npm audit` reports 10 vulnerabilities (4 moderate, 6 high).
- **Evidence:** `css-what`, `domutils` (via svgo→astro), `path-to-regexp` (via
  @vercel/routing-utils), `tar` (via @vercel/nft→node-pre-gyp). All are transitive
  build/dev dependencies, not in the static client output.
- **Affected files:** `package-lock.json` (transitive graph).
- **Impact:** No production runtime exposure; build-time only.
- **Priority:** Low.
- **Status:** Accepted.
- **Recommended action:** Re-run `npm audit` when new Astro/Vercel releases are
  available; avoid `npm audit fix --force` (would downgrade astro/vercel).
- **Verification criteria:** Audit count drops after a future safe upgrade.

### SEC-002 — No security headers configured

- **ID:** SEC-002
- **Category:** Security and deployment readiness
- **Finding:** `vercel.json` defines no security headers (CSP,
  X-Content-Type-Options, X-Frame-Options, Referrer-Policy, HSTS).
- **Evidence:** `vercel.json` contains only `cleanUrls` and redirects; the local
  preview response has no security headers.
- **Affected files:** `vercel.json`.
- **Impact:** Low for a static, form-less portfolio.
- **Priority:** Low.
- **Status:** Open (recommendation, not a verified defect).
- **Recommended action:** Add `headers` for `X-Content-Type-Options: nosniff`,
  `Referrer-Policy`, `X-Frame-Options`; a CSP should be added carefully so it
  does not break the inline Google-Fonts loader.
- **Verification criteria:** Headers present in a Vercel preview; no functional
  breakage.

### SEC-003 — No production/preview deployment has been verified

- **ID:** SEC-003
- **Category:** Security and deployment readiness
- **Finding:** Only local static build + preview have been verified; no real
  Vercel preview or production deployment has been exercised.
- **Evidence:** No Vercel CLI/auth in the environment; deployment never run.
- **Affected files:** N/A.
- **Impact:** The primary outstanding release gate.
- **Priority:** High.
- **Status:** Open.
- **Recommended action:** Run a Vercel **preview** deployment (repo root as
  project root) and re-run verification against that URL; do **not** use
  `--prod` without review.
- **Verification criteria:** Verification passes against a real preview URL.

---

## Testing and browser compatibility

### TEST-001 — Chromium-only browser testing

- **ID:** TEST-001
- **Category:** Testing and browser compatibility
- **Finding:** All automated checks use Playwright Chromium only.
- **Evidence:** `scripts/*.mjs` launch `chromium` exclusively.
- **Affected files:** `scripts/*.mjs`.
- **Impact:** Firefox/Safari/WebKit compatibility unverified (not claimed).
- **Priority:** Medium.
- **Status:** Open.
- **Recommended action:** Add Playwright WebKit/Firefox project configs and run
  the interaction suite once per engine.
- **Verification criteria:** Suite passes on ≥2 additional engines.

### TEST-002 — No automated accessibility (axe) or contrast scan

- **ID:** TEST-002
- **Category:** Testing and browser compatibility
- **Finding:** Accessibility is checked indirectly (Lighthouse, manual ARIA
  inspection) but no axe-core scan exists.
- **Evidence:** No axe dependency in `package.json`.
- **Affected files:** `package.json`, `scripts/`.
- **Impact:** ACC-003 and similar issues are not caught automatically.
- **Priority:** Medium.
- **Status:** Open.
- **Recommended action:** Add `@axe-core/playwright` and a scan script for key
  pages.
- **Verification criteria:** axe run reports no critical/serious violations.

### TEST-003 — No field data for INP (Needs Verification)

- **ID:** TEST-003
- **Category:** Testing and browser compatibility
- **Finding:** Interaction to Next Paint cannot be measured in the lab; no RUM.
- **Evidence:** No analytics/monitoring; Lighthouse does not measure INP.
- **Affected files:** N/A.
- **Impact:** CWV compliance cannot be fully established.
- **Priority:** Low.
- **Status:** Needs Verification.
- **Recommended action:** Add lightweight RUM after deployment if CWV reporting
  is required (not currently in scope).
- **Verification criteria:** Field INP data available post-launch.

---

## Prioritised improvement roadmap

### P0 — Critical (none)

No critical defects found.

### P1 — High impact

| ID | Finding |
|---|---|
| PERF-001 / IMG-001 | Fix CLS by adding image dimensions/aspect-ratio |
| ACC-001 | Add accessible names to accordion buttons |
| SEC-003 | Perform a real Vercel preview deployment + verification |

### P2 — Important

| ID | Finding |
|---|---|
| PERF-002 | Reduce LCP (downscale hero mockups, fetchpriority) |
| IMG-002 / ACC-002 | Improve generic alt text |
| ACC-002 | Resolve duplicate H1 headings |
| ACC-003 | Run automated colour-contrast audit |
| TEST-001 | Add cross-browser testing |
| TEST-002 | Add axe accessibility scan |

### P3 — Optional

| ID | Finding |
|---|---|
| SEO-001 | Fix "(read it here)" link text |
| IMG-003 | Further reduce SVG mockup weight (AVIF/downscale) |
| IMG-004 | Add `srcset`/responsive images |
| PERF-003 | Tune island hydration strategy |
| ACC-004 | Enlarge touch targets |
| ARCH-001 | Relocate QA screenshot output |
| SEC-001 | Re-audit dependencies on future releases |
| SEC-002 | Add security headers |
| VIS-001 | Accepted (no action) |
| FUNC-001 | Accepted (no action) |
| TEST-003 | Optional RUM for INP |

---

## Resolved findings

- **ARCH-002** — eight dead assets removed (recoverable in `src/assets-backup/`).
- **Favicon** — custom "IA" favicon (SVG + ICO + apple-touch-icon) replaces the
  Astro starter favicon.
- **`tsconfig` baseUrl** — deprecated `baseUrl` removed; `paths` made relative.
- **Font loading** — Google Fonts made non-blocking (`media="print" onload`);
  `font-display: swap` added to the self-hosted Uxum Grotesque.
- **Repository root migration** — Astro is the root application; the Vite app is
  removed from the working tree (preserved in Git history).

## Outstanding risks and accepted limitations

- No real Vercel preview/production deployment has been verified (SEC-003).
- Core Web Vitals are lab-only; no field INP/LCP/CLS data.
- Chromium-only testing (TEST-001).
- CLS on the works grid remains until PERF-001 is implemented.
- Generic alt text and duplicate H1s are inherited from the original design.
- Ten transitive build-time vulnerabilities remain (no safe non-breaking fix).
- 380 MB `src/assets-backup/` is retained on disk (gitignored) for recovery.

---

## Finding counts

**By category:** Design 1 · SEO 1 · Performance 3 · Images 4 · Accessibility 4 ·
Functionality 1 · Architecture 2 · Security 3 · Testing 3 — **22 total**.

**By priority:** P0: 0 · P1 (High): 4 · P2 (Medium): 7 · P3 (Low): 11.

**By status:** Open 16 · Accepted 3 · Resolved 1 · Needs Verification 2.
