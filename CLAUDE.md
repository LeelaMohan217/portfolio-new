@AGENTS.md

# Portfolio — project rules

Next.js 16 (App Router, `cacheComponents` on) · React 19 · TypeScript · Tailwind CSS v4 · shadcn/ui (base-nova) · Kokonut UI · GSAP + ScrollTrigger + SplitText + DrawSVG · Lenis · three.js · Lucide · Geist (Geist Mono only for code-like snippets). Package manager: **npm**.

## Commands
- `npm run dev` — dev server (http://localhost:3000)
- `npm run lint` — ESLint
- `npx tsc --noEmit` — type-check
- `npm run build` — production build (run before shipping)

## Layout
- `src/content/` — all portfolio copy and data (site config, projects, skills, experience). Edit content here, not in components.
- `src/components/sections/` — one component per page section.
- `src/app/projects/[slug]/` — one statically generated page per project (`components/project-detail.tsx`). Home-page project cards are compact links to these pages; keep cards short so they never exceed the screen height.
- `src/components/kokonutui/` — Kokonut UI components installed via the registry.
- `src/lib/gsap.ts` — the single place GSAP plugins are registered. Always import `gsap`, `ScrollTrigger`, `SplitText`, `useGSAP` from here.

## Kokonut UI
- The registry is `@kokonutui` in `components.json` (`https://kokonutui.com/r/{name}.json`).
- Before building an animated or interactive component from scratch, check https://kokonutui.com/llms.txt for an existing one.
- Install with the CLI, never by pasting code: `npx shadcn@latest add @kokonutui/<name>`. It writes `src/components/kokonutui/<name>.tsx` and installs dependencies.
- Edit installed components in place rather than wrapping them (e.g. `attract-button.tsx` has added `icon` / `canvasClassName` props).
- Any Kokonut docs page is available as Markdown by appending `.md` to its URL.
- Installed: `slide-text-button` (hero CTAs). Don't keep components that aren't used.

## Motion systems
- `components/smooth-scroll.tsx` — Lenis smooth scrolling on GSAP's ticker; routes same-page `#section` links through `lenis.scrollTo` (offset comes from CSS `scroll-padding-top`). `lib/lenis.ts` exposes the instance (e.g. to pause it while the mobile menu is open).
- `components/page-transition.tsx` — liquid SVG overlay (GSAP "Dynamic Morphing" technique) for links to a different page.
- `components/scroll-cube.tsx` — fixed three.js cube that travels between `<Waypoint />`s (one per home section, placed in empty space) as you scroll. md+ only. Waypoints zigzag (hero left, about right, skills centre, projects left, experience right, contact centre). The canvas is moved into whichever section is under it at `z-index:-10`, so it sits behind that section's content but above its background.
- `components/sections/hero-portrait.tsx` — hero portrait as 90,000 three.js particles; physics runs on the GPU (GPUComputationRenderer), the pointer pushes dots and they spring back. Renders only while dots are moving. `public/hero/portrait-still.webp` is the fallback on slow phones, reduced motion, no WebGL 2, or under ~30 fps. Regenerate both hero assets from `assets/portrait.jpg` with `python3 scripts/portrait-dots.py`.
- `components/scribble.tsx` — hand-drawn swoosh under heading accent words, drawn with DrawSVG via `[data-draw]` in use-section-reveal.
- Header nav: a single pill slides between items as the active section changes.

## Animation rules
- GSAP drives all page animation. Don't add other animation libraries (Motion is only acceptable if a Kokonut component pulls it in).
- Use `useGSAP()` with a `scope` ref in `"use client"` components — never raw `useEffect` for GSAP.
- Wrap handlers that animate in `contextSafe()`.
- Gate motion with `gsap.matchMedia()` on `(prefers-reduced-motion: no-preference)`; content must be fully visible and usable with reduced motion.
- One ScrollTrigger per purpose; no scroll hijacking, no constant background loops, no long intros.

## Design rules
- Typography-led, editorial. Oversized Geist display headings with tight tracking; accent words in the same Geist family at a light weight (`font-light text-brand`) against semibold headlines. Geist is the only typeface; do not add others.
- Black-only theme (no light mode). Raw palette: `ink` (near-black), `paper` (pale sage text), `brand` (vivid orange). Every section background is black; orange is an accent only (pill, CTAs, dots, numerals, hovers). Text on orange uses `on-brand` (black). Components use semantic roles (`base`/`on-base`, `raised`; the `contrast*` roles now also resolve to black). Only the always-dark project "screens" use `white` directly.
- `<html class="dark">` is fixed; there is no theme toggle.
- Sections slide over each other with large rounded tops and a hairline top edge (`.sheet-edge`) (`-mt-10 rounded-t-[2.5rem] md:-mt-16 md:rounded-t-[4rem]`, rising `z-*`).
- No grid-line backgrounds, no decorative dash/rule dividers, no "01 —— LABEL" eyebrows, no em dashes in copy. Use `SectionLabel` pills, spacing and light-weight brand-coloured numerals instead.
- Fixed header elements sit in their own `base`-coloured "chips" so they read over any section.
- Don't invent achievements, metrics, employers, repos or URLs. Unknown details stay as clearly marked placeholders in `src/content/`.
