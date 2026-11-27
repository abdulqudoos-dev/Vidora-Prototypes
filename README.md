# Vidora — UI Prototypes

A complete, polished redesign of **[usevidora.com](https://www.usevidora.com/)**, plus six clickable UI directions for Vidora, an AI creative platform. Everything works on web and mobile.

The site is fully static: plain HTML with no build step needed to deploy it. Every image, icon and script is embedded in the page, so it also works offline.

## Pages

| Path | What it is |
|---|---|
| `/` | **Overview** — the redesign first, then the six directions |
| `/redesign/` | **00 · Vidora — the full website, redesigned** (every page of usevidora.com) |
| `/obsidian/` | 01 · Obsidian — signature dark/violet look |
| `/clay/` | 02 · Clay — claymorphism, playful and guided by a mascot |
| `/halo/` | 03 · Halo — glass over aurora, canvas-first, bottom dock everywhere |
| `/atelier/` | 04 · Atelier — luxury editorial |
| `/console/` | 05 · Console — power-user studio with a live render queue |
| `/prism/` | 06 · Prism — spatial, step-by-step guided flows |

### The full-site redesign (`/redesign/`)

Every page of the live site, redesigned for desktop and mobile. It uses the live site's own names, plans and template artwork.

| Area | Routes |
|---|---|
| Template feed | `#/` — 10 portrait and cinematic templates, swipe/scroll feed, side drawer |
| Auth | `#/login`, `#/signup`, `#/forgot-password`, `#/verify-email`, `#/verify-email-signup`, `#/set-password`, `#/password-updated`, `#/account-created` |
| Public | `#/share/k8f2-brand-launch` (and its “unavailable” state for any other token), 404 |
| Dashboard | `#/dashboard` (overview + 6-step creator flow), `/assistant`, `/identity`, `/image`, `/image/new`, `/video`, `/video/new`, `/voice`, `/editor`, `/editor/p1` (full editor), `/subscriptions`, `/history`, `/settings` |

Any email and password signs in. Try: pick a template → sign up → enter the demo code → generate the image → **Animate** → **Open in Studio** → Space to play, **S** to split → **Export** → **Publish**. **⌘K / Ctrl+K** opens the command menu. State is kept in the browser; the account menu has **Reset demo data**.

### The six directions

All six use the same tool names: **Persona** (your digital twin), **Imagine** (text to image), **Motion** (image to video), **Voice** (text to speech) and **Editing Studio**.

Each prototype supports deep links, for example `/obsidian/#image`, `/prism/#voice` or `/halo/#studio`.
Views: `welcome`, `home`, `identity`, `image`, `video`, `voice`, `studio`, `library`.

## Deploy

Any static host works. The repository root is the site.

- **Vercel:** Import the repo → Framework preset **Other** → leave Build Command empty → Output Directory `.` (root) → Deploy.
- **Netlify:** Add new site → Import from GitHub → leave Build command empty → Publish directory `.` → Deploy.
- **GitHub Pages:** Settings → Pages → Deploy from a branch → `main` / `(root)`. (`.nojekyll` is already included.)

## Try this in any prototype (about 60 seconds)

1. Get started → **Persona** → “Use sample photos” → Create
2. **Imagine** → Generate → on any picture press **Animate**
3. Generate the video → **Open in Studio** → Space to play, **S** to split, drag a trim handle
4. **Voice** → Generate → **Add to timeline** → **Export**

Also try long-pressing the mobile dock (or tapping its grid icon) to add, remove and reorder tools, and **⌘K / Ctrl+K** on web.

All AI generation, playback and voice recording is simulated for the prototype. Uploaded photos stay in the browser.

## Editing the source

The source and build scripts are in [`source/`](source/):

```
source/
  src/core.js        shared interaction engine (routing, generation states, uploads, timeline, dock, ⌘K)
  src/core.css       shared base styles (themed per design through --v-* variables)
  src/designs/*.html one file per direction (markup + design-specific CSS)
  src/designs/00-redesign.html + src/redesign/  the full-site redesign (standalone app: state, ui,
                     public, dash, tools, studio, account, main + app.css; media.js is generated)
  src/images.js      embedded images (generated from assets/img)
  build.js           inlines engine, icons (lucide-static) and images into each page
  build/site.sh      assembles the deployable site into the repo root
  flow.js            end-to-end click test of the full flow (desktop + mobile)
  overflow.js        checks every screen for horizontal scrolling at phone width
  redesign-flow.js   end-to-end click test of the redesign (sign-up → generate → edit → publish …)
  redesign-shots.js  captures the redesign's overview thumbnails
```

```bash
cd source
npm install
npm run site      # rebuilds ../index.html and ../<direction>/index.html
npm test          # needs Playwright + Chromium
npm run redesign  # re-embeds preset media, rebuilds the redesign, refreshes its overview thumbnails
```

Tool names live in `TOOLS` in `src/core.js`. To rename tools in one design only, set `window.VIDORA_NAMES = { image: { label, full, hint } }` in that design file. The favicon is `assets/favicon.svg`, and it is embedded into every page at build time.

Images in the prototypes were generated with AI for this exploration.
